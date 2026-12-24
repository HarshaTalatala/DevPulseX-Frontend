import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { deploymentsApi } from '@/lib/api/deployments';
import { DeploymentDto, DeploymentStatus } from '@/types';
import { demoDeployments } from '@/lib/demoData';
import { enforceDemoReadOnly, isDemoMode } from '@/lib/demoMode';

export const useDeployments = () => {
  return useQuery({
    queryKey: ['deployments'],
    queryFn: () => (isDemoMode() ? Promise.resolve(demoDeployments) : deploymentsApi.getAll()),
  });
};

export const useDeployment = (id: number) => {
  return useQuery({
    queryKey: ['deployments', id],
    queryFn: () => deploymentsApi.getById(id),
    enabled: !!id,
  });
};

export const useCreateDeployment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: Omit<DeploymentDto, 'id' | 'timestamp'>) => {
      enforceDemoReadOnly();
      return deploymentsApi.create(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['project-metrics'] });
      queryClient.invalidateQueries({ queryKey: ['deployments'] });
    },
  });
};

export const useUpdateDeployment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Omit<DeploymentDto, 'id' | 'timestamp'> }) => {
      enforceDemoReadOnly();
      return deploymentsApi.update(id, data);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['project-metrics'] });
      queryClient.invalidateQueries({ queryKey: ['deployments'] });
      queryClient.invalidateQueries({ queryKey: ['deployments', variables.id] });
    },
  });
};

export const useTransitionDeploymentStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: DeploymentStatus }) => {
      enforceDemoReadOnly();
      return deploymentsApi.transitionStatus(id, status);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['project-metrics'] });
      queryClient.invalidateQueries({ queryKey: ['deployments'] });
    },
  });
};

export const useDeleteDeployment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => {
      enforceDemoReadOnly();
      return deploymentsApi.delete(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['project-metrics'] });
      queryClient.invalidateQueries({ queryKey: ['deployments'] });
    },
  });
};
