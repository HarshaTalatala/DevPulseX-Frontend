export const demoTrelloBoards = [
  { id: 'demo-board-api', name: 'API Service Board' },
  { id: 'demo-board-ui', name: 'Dashboard UI Board' },
  { id: 'demo-board-platform', name: 'Platform Operations' },
];

export const demoTrelloBoardAggregates: Record<string, { lists: Array<{ listId: string; listName: string; cards: any[] }> }> = {
  'demo-board-api': {
    lists: [
      {
        listId: 'demo-api-backlog',
        listName: 'Backlog',
        cards: [
          { id: 'demo-api-card-1', name: 'Document rate-limit behavior', desc: 'Add examples for clients and operators.', labels: ['Documentation'], memberIds: ['Bob Chen'] },
          { id: 'demo-api-card-2', name: 'Review webhook retry policy', desc: 'Confirm retry windows before the next release.', labels: ['Review'], memberIds: [] },
        ],
      },
      {
        listId: 'demo-api-progress',
        listName: 'In Progress',
        cards: [
          { id: 'demo-api-card-3', name: 'Rate limiting middleware', desc: 'Protect auth endpoints from burst traffic.', labels: ['Engineering'], memberIds: ['Charlie Rao'] },
        ],
      },
      {
        listId: 'demo-api-done',
        listName: 'Done',
        cards: [
          { id: 'demo-api-card-4', name: 'OAuth callback hardening', desc: 'Sanitize callback failures and recovery paths.', labels: ['Security'], memberIds: ['Alice Johnson'] },
        ],
      },
    ],
  },
  'demo-board-ui': {
    lists: [
      {
        listId: 'demo-ui-planning',
        listName: 'Planning',
        cards: [
          { id: 'demo-ui-card-1', name: 'Refresh onboarding empty states', desc: 'Make the first-run dashboard feel useful immediately.', labels: ['Design'], memberIds: ['Diana Kim'] },
        ],
      },
      {
        listId: 'demo-ui-progress',
        listName: 'In Progress',
        cards: [
          { id: 'demo-ui-card-2', name: 'Dashboard responsive pass', desc: 'Check dense analytics layouts at tablet widths.', labels: ['Frontend'], memberIds: ['Eve Park'] },
          { id: 'demo-ui-card-3', name: 'Theme flash on first paint', desc: 'Resolve the initial light-mode flicker.', labels: ['Bug'], memberIds: [] },
        ],
      },
      {
        listId: 'demo-ui-done',
        listName: 'Shipped',
        cards: [
          { id: 'demo-ui-card-4', name: 'Project list visual refresh', desc: 'Align cards with the monochrome dashboard language.', labels: ['Design'], memberIds: ['Alice Johnson'] },
        ],
      },
    ],
  },
  'demo-board-platform': {
    lists: [
      {
        listId: 'demo-platform-queue',
        listName: 'Queue',
        cards: [
          { id: 'demo-platform-card-1', name: 'Audit CI quality gates', desc: 'Review failing checks and owner coverage.', labels: ['DevOps'], memberIds: ['Charlie Rao'] },
        ],
      },
      { listId: 'demo-platform-done', listName: 'Completed', cards: [] },
    ],
  },
};
import {
  DashboardDto,
  DeliveryMetricsDto,
  DeploymentDto,
  DeploymentStatus,
  IssueDto,
  IssueStatus,
  ProjectDto,
  ProjectMetricsDto,
  Role,
  TaskDto,
  TaskStatus,
  TeamDto,
  UserDto,
  UserMetricsDto,
  CommitDto,
} from '@/types';
import { GithubInsights, GithubRepository } from '@/lib/api/github';

const now = new Date();

const isoDaysAgo = (days: number, hours = 10): string => {
  const d = new Date(now);
  d.setDate(d.getDate() - days);
  d.setHours(hours, 0, 0, 0);
  return d.toISOString();
};

export const demoUsers: UserDto[] = [
  { id: 1, name: 'Alice Johnson', email: 'alice@devpulsex.demo', role: Role.ADMIN, githubUsername: 'alicej' },
  { id: 2, name: 'Bob Chen', email: 'bob@devpulsex.demo', role: Role.MANAGER, githubUsername: 'bobchen' },
  { id: 3, name: 'Charlie Rao', email: 'charlie@devpulsex.demo', role: Role.DEVELOPER, githubUsername: 'charliera' },
  { id: 4, name: 'Diana Kim', email: 'diana@devpulsex.demo', role: Role.DEVELOPER, githubUsername: 'dianakim' },
  { id: 5, name: 'Eve Park', email: 'eve@devpulsex.demo', role: Role.DEVELOPER, githubUsername: 'evepark' },
];

export const demoCurrentUser: UserDto = { ...demoUsers[0], trelloId: 'demo-trello-user', trelloUsername: 'devpulsex-demo' };

export const demoTeams: TeamDto[] = [
  { id: 1, name: 'Backend Core', memberIds: [1, 2, 3] },
  { id: 2, name: 'Frontend Experience', memberIds: [1, 4, 5] },
  { id: 3, name: 'DevOps Platform', memberIds: [2, 3] },
];

export const demoProjects: ProjectDto[] = [
  { id: 1, name: 'API Service', teamId: 1, trelloBoardId: 'demo-board-api', githubRepo: 'devpulsex/backend-service', lastWebhookAt: isoDaysAgo(0, 9) },
  { id: 2, name: 'Dashboard UI', teamId: 2, trelloBoardId: 'demo-board-ui' },
  { id: 3, name: 'Analytics Engine', teamId: 3, trelloBoardId: null },
];

export const demoTasks: TaskDto[] = [
  { id: 1, title: 'Rate limiting middleware', description: 'Protect auth endpoints', projectId: 1, assignedUserId: 3, status: TaskStatus.IN_PROGRESS, dueDate: isoDaysAgo(-2).slice(0, 10) },
  { id: 2, title: 'Dashboard onboarding flow', description: 'Improve first run guidance', projectId: 2, assignedUserId: 4, status: TaskStatus.REVIEW, dueDate: isoDaysAgo(-1).slice(0, 10) },
  { id: 3, title: 'Hotfix deployment rollback', description: 'Post-mortem + patch', projectId: 3, assignedUserId: 2, status: TaskStatus.DONE, dueDate: isoDaysAgo(1).slice(0, 10) },
  { id: 4, title: 'Trello sync parity', description: 'Map labels to task fields', projectId: 1, assignedUserId: 5, status: TaskStatus.TODO, dueDate: isoDaysAgo(3).slice(0, 10) },
  { id: 5, title: 'Chart performance pass', description: 'Trim expensive renders', projectId: 2, assignedUserId: 4, status: TaskStatus.BLOCKED, dueDate: isoDaysAgo(0).slice(0, 10) },
  { id: 6, title: 'Pipeline audit', description: 'Harden CI quality gates', projectId: 3, assignedUserId: 3, status: TaskStatus.IN_PROGRESS, dueDate: isoDaysAgo(2).slice(0, 10) },
];

export const demoIssues: IssueDto[] = [
  { id: 1, projectId: 1, userId: 3, description: 'Intermittent 429 handling on GitHub API', status: IssueStatus.IN_PROGRESS },
  { id: 2, projectId: 2, userId: 4, description: 'Mobile nav overlap at 375px width', status: IssueStatus.OPEN },
  { id: 3, projectId: 3, userId: 2, description: 'Failed migration script in staging run', status: IssueStatus.RESOLVED },
  { id: 4, projectId: 2, userId: 5, description: 'Theme flash on first paint', status: IssueStatus.CLOSED },
  { id: 5, projectId: 1, userId: 1, description: 'Trello token re-link edge case', status: IssueStatus.OPEN },
];

export const demoCommits: CommitDto[] = [
  { id: 1, projectId: 1, userId: 3, message: 'Add auth rate limiter and integration tests', timestamp: isoDaysAgo(0, 9) },
  { id: 2, projectId: 2, userId: 4, message: 'Improve dashboard loading skeletons', timestamp: isoDaysAgo(0, 11) },
  { id: 3, projectId: 3, userId: 2, message: 'Fix pipeline cache key invalidation', timestamp: isoDaysAgo(1, 13) },
  { id: 4, projectId: 1, userId: 1, message: 'Refactor OAuth callback error handling', timestamp: isoDaysAgo(2, 10) },
  { id: 5, projectId: 2, userId: 5, message: 'Tighten responsive spacing in project list', timestamp: isoDaysAgo(3, 16) },
  { id: 6, projectId: 3, userId: 3, message: 'Add smoke test for deployment status path', timestamp: isoDaysAgo(4, 14) },
  { id: 7, projectId: 1, userId: 2, message: 'Sanitize OAuth logs and remove code tracing', timestamp: isoDaysAgo(5, 15) },
  { id: 8, projectId: 2, userId: 4, message: 'Replace hardcoded localhost OAuth URL', timestamp: isoDaysAgo(6, 12) },
];

export const demoDeployments: DeploymentDto[] = [
  { id: 1, projectId: 1, status: DeploymentStatus.SUCCESS, timestamp: isoDaysAgo(0, 8) },
  { id: 2, projectId: 2, status: DeploymentStatus.SUCCESS, timestamp: isoDaysAgo(1, 9) },
  { id: 3, projectId: 3, status: DeploymentStatus.FAILED, timestamp: isoDaysAgo(2, 10) },
  { id: 4, projectId: 3, status: DeploymentStatus.SUCCESS, timestamp: isoDaysAgo(2, 14) },
  { id: 5, projectId: 1, status: DeploymentStatus.IN_PROGRESS, timestamp: isoDaysAgo(0, 13) },
  { id: 6, projectId: 2, status: DeploymentStatus.PENDING, timestamp: isoDaysAgo(0, 15) },
];

const demoCommitsPerDay = (projectId: number): Record<string, number> => {
  const perDay: Record<string, number> = {};
  demoCommits.filter((c) => c.projectId === projectId).forEach((c) => {
    const day = c.timestamp.slice(0, 10);
    perDay[day] = (perDay[day] ?? 0) + 1;
  });
  return perDay;
};

export const demoProjectMetrics: ProjectMetricsDto[] = [
  {
    projectId: 1,
    projectName: 'API Service',
    totalTasks: 2,
    tasksByStatus: { TODO: 1, IN_PROGRESS: 1, REVIEW: 0, DONE: 0, BLOCKED: 0 },
    totalCommits: 3,
    commitsOverTime: demoCommitsPerDay(1),
    commitsPerUser: { '1': 1, '2': 1, '3': 1 },
    totalIssues: 2,
    issuesByStatus: { OPEN: 1, IN_PROGRESS: 1, RESOLVED: 0, CLOSED: 0 },
    issuesAssignedPerUser: { '1': 1, '3': 1 },
    totalDeployments: 2,
    deploymentsByStatus: { PENDING: 0, IN_PROGRESS: 1, SUCCESS: 1, FAILED: 0 },
    lastDeploymentStatus: 'SUCCESS',
    lastDeploymentTimestamp: isoDaysAgo(0, 8),
  },
  {
    projectId: 2,
    projectName: 'Dashboard UI',
    totalTasks: 2,
    tasksByStatus: { TODO: 0, IN_PROGRESS: 0, REVIEW: 1, DONE: 0, BLOCKED: 1 },
    totalCommits: 3,
    commitsOverTime: demoCommitsPerDay(2),
    commitsPerUser: { '4': 2, '5': 1 },
    totalIssues: 2,
    issuesByStatus: { OPEN: 1, IN_PROGRESS: 0, RESOLVED: 0, CLOSED: 1 },
    issuesAssignedPerUser: { '4': 1, '5': 1 },
    totalDeployments: 2,
    deploymentsByStatus: { PENDING: 1, IN_PROGRESS: 0, SUCCESS: 1, FAILED: 0 },
    lastDeploymentStatus: 'SUCCESS',
    lastDeploymentTimestamp: isoDaysAgo(1, 9),
  },
  {
    projectId: 3,
    projectName: 'Analytics Engine',
    totalTasks: 2,
    tasksByStatus: { TODO: 0, IN_PROGRESS: 1, REVIEW: 0, DONE: 1, BLOCKED: 0 },
    totalCommits: 2,
    commitsOverTime: demoCommitsPerDay(3),
    commitsPerUser: { '2': 1, '3': 1 },
    totalIssues: 1,
    issuesByStatus: { OPEN: 0, IN_PROGRESS: 0, RESOLVED: 1, CLOSED: 0 },
    issuesAssignedPerUser: { '2': 1 },
    totalDeployments: 2,
    deploymentsByStatus: { PENDING: 0, IN_PROGRESS: 0, SUCCESS: 1, FAILED: 1 },
    lastDeploymentStatus: 'SUCCESS',
    lastDeploymentTimestamp: isoDaysAgo(2, 14),
  },
];

export const demoUserMetrics: UserMetricsDto[] = demoUsers.map((u) => ({
  userId: u.id,
  userName: u.name,
  userEmail: u.email,
  totalTasks: demoTasks.filter((t) => t.assignedUserId === u.id).length,
  tasksByStatus: {
    TODO: demoTasks.filter((t) => t.assignedUserId === u.id && t.status === TaskStatus.TODO).length,
    IN_PROGRESS: demoTasks.filter((t) => t.assignedUserId === u.id && t.status === TaskStatus.IN_PROGRESS).length,
    REVIEW: demoTasks.filter((t) => t.assignedUserId === u.id && t.status === TaskStatus.REVIEW).length,
    DONE: demoTasks.filter((t) => t.assignedUserId === u.id && t.status === TaskStatus.DONE).length,
    BLOCKED: demoTasks.filter((t) => t.assignedUserId === u.id && t.status === TaskStatus.BLOCKED).length,
  },
  totalCommits: demoCommits.filter((c) => c.userId === u.id).length,
  totalIssuesAssigned: demoIssues.filter((i) => i.userId === u.id).length,
  issuesByStatus: {
    OPEN: demoIssues.filter((i) => i.userId === u.id && i.status === IssueStatus.OPEN).length,
    IN_PROGRESS: demoIssues.filter((i) => i.userId === u.id && i.status === IssueStatus.IN_PROGRESS).length,
    RESOLVED: demoIssues.filter((i) => i.userId === u.id && i.status === IssueStatus.RESOLVED).length,
    CLOSED: demoIssues.filter((i) => i.userId === u.id && i.status === IssueStatus.CLOSED).length,
  },
}));

export const demoDashboardSummary: DashboardDto = {
  totalProjects: demoProjects.length,
  totalUsers: demoUsers.length,
  totalTeams: demoTeams.length,
  totalTasks: demoTasks.length,
  tasksByStatus: {
    TODO: demoTasks.filter((t) => t.status === TaskStatus.TODO).length,
    IN_PROGRESS: demoTasks.filter((t) => t.status === TaskStatus.IN_PROGRESS).length,
    REVIEW: demoTasks.filter((t) => t.status === TaskStatus.REVIEW).length,
    DONE: demoTasks.filter((t) => t.status === TaskStatus.DONE).length,
    BLOCKED: demoTasks.filter((t) => t.status === TaskStatus.BLOCKED).length,
  },
  totalCommits: demoCommits.length,
  totalIssues: demoIssues.length,
  issuesByStatus: {
    OPEN: demoIssues.filter((i) => i.status === IssueStatus.OPEN).length,
    IN_PROGRESS: demoIssues.filter((i) => i.status === IssueStatus.IN_PROGRESS).length,
    RESOLVED: demoIssues.filter((i) => i.status === IssueStatus.RESOLVED).length,
    CLOSED: demoIssues.filter((i) => i.status === IssueStatus.CLOSED).length,
  },
  totalDeployments: demoDeployments.length,
  deploymentsByStatus: {
    PENDING: demoDeployments.filter((d) => d.status === DeploymentStatus.PENDING).length,
    IN_PROGRESS: demoDeployments.filter((d) => d.status === DeploymentStatus.IN_PROGRESS).length,
    SUCCESS: demoDeployments.filter((d) => d.status === DeploymentStatus.SUCCESS).length,
    FAILED: demoDeployments.filter((d) => d.status === DeploymentStatus.FAILED).length,
  },
  projects: demoProjectMetrics,
  users: demoUserMetrics,
};

export const demoGithubInsights: GithubInsights = {
  username: 'devpulsex-demo',
  repoCount: 12,
  totalPullRequests: 84,
  recentCommits: 18,
  totalIssues: 46,
  openIssues: 9,
  closedIssues: 37,
  totalStars: 320,
  followers: 157,
  following: 41,
  publicGists: 12,
  recentPRs: 7,
  recentIssues: 5,
  mostActiveRepo: 'devpulsex/dashboard-ui',
  fetchedAt: new Date().toISOString(),
  avatarUrl: 'https://avatars.githubusercontent.com/u/9919?s=200&v=4',
  profileUrl: 'https://github.com/HarshaTalatala',
};

export const demoGithubRepositories: GithubRepository[] = [
  {
    id: 101,
    name: 'dashboard-ui',
    full_name: 'devpulsex/dashboard-ui',
    description: 'Next.js frontend for engineering analytics',
    html_url: 'https://github.com/HarshaTalatala',
    language: 'TypeScript',
    stargazers_count: 94,
    forks_count: 17,
    open_issues_count: 6,
    private: false,
    updated_at: isoDaysAgo(0),
    topics: ['nextjs', 'analytics', 'dashboard'],
  },
  {
    id: 102,
    name: 'backend-service',
    full_name: 'devpulsex/backend-service',
    description: 'Spring Boot backend APIs and integrations',
    html_url: 'https://github.com/HarshaTalatala',
    language: 'Java',
    stargazers_count: 121,
    forks_count: 22,
    open_issues_count: 4,
    private: false,
    updated_at: isoDaysAgo(1),
    topics: ['spring-boot', 'api', 'oauth'],
  },
  {
    id: 103,
    name: 'infra-observability',
    full_name: 'devpulsex/infra-observability',
    description: 'Deployment and telemetry configs',
    html_url: 'https://github.com/HarshaTalatala',
    language: 'HCL',
    stargazers_count: 54,
    forks_count: 8,
    open_issues_count: 2,
    private: false,
    updated_at: isoDaysAgo(2),
    topics: ['terraform', 'infra', 'monitoring'],
  },
];

// Sample numbers for the delivery cards; the backend computes the real ones
export const demoDeliveryMetrics = (projectId: number | undefined, days: number): DeliveryMetricsDto => {
  const finished = demoDeployments.filter(
    (d) => (!projectId || d.projectId === projectId)
      && (d.status === DeploymentStatus.SUCCESS || d.status === DeploymentStatus.FAILED)
  );
  const failed = finished.filter((d) => d.status === DeploymentStatus.FAILED).length;
  return {
    days,
    deployments: finished.length,
    failedDeployments: failed,
    deploymentsPerWeek: Math.round(((finished.length - failed) * 700) / days) / 100,
    leadTimeHours: finished.length ? 18.5 : null,
    changeFailureRatePercent: finished.length ? Math.round((failed * 1000) / finished.length) / 10 : null,
    recoveryTimeHours: failed ? 4 : null,
  };
};
