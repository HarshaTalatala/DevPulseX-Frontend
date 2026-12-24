import { Role } from '@/types';
import { useAuthStore } from '@/stores/auth';

/** Mirrors the backend's role checks so the UI only offers what will be allowed. */
export const usePermissions = () => {
  const role = useAuthStore((state) => state.user?.role);
  const isAdmin = role === Role.ADMIN;

  return { isAdmin, canManage: isAdmin || role === Role.MANAGER };
};
