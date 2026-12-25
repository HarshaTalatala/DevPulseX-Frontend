// Enums from backend
export enum Role {
  ADMIN = 'ADMIN',
  DEVELOPER = 'DEVELOPER',
  MANAGER = 'MANAGER',
}

export enum TaskStatus {
  TODO = 'TODO',
  IN_PROGRESS = 'IN_PROGRESS',
  REVIEW = 'REVIEW',
  DONE = 'DONE',
  BLOCKED = 'BLOCKED',
}

export enum IssueStatus {
  OPEN = 'OPEN',
  IN_PROGRESS = 'IN_PROGRESS',
  RESOLVED = 'RESOLVED',
  CLOSED = 'CLOSED',
}

export enum DeploymentStatus {
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
  SUCCESS = 'SUCCESS',
  FAILED = 'FAILED',
}

// User Types
export interface UserDto {
  id: number;
  name: string;
  email: string;
  role: Role;
  
  // GitHub OAuth fields
  githubId?: number;
  githubUsername?: string;
  githubAvatarUrl?: string;
  
  // Google OAuth fields
  googleId?: string;
  googleEmail?: string;
  googleName?: string;
  googlePictureUrl?: string;
  
  // Trello OAuth fields
  trelloId?: string;
  trelloUsername?: string;
}

export interface CreateUserRequest {
  name: string;
  email: string;
  password: string;
  role: Role;
}

export interface UpdateUserRequest {
  name?: string;
  email?: string;
  role?: Role;
}

// Auth Types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: UserDto;
}

// Team Types
export interface TeamDto {
  id: number;
  name: string;
  memberIds: number[];
}

// Project Types
export interface ProjectDto {
  id: number;
  name: string;
  teamId: number;
  trelloBoardId?: string | null;

  // Read-only: set while a GitHub repository sends webhooks to this project
  githubRepo?: string | null;
  productionEnvironment?: string | null;
  lastWebhookAt?: string | null;
}

export interface ConnectWebhookRequest {
  repo: string; // owner/name
  productionEnvironment?: string;
}

export interface ConnectWebhookResponse {
  repo: string;
  path: string;
  secret: string; // shown once
  events: string[];
}

// Task Types
export interface TaskDto {
  id: number;
  title: string;
  description?: string;
  projectId: number;
  assignedUserId?: number;
  status: TaskStatus;
  dueDate?: string; // LocalDate as ISO string
}

// Issue Types
export interface IssueDto {
  id: number;
  projectId: number;
  userId: number;
  description: string;
  status: IssueStatus;
}

// Commit Types
export interface CommitDto {
  id: number;
  projectId: number;
  userId: number | null; // null when a pushed commit's author has no account here
  message: string;
  timestamp: string; // Instant as ISO string
  sha?: string | null;
  authorName?: string | null;
}

// Deployment Types
export interface DeploymentDto {
  id: number;
  projectId: number;
  status: DeploymentStatus;
  timestamp: string; // Instant as ISO string
  sha?: string | null;
  environment?: string | null;
}

// Dashboard Types
export interface ProjectMetricsDto {
  projectId: number;
  projectName: string;
  totalTasks: number;
  tasksByStatus: Record<string, number>;
  totalCommits: number;
  commitsOverTime: Record<string, number>; // ISO date -> count
  commitsPerUser: Record<string, number>; // userId -> count
  totalIssues: number;
  issuesByStatus: Record<string, number>;
  issuesAssignedPerUser: Record<string, number>; // userId -> count
  totalDeployments: number;
  deploymentsByStatus: Record<string, number>;
  lastDeploymentStatus?: string;
  lastDeploymentTimestamp?: string;
}

export interface UserMetricsDto {
  userId: number;
  userName: string;
  userEmail: string;
  totalTasks: number;
  tasksByStatus: Record<string, number>;
  totalCommits: number;
  totalIssuesAssigned: number;
  issuesByStatus: Record<string, number>;
}

// DORA metrics. The nullable ones are null when there is nothing to measure yet.
export interface DeliveryMetricsDto {
  days: number;
  deployments: number;
  failedDeployments: number;
  deploymentsPerWeek: number;
  leadTimeHours: number | null;
  changeFailureRatePercent: number | null;
  recoveryTimeHours: number | null;
}

export interface DashboardDto {
  totalProjects: number;
  totalUsers: number;
  totalTeams: number;
  totalTasks: number;
  tasksByStatus: Record<string, number>;
  totalCommits: number;
  totalIssues: number;
  issuesByStatus: Record<string, number>;
  totalDeployments: number;
  deploymentsByStatus: Record<string, number>;
  projects: ProjectMetricsDto[];
  users: UserMetricsDto[];
}

// API Error Response
export interface ApiError {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  path: string;
  details?: string[] | null; // one line per invalid field
}

export interface TrelloBoard {
  id: string;
  name: string;
}

export interface TrelloCard {
  id: string;
  name: string;
  desc: string;
  labels: string[];
  members: string[];
}

export interface TrelloBoardView {
  lists: Array<{ listId: string; listName: string; cards: TrelloCard[] }>;
}

export interface TrelloSyncResult {
  created: number;
  updated: number;
  ignored: number;
}
