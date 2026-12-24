'use client';

import { useLayoutEffect, useState } from 'react';
import { toast } from 'sonner';
import FormModal from '@/components/ui/FormModal';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { useCreateProject, useUpdateProject } from '@/hooks/useProjects';
import { handleApiError } from '@/lib/api/client';
import { ProjectDto, TeamDto } from '@/types';

interface ProjectModalProps {
  open: boolean;
  onClose: () => void;
  project: ProjectDto | null;
  teams: TeamDto[] | undefined;
}

export default function ProjectModal({ open, onClose, project, teams }: ProjectModalProps) {
  const createProject = useCreateProject();
  const updateProject = useUpdateProject();
  const [name, setName] = useState('');
  const [teamId, setTeamId] = useState('');

  useLayoutEffect(() => {
    if (!open) return;
    setName(project?.name ?? '');
    setTeamId(project ? String(project.teamId) : '');
  }, [open, project]);

  const hasTeams = !!teams?.length;

  const submit = async () => {
    const data = { name: name.trim(), teamId: Number(teamId) };
    try {
      if (project) {
        await updateProject.mutateAsync({ id: project.id, data: { ...data, trelloBoardId: project.trelloBoardId } });
        toast.success('Project updated');
      } else {
        await createProject.mutateAsync(data);
        toast.success('Project created');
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
      title={project ? 'Edit Project' : 'Create Project'}
      description="A project belongs to one team, whose members can see it."
      submitLabel={project ? 'Save changes' : 'Create project'}
      submitDisabled={!hasTeams}
      onSubmit={submit}
    >
      <Input label="Name" placeholder="Payments API" required value={name} onChange={(e) => setName(e.target.value)} />
      <Select
        label="Team"
        required
        value={teamId}
        onChange={(e) => setTeamId(e.target.value)}
        options={[
          { value: '', label: hasTeams ? 'Select a team' : 'Create a team first, on the Teams page' },
          ...(teams ?? []).map((team) => ({ value: String(team.id), label: team.name })),
        ]}
      />
    </FormModal>
  );
}
