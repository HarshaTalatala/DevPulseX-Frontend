import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { commitsApi } from '@/lib/api/commits';
import { CommitDto } from '@/types';
import { demoCommits } from '@/lib/demoData';
import { enforceDemoReadOnly, isDemoMode } from '@/lib/demoMode';

export const useCommits = () => {
  return useQuery({
    queryKey: ['commits'],
    queryFn: () => (isDemoMode() ? Promise.resolve(demoCommits) : commitsApi.getAll()),
  });
};

export const useCommit = (id: number) => {
  return useQuery({
    queryKey: ['commits', id],
    queryFn: () => commitsApi.getById(id),
    enabled: !!id,
  });
};

export const useCreateCommit = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: Omit<CommitDto, 'id' | 'timestamp'>) => {
      enforceDemoReadOnly();
      return commitsApi.create(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['project-metrics'] });
      queryClient.invalidateQueries({ queryKey: ['commits'] });
    },
  });
};

export const useUpdateCommit = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Omit<CommitDto, 'id' | 'timestamp'> }) => {
      enforceDemoReadOnly();
      return commitsApi.update(id, data);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['project-metrics'] });
      queryClient.invalidateQueries({ queryKey: ['commits'] });
      queryClient.invalidateQueries({ queryKey: ['commits', variables.id] });
    },
  });
};

export const useDeleteCommit = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => {
      enforceDemoReadOnly();
      return commitsApi.delete(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['project-metrics'] });
      queryClient.invalidateQueries({ queryKey: ['commits'] });
    },
  });
};
