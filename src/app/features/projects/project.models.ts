export type Project = {
  id: string;
  name: string;
  description: string | null;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
};

export type ProjectsResponse = {
  projects: Project[];
};

export type ProjectResponse = {
  project: Project;
};

export type CreateProjectRequest = {
  name: string;
  description?: string;
};

export type CreateProjectResponse = {
  message: string;
  project: Project;
};

export type UpdateProjectRequest = {
  name?: string;
  description?: string;
};

export type UpdateProjectResponse = {
  message: string;
  project: Project;
};

export type DeleteProjectResponse = {
  message: string;
};

export type TaskStatus = 'todo' | 'in_progress' | 'done';

export type Task = {
  id: string;
  projectId: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: 'low' | 'medium' | 'high';
  assigneeId: string | null;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
};

export type TasksResponse = {
  tasks: Task[];
};

export type ProjectMember = {
  id: string;
  projectId: string;
  userId: string;
  role: string;
  createdAt: string;
  userName: string;
  userEmail: string;
};

export type ProjectMembersResponse = {
  members: ProjectMember[];
};

export type UserSummary = {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
};

export type UsersResponse = {
  users: UserSummary[];
};

export type AddProjectMemberRequest = {
  userId: string;
  role: 'manager' | 'developer';
};

export type AddProjectMemberResponse = {
  message: string;
  member: ProjectMember;
};

export type UpdateProjectMemberRequest = {
  role: 'manager' | 'developer';
};

export type UpdateProjectMemberResponse = {
  message: string;
  member: ProjectMember;
};

export type DeleteProjectMemberResponse = {
  message: string;
};

export type CreateTaskRequest = {
  title: string;
  description?: string;
  priority: 'low' | 'medium' | 'high';
  assigneeId?: string;
};

export type CreateTaskResponse = {
  message: string;
  task: Task;
};

export type UpdateTaskStatusResponse = {
  message: string;
  task: Task;
};
