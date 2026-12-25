"use client";

import { useTrelloAuth } from '@/hooks/useTrelloAuth';
import { useUnlinkTrelloAccount } from '@/hooks/useTrello';
import { handleApiError } from '@/lib/api/client';
import { useAuthStore } from '@/stores/auth';
import { toast } from 'sonner';
import { CheckCircle, Link as LinkIcon } from 'lucide-react';

export default function TrelloAccountLink() {
  const { user } = useAuthStore();
  const { initiateTrelloLogin, error, loading } = useTrelloAuth();

  const unlink = useUnlinkTrelloAccount();

  const isLinked = !!(user?.trelloId && user?.trelloUsername);

  const handleLink = () => {
    initiateTrelloLogin();
  };

  const handleUnlink = async () => {
    if (!window.confirm('Unlink your Trello account? Tasks that were already imported stay.')) return;
    try {
      await unlink.mutateAsync();
      toast.success('Trello account unlinked');
    } catch (err) {
      toast.error(handleApiError(err));
    }
  };

  if (isLinked) {
    return (
      <div className="p-4 bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-white/10 rounded-lg">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <CheckCircle className="h-5 w-5 text-gray-700 dark:text-gray-300" />
            <div>
              <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                Trello Account Linked
              </h3>
              <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">
                Connected as <span className="font-medium">@{user?.trelloUsername}</span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleLink}
              disabled={loading}
              className="px-3 py-1.5 bg-neutral-950 hover:bg-black text-white dark:bg-white dark:text-black dark:hover:bg-neutral-100 rounded-md text-xs font-medium inline-flex items-center gap-1.5 transition-colors disabled:opacity-60"
            >
              <LinkIcon className="h-3.5 w-3.5" />
              {loading ? 'Redirecting…' : 'Re-link'}
            </button>
            <button
              onClick={handleUnlink}
              disabled={unlink.isPending}
              className="px-3 py-1.5 rounded-md text-xs font-medium border border-neutral-200 dark:border-white/10 text-gray-700 dark:text-gray-300 hover:bg-neutral-100 dark:hover:bg-white/5 transition-colors disabled:opacity-60"
            >
              {unlink.isPending ? 'Unlinking…' : 'Unlink'}
            </button>
          </div>
        </div>
        {error && (
          <div className="mt-3 p-2 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 rounded text-xs text-red-600 dark:text-red-400">
            {error}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="p-4 bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-white/10 rounded-lg">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-1">
            Link Your Trello Account
          </h3>
          <p className="text-xs text-gray-600 dark:text-gray-400">
            Connect your Trello account to access boards, lists, and cards directly in DevPulseX.
          </p>
        </div>
      </div>
      {error && (
        <div className="mb-3 p-2 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 rounded text-xs text-red-600 dark:text-red-400">
          {error}
        </div>
      )}
      <button
        onClick={handleLink}
        disabled={loading}
        className="px-4 py-2 bg-neutral-950 hover:bg-black text-white dark:bg-white dark:text-black dark:hover:bg-neutral-100 rounded-md text-sm font-medium inline-flex items-center gap-2 transition-colors"
      >
        <LinkIcon className="h-4 w-4" />
        {loading ? 'Redirecting…' : 'Link Trello Account'}
      </button>
    </div>
  );
}
