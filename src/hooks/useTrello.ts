import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { trelloApi } from '@/lib/api/trello';
import { shouldRetry } from '@/lib/api/client';
import { useAuthStore } from '@/stores/auth';
import { demoTrelloBoardAggregates, demoTrelloBoards } from '@/lib/demoData';
import { enforceDemoReadOnly, isDemoMode } from '@/lib/demoMode';

export const useTrelloBoards = () => {
  const { user } = useAuthStore();
  const isTrelloLinked = !!(user?.trelloId && user?.trelloUsername);

  return useQuery({
    queryKey: ['trello', 'boards', user?.id],
    queryFn: async () => (isDemoMode() ? demoTrelloBoards : trelloApi.getBoards()),
    enabled: isTrelloLinked,
    retry: shouldRetry(1),
    refetchOnWindowFocus: false,
  });
};

export const useTrelloBoardAggregate = (boardId?: string) => {
  const { user } = useAuthStore();
  const isTrelloLinked = !!(user?.trelloId && user?.trelloUsername);

  return useQuery({
    queryKey: ['trello', 'board-aggregate', boardId, user?.id],
    queryFn: async () =>
      isDemoMode() ? demoTrelloBoardAggregates[boardId!] || { lists: [] } : trelloApi.getBoard(boardId!),
    enabled: !!boardId && isTrelloLinked,
    retry: shouldRetry(1),
  });
};

export const useUnlinkTrelloAccount = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      if (isDemoMode()) enforceDemoReadOnly();
      return trelloApi.unlinkAccount();
    },
    onSuccess: () => {
      const { user, token, setAuth } = useAuthStore.getState();
      if (user && token) setAuth({ ...user, trelloId: undefined, trelloUsername: undefined }, token);
      queryClient.removeQueries({ queryKey: ['trello'] });
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });
};

export const useSyncTrelloTasks = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (projectId: number) => {
      if (isDemoMode()) enforceDemoReadOnly();
      return trelloApi.syncTasks(projectId);
    },
    onSuccess: () => {
      // The sync read the board afresh, so the preview may be out of date too.
      ['tasks', 'dashboard', 'project-metrics', 'trello'].forEach((key) =>
        queryClient.invalidateQueries({ queryKey: [key] })
      );
    },
  });
};
