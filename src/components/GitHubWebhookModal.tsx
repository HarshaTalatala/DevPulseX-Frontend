'use client';

import { useLayoutEffect, useState } from 'react';
import { Copy } from 'lucide-react';
import { toast } from 'sonner';
import FormModal from '@/components/ui/FormModal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useConnectGithubWebhook, useDisconnectGithubWebhook } from '@/hooks/useProjects';
import { API_URL, handleApiError } from '@/lib/api/client';
import { ConnectWebhookResponse, ProjectDto } from '@/types';

interface GitHubWebhookModalProps {
  open: boolean;
  onClose: () => void;
  project: ProjectDto | null;
}

function CopyField({ label, value }: { label: string; value: string }) {
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(`${label} copied`);
    } catch {
      toast.error('Copy failed. Select the text and copy it yourself.');
    }
  };

  return (
    <div className="flex items-end gap-2">
      <Input label={label} readOnly value={value} aria-label={label} className="font-mono" onFocus={(e) => e.target.select()} />
      <Button type="button" variant="outline" onClick={copy} aria-label={`Copy ${label.toLowerCase()}`}>
        <Copy className="h-4 w-4" />
      </Button>
    </div>
  );
}

export default function GitHubWebhookModal({ open, onClose, project }: GitHubWebhookModalProps) {
  const connect = useConnectGithubWebhook();
  const disconnect = useDisconnectGithubWebhook();
  const [repo, setRepo] = useState('');
  const [environment, setEnvironment] = useState('');
  const [connection, setConnection] = useState<ConnectWebhookResponse | null>(null);

  // Only when it opens: a refetch of the project must not wipe the secret, which is shown once
  useLayoutEffect(() => {
    if (!open) return;
    setRepo(project?.githubRepo ?? '');
    setEnvironment(project?.productionEnvironment ?? '');
    setConnection(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, project?.id]);

  const connected = !!project?.githubRepo;

  const submit = async () => {
    if (!project) return;
    try {
      const data = { repo: repo.trim(), productionEnvironment: environment.trim() || undefined };
      setConnection(await connect.mutateAsync({ id: project.id, data }));
    } catch (error) {
      toast.error(handleApiError(error));
      throw error;
    }
  };

  const handleDisconnect = async () => {
    if (!project || !confirm(`Stop receiving events from ${project.githubRepo}? Recorded commits and deployments stay.`)) return;
    try {
      await disconnect.mutateAsync(project.id);
      toast.success('Repository disconnected');
      onClose();
    } catch (error) {
      toast.error(handleApiError(error));
    }
  };

  const result = connection && (
    <>
      <p className="text-sm text-gray-600 dark:text-gray-400">
        Add this webhook on GitHub under <span className="font-medium text-gray-900 dark:text-white">{connection.repo} → Settings → Webhooks</span>.
        The secret is shown only now.
      </p>
      <CopyField label="Payload URL" value={API_URL.replace(/\/api\/?$/, '') + connection.path} />
      <CopyField label="Secret" value={connection.secret} />
      <ul className="list-disc pl-5 space-y-1 text-sm text-gray-600 dark:text-gray-400">
        <li>Content type: application/json</li>
        <li>Choose “Let me select individual events”, then tick Pushes and Deployment statuses</li>
      </ul>
    </>
  );

  return (
    <FormModal
      open={open}
      onClose={onClose}
      title={connected || connection ? 'GitHub Connection' : 'Connect GitHub'}
      description={project ? `Pushes and deployments from the repository are recorded in ${project.name}.` : undefined}
      submitLabel={connected ? 'Reconnect' : 'Connect'}
      onSubmit={submit}
      result={result || undefined}
      footerStart={connected && (
        <Button type="button" variant="outline" isLoading={disconnect.isPending} onClick={handleDisconnect}>Disconnect</Button>
      )}
    >
      <Input label="Repository" placeholder="owner/name" required pattern="[A-Za-z0-9\-]+/[A-Za-z0-9._\-]+" title="owner/name" value={repo} onChange={(e) => setRepo(e.target.value)} />
      <Input label="Production environment (optional)" placeholder="production" value={environment} onChange={(e) => setEnvironment(e.target.value)} />
      <p className="text-xs text-gray-500 dark:text-gray-400">
        {connected
          ? 'Reconnecting creates a new secret, so the webhook on GitHub has to be updated with it.'
          : 'Left empty, any environment whose name starts with “prod” counts as production.'}
      </p>
    </FormModal>
  );
}
