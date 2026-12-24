'use client';

import { useLayoutEffect, useState } from 'react';
import { toast } from 'sonner';
import FormModal from '@/components/ui/FormModal';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { usePermissions } from '@/hooks/usePermissions';
import { useCreateUser, useUpdateUser } from '@/hooks/useUsers';
import { handleApiError } from '@/lib/api/client';
import { Role, UserDto } from '@/types';

interface UserModalProps {
  open: boolean;
  onClose: () => void;
  user: UserDto | null;
}

const roleOptions = [
  { value: Role.DEVELOPER, label: 'Developer' },
  { value: Role.MANAGER, label: 'Manager' },
  { value: Role.ADMIN, label: 'Admin' },
];

export default function UserModal({ open, onClose, user }: UserModalProps) {
  const { isAdmin } = usePermissions();
  const createUser = useCreateUser();
  const updateUser = useUpdateUser();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>(Role.DEVELOPER);

  useLayoutEffect(() => {
    if (!open) return;
    setName(user?.name ?? '');
    setEmail(user?.email ?? '');
    setPassword('');
    setRole(user?.role ?? Role.DEVELOPER);
  }, [open, user]);

  const submit = async () => {
    const data = { name: name.trim(), email: email.trim(), role };
    try {
      if (user) {
        await updateUser.mutateAsync({ id: user.id, data });
        toast.success('User updated');
      } else {
        await createUser.mutateAsync({ ...data, password });
        toast.success('User created');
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
      title={user ? 'Edit User' : 'Create User'}
      description={user && !isAdmin ? 'Only an admin can change the email or role.' : 'Set who they are and what they can do.'}
      submitLabel={user ? 'Save changes' : 'Create user'}
      onSubmit={submit}
    >
      <Input label="Name" placeholder="Alex Doe" required value={name} onChange={(e) => setName(e.target.value)} />
      <Input label="Email" type="email" placeholder="alex@company.com" required disabled={!!user && !isAdmin} value={email} onChange={(e) => setEmail(e.target.value)} />
      {!user && (
        <Input label="Password" type="password" placeholder="At least 6 characters" autoComplete="new-password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} />
      )}
      <Select label="Role" disabled={!!user && !isAdmin} value={role} onChange={(e) => setRole(e.target.value as Role)} options={roleOptions} />
    </FormModal>
  );
}
