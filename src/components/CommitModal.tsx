'use client';

import { useLayoutEffect, useState } from 'react';
import { toast } from 'sonner';
import FormModal from '@/components/ui/FormModal';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { useCreateCommit } from '@/hooks/useCommits';
import { handleApiError } from '@/lib/api/client';
import { ProjectDto, UserDto } from '@/types';
import { useAuthStore } from '@/stores/auth';

interface CommitModalProps {
  open: boolean;
  onClose: () => void;
  projects: ProjectDto[] | undefined;
  users: UserDto[] | undefined;
}

export default function CommitModal({ open, onClose, projects, users }: CommitModalProps) {
  const createCommit = useCreateCommit();
  const currentUserId = useAuthStore((state) => state.user?.id);
  const [message, setMessage] = useState('');
  const [projectId, setProjectId] = useState('');
  const [userId, setUserId] = useState('');

  useLayoutEffect(() => {
    if (!open) return;
    setMessage('');
    setProjectId('');
    setUserId(currentUserId ? String(currentUserId) : '');
  }, [open, currentUserId]);

  const submit = async () => {
    try {
      await createCommit.mutateAsync({ message: message.trim(), projectId: Number(projectId), userId: Number(userId) });
      toast.success('Commit recorded');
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
      title="Record Commit"
      description="Projects connected to GitHub record pushed commits on their own."
      submitLabel="Record commit"
      onSubmit={submit}
    >
      <Input label="Message" placeholder="Fix retry on timeout" required value={message} onChange={(e) => setMessage(e.target.value)} />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Select label="Project" required value={projectId} onChange={(e) => setProjectId(e.target.value)}
          options={[{ value: '', label: 'Select a project' }, ...(projects ?? []).map((p) => ({ value: String(p.id), label: p.name }))]} />
        <Select label="Author" required value={userId} onChange={(e) => setUserId(e.target.value)}
          options={[{ value: '', label: 'Select a user' }, ...(users ?? []).map((u) => ({ value: String(u.id), label: u.name }))]} />
      </div>
    </FormModal>
  );
}
