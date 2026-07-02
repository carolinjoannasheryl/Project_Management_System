import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { API_BASE_URL } from '../../core/api/api.config';
import {
  CreateProjectRequest,
  CreateProjectResponse,
  CreateTaskRequest,
  CreateTaskResponse,
  DeleteProjectMemberResponse,
  DeleteProjectResponse,
  AddProjectMemberRequest,
  AddProjectMemberResponse,
  ProjectMembersResponse,
  ProjectResponse,
  ProjectsResponse,
  TasksResponse,
  TaskStatus,
  UpdateProjectMemberRequest,
  UpdateProjectMemberResponse,
  UpdateProjectRequest,
  UpdateProjectResponse,
  UpdateTaskStatusResponse,
  UsersResponse,
} from './project.models';

@Injectable({ providedIn: 'root' })
export class ProjectService {
  constructor(private readonly http: HttpClient) {}

  listProjects() {
    return this.http.get<ProjectsResponse>(`${API_BASE_URL}/projects`);
  }

  createProject(payload: CreateProjectRequest) {
    return this.http.post<CreateProjectResponse>(`${API_BASE_URL}/projects`, payload);
  }

  getProject(projectId: string) {
    return this.http.get<ProjectResponse>(`${API_BASE_URL}/projects/${projectId}`);
  }

  updateProject(projectId: string, payload: UpdateProjectRequest) {
    return this.http.patch<UpdateProjectResponse>(
      `${API_BASE_URL}/projects/${projectId}`,
      payload,
    );
  }

  deleteProject(projectId: string) {
    return this.http.delete<DeleteProjectResponse>(`${API_BASE_URL}/projects/${projectId}`);
  }

  listProjectTasks(projectId: string) {
    return this.http.get<TasksResponse>(`${API_BASE_URL}/projects/${projectId}/tasks`);
  }

  listProjectMembers(projectId: string) {
    return this.http.get<ProjectMembersResponse>(
      `${API_BASE_URL}/projects/${projectId}/members`,
    );
  }

  listUsers() {
    return this.http.get<UsersResponse>(`${API_BASE_URL}/users`);
  }

  addProjectMember(projectId: string, payload: AddProjectMemberRequest) {
    return this.http.post<AddProjectMemberResponse>(
      `${API_BASE_URL}/projects/${projectId}/members`,
      payload,
    );
  }

  updateProjectMember(
    projectId: string,
    memberId: string,
    payload: UpdateProjectMemberRequest,
  ) {
    return this.http.patch<UpdateProjectMemberResponse>(
      `${API_BASE_URL}/projects/${projectId}/members/${memberId}`,
      payload,
    );
  }

  deleteProjectMember(projectId: string, memberId: string) {
    return this.http.delete<DeleteProjectMemberResponse>(
      `${API_BASE_URL}/projects/${projectId}/members/${memberId}`,
    );
  }

  createTask(projectId: string, payload: CreateTaskRequest) {
    return this.http.post<CreateTaskResponse>(
      `${API_BASE_URL}/projects/${projectId}/tasks`,
      payload,
    );
  }

  updateTaskStatus(taskId: string, status: TaskStatus) {
    return this.http.patch<UpdateTaskStatusResponse>(
      `${API_BASE_URL}/tasks/${taskId}/status`,
      { status },
    );
  }
}
