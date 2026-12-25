import apiClient from './client';

export type GithubInsights = {
  username: string;
  repoCount: number;
  totalPullRequests: number;
  recentCommits: number;
  // Additional metrics
  totalIssues: number;
  openIssues: number;
  closedIssues: number;
  totalStars: number;
  followers: number;
  following: number;
  publicGists: number;
  // Recent activity
  recentPRs: number;
  recentIssues: number;
  mostActiveRepo: string;
  // Metadata
  fetchedAt?: string;
  avatarUrl?: string;
  profileUrl?: string;
  // True when GitHub is unavailable and this is the last good result (see fetchedAt)
  stale?: boolean;
};

// The backend passes GitHub's own repository JSON through
export type GithubRepository = {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  private: boolean;
  updated_at: string;
  topics?: string[];
};

export const githubApi = {
  getInsights: async (): Promise<GithubInsights> => {
    const response = await apiClient.get<GithubInsights>('/github/insights');
    return response.data;
  },
  
  getRepositories: async (): Promise<GithubRepository[]> => {
    const response = await apiClient.get<GithubRepository[]>('/github/repositories');
    return response.data;
  },
};
