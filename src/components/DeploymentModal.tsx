'use client';

import { useLayoutEffect, useState } from 'react';
import { toast } from 'sonner';
import FormModal from '@/components/ui/FormModal';
import { Select } from '@/components/ui/Select';
import { useCreateDeployment, useTransitionDeploymentStatus } from '@/hooks/useDeployments';
import { handleApiError } from '@/lib/api/client';
import { DeploymentDto, DeploymentStatus, ProjectDto } from '@/types';

interface DeploymentModalProps {
  open: boolean;
  onClose: () => void;
  /** Set to change an unfinished deployment's status, null to record a new one. */
  deployment: DeploymentDto | null;
  projects: ProjectDto[] | undefined;
}

const labels: Record<DeploymentStatus, string> = {
  PENDING: 'Pending',
  IN_PROGRESS: 'In Progress',
  SUCCESS: 'Success',
  FAILED: 'Failed',
};

/** The moves the backend accepts; a finished deployment cannot change. */
export const nextDeploymentStatuses: Record<DeploymentStatus, DeploymentStatus[]> = {
  PENDING: [DeploymentStatus.IN_PROGRESS, DeploymentStatus.FAILED],
  IN_PROGRESS: [DeploymentStatus.SUCCESS, DeploymentStatus.FAILED],
  SUCCESS: [],
  FAILED: [],
};

export default function DeploymentModal({ open, onClose, deployment, projects }: DeploymentModalProps) {
  const createDeployment = useCreateDeployment();
  const transition = useTransitionDeploymentStatus();
  const [projectId, setProjectId] = useState('');
  const [status, setStatus] = useState<DeploymentStatus>(DeploymentStatus.SUCCESS);

  useLayoutEffect(() => {
    if (!open) return;
    setProjectId(deployment ? String(deployment.projectId) : '');
    setStatus(deployment ? nextDeploymentStatuses[deployment.status][0] : DeploymentStatus.SUCCESS);
  }, [open, deployment]);

  const statuses = deployment ? nextDeploymentStatuses[deployment.status] : Object.values(DeploymentStatus);

  const submit = async () => {
    try {
      if (deployment) {
        await transition.mutateAsync({ id: deployment.id, status });
        toast.success('Deployment updated');
      } else {
        await createDeployment.mutateAsync({ projectId: Number(projectId), status });
        toast.success('Deployment recorded');
      }
    } catch (error) {
      toast.error(handleApiError(error));
      throw error;
    }
    onClose();
  };

  return (
    <FormModal
      open={open}
      onClose={onClose}
      title={deployment ? `Update Deployment #${deployment.id}` : 'Record Deployment'}
      description="Projects connected to GitHub record deployments on their own."
      submitLabel={deployment ? 'Update status' : 'Record deployment'}
      onSubmit={submit}
    >
      <Select label="Project" required disabled={!!deployment} value={projectId} onChange={(e) => setProjectId(e.target.value)}
        options={[{ value: '', label: 'Select a project' }, ...(projects ?? []).map((p) => ({ value: String(p.id), label: p.name }))]} />
      <Select label="Status" value={status} onChange={(e) => setStatus(e.target.value as DeploymentStatus)}
        options={statuses.map((value) => ({ value, label: labels[value] }))} />
    </FormModal>
  );
}
