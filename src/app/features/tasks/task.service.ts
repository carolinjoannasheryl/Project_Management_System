import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { API_BASE_URL } from '../../core/api/api.config';
import {
  CreateCommentResponse,
  ProjectMembersResponse,
  TaskCommentsResponse,
  TaskResponse,
  UpdateTaskRequest,
  UpdateTaskResponse,
  UserResponse,
} from './task.models';

@Injectable({ providedIn: 'root' })
export class TaskService {
  constructor(private readonly http: HttpClient) {}

  getTask(taskId: string) {
    return this.http.get<TaskResponse>(`${API_BASE_URL}/tasks/${taskId}`);
  }

  listComments(taskId: string) {
    return this.http.get<TaskCommentsResponse>(
      `${API_BASE_URL}/tasks/${taskId}/comments`,
    );
  }

  createComment(taskId: string, body: string) {
    return this.http.post<CreateCommentResponse>(
      `${API_BASE_URL}/tasks/${taskId}/comments`,
      { body },
    );
  }

  getUser(userId: string) {
    return this.http.get<UserResponse>(`${API_BASE_URL}/users/${userId}`);
  }

  listProjectMembers(projectId: string) {
    return this.http.get<ProjectMembersResponse>(
      `${API_BASE_URL}/projects/${projectId}/members`,
    );
  }

  updateTask(taskId: string, payload: UpdateTaskRequest) {
    return this.http.patch<UpdateTaskResponse>(`${API_BASE_URL}/tasks/${taskId}`, payload);
  }

  deleteTask(taskId: string) {
    return this.http.delete<{ message: string }>(`${API_BASE_URL}/tasks/${taskId}`);
  }
}
