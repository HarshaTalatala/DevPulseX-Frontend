import apiClient from './client';
import { TrelloBoard, TrelloBoardView, TrelloSyncResult } from '@/types';

export const trelloApi = {
  getBoards: async (): Promise<TrelloBoard[]> => (await apiClient.get('/trello/boards')).data,

  getBoard: async (boardId: string): Promise<TrelloBoardView> =>
    (await apiClient.get(`/trello/boards/${encodeURIComponent(boardId)}`)).data,

  syncTasks: async (projectId: number): Promise<TrelloSyncResult> =>
    (await apiClient.post(`/trello/project/${projectId}/sync-tasks`)).data,

  unlinkAccount: async (): Promise<void> => {
    await apiClient.post('/auth/trello/unlink');
  },
};
