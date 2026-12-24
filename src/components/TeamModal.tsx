'use client';

import { useLayoutEffect, useState } from 'react';
import { toast } from 'sonner';
import FormModal from '@/components/ui/FormModal';
import { Input } from '@/components/ui/Input';
import { useCreateTeam, useUpdateTeam } from '@/hooks/useTeams';
import { handleApiError } from '@/lib/api/client';
import { TeamDto, UserDto } from '@/types';

interface TeamModalProps {
  open: boolean;
  onClose: () => void;
  team: TeamDto | null;
  users: UserDto[] | undefined;
}

export default function TeamModal({ open, onClose, team, users }: TeamModalProps) {
  const createTeam = useCreateTeam();
  const updateTeam = useUpdateTeam();
  const [name, setName] = useState('');
  const [memberIds, setMemberIds] = useState<number[]>([]);

  useLayoutEffect(() => {
    if (!open) return;
    setName(team?.name ?? '');
    setMemberIds(team?.memberIds ?? []);
  }, [open, team]);

  const toggle = (id: number) => {
    setMemberIds((ids) => (ids.includes(id) ? ids.filter((memberId) => memberId !== id) : [...ids, id]));
  };

  const submit = async () => {
    const data = { name: name.trim(), memberIds };
    try {
      if (team) {
        await updateTeam.mutateAsync({ id: team.id, data });
        toast.success('Team updated');
      } else {
        await createTeam.mutateAsync(data);
        toast.success('Team created');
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
      title={team ? 'Edit Team' : 'Create Team'}
      description="Members can see this team's projects, tasks and deployments."
      submitLabel={team ? 'Save changes' : 'Create team'}
      onSubmit={submit}
    >
      <Input label="Name" placeholder="Platform" required value={name} onChange={(e) => setName(e.target.value)} />
      <fieldset>
        <legend className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Members ({memberIds.length})
        </legend>
        <div className="max-h-56 overflow-y-auto rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-black divide-y divide-gray-200 dark:divide-neutral-800">
          {(users ?? []).map((user) => (
            <label key={user.id} className="flex items-center gap-3 px-4 py-2.5 cursor-pointer hover:bg-gray-50 dark:hover:bg-neutral-900">
              <input
                type="checkbox"
                checked={memberIds.includes(user.id)}
                onChange={() => toggle(user.id)}
                className="rounded border-gray-300 dark:border-gray-700 accent-black dark:accent-white"
              />
              <span className="min-w-0">
                <span className="block text-sm text-gray-900 dark:text-gray-100 truncate">{user.name}</span>
                <span className="block text-xs text-gray-500 dark:text-gray-400 truncate">{user.email}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
    </FormModal>
  );
}
