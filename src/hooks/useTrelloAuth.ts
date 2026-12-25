import { useState } from 'react';
import { useAuthStore } from '@/stores/auth';
import { isDemoMode } from '@/lib/demoMode';
import { resolveOAuthRedirectUri } from '@/lib/oauthState';

const TRELLO_API_KEY = process.env.NEXT_PUBLIC_TRELLO_API_KEY || '';
const TRELLO_APP_NAME = 'DevPulseX';
const STATE_KEY = 'trello_oauth_state';

const createState = () => {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
};

export const useTrelloAuth = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuthStore();

  const initiateTrelloLogin = () => {
    if (!user) {
      setError('You must be logged in to link Trello account');
      return;
    }

    if (isDemoMode()) {
      setError('Demo mode is read-only. Sign in to link your own Trello account.');
      return;
    }

    if (!TRELLO_API_KEY) {
      setError(
        'Trello is not configured: NEXT_PUBLIC_TRELLO_API_KEY is missing.'
      );
      return;
    }

    const state = createState();
    sessionStorage.setItem(STATE_KEY, state);

    const params = new URLSearchParams({
      key: TRELLO_API_KEY,
      name: TRELLO_APP_NAME,
      expiration: '30days',
      response_type: 'token',
      callback_method: 'fragment',
      scope: 'read', // nothing here writes to Trello
      return_url: `${resolveOAuthRedirectUri(process.env.NEXT_PUBLIC_TRELLO_REDIRECT_URI)}?state=${state}`,
    });

    const authUrl = `https://trello.com/1/authorize?${params.toString()}`;
    setLoading(true);
    window.location.href = authUrl;
  };

  return {
    initiateTrelloLogin,
    loading,
    error,
  };
};
