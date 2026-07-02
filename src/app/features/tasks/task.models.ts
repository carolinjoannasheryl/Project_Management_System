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

export type TaskResponse = {
  task: Task;
};

export type TaskComment = {
  id: string;
  taskId: string;
  body: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  authorName: string;
  authorEmail: string;
};

export type TaskCommentsResponse = {
  comments: TaskComment[];
};

export type CreateCommentResponse = {
  message: string;
  comment: TaskComment;
};

export type UserSummary = {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
};

export type UserResponse = {
  user: UserSummary;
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

export type UpdateTaskRequest = {
  title?: string;
  description?: string;
  priority?: 'low' | 'medium' | 'high';
  assigneeId?: string;
};

export type UpdateTaskResponse = {
  message: string;
  task: Task;
};
