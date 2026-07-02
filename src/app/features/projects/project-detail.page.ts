import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { AppHeaderComponent } from '../../shared/app-header/app-header.component';
import {
  Project,
  ProjectMember,
  Task,
  TaskStatus,
  UserSummary,
} from './project.models';
import { ProjectService } from './project.service';

@Component({
  selector: 'app-project-detail-page',
  imports: [AppHeaderComponent, ReactiveFormsModule, RouterLink],
  templateUrl: './project-detail.page.html',
  styleUrl: './project-detail.page.scss',
})
export class ProjectDetailPage implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly projectService = inject(ProjectService);

  protected readonly user = this.authService.user;
  protected readonly project = signal<Project | null>(null);
  protected readonly tasks = signal<Task[]>([]);
  protected readonly members = signal<ProjectMember[]>([]);
  protected readonly users = signal<UserSummary[]>([]);
  protected readonly isLoading = signal(true);
  protected readonly isSavingProject = signal(false);
  protected readonly isDeletingProject = signal(false);
  protected readonly isCreatingTask = signal(false);
  protected readonly isAddingMember = signal(false);
  protected readonly updatingMemberId = signal<string | null>(null);
  protected readonly removingMemberId = signal<string | null>(null);
  protected readonly updatingTaskId = signal<string | null>(null);
  protected readonly error = signal('');
  protected readonly projectEditError = signal('');
  protected readonly createTaskError = signal('');
  protected readonly addMemberError = signal('');
  protected readonly memberActionError = signal('');
  protected readonly statusError = signal('');
  protected readonly taskSearch = signal('');
  protected readonly taskPriorityFilter = signal<'all' | 'low' | 'medium' | 'high'>('all');
  protected readonly taskAssigneeFilter = signal('all');

  protected readonly projectForm = this.fb.nonNullable.group({
    name: ['', [Validators.required]],
    description: [''],
  });

  protected readonly taskForm = this.fb.nonNullable.group({
    title: ['', [Validators.required]],
    description: [''],
    priority: ['medium' as 'low' | 'medium' | 'high'],
    assigneeId: [''],
  });

  protected readonly memberForm = this.fb.nonNullable.group({
    userId: ['', [Validators.required]],
    role: ['developer' as 'manager' | 'developer'],
  });

  protected readonly filteredTasks = computed(() => {
    const search = this.taskSearch().trim().toLowerCase();
    const priority = this.taskPriorityFilter();
    const assignee = this.taskAssigneeFilter();

    return this.tasks().filter((task) => {
      const matchesSearch =
        !search ||
        task.title.toLowerCase().includes(search) ||
        (task.description || '').toLowerCase().includes(search);
      const matchesPriority = priority === 'all' || task.priority === priority;
      const matchesAssignee =
        assignee === 'all' ||
        (assignee === 'unassigned' && !task.assigneeId) ||
        task.assigneeId === assignee;

      return matchesSearch && matchesPriority && matchesAssignee;
    });
  });
  protected readonly todoTasks = computed(() => this.tasksByStatus('todo'));
  protected readonly inProgressTasks = computed(() => this.tasksByStatus('in_progress'));
  protected readonly doneTasks = computed(() => this.tasksByStatus('done'));
  protected readonly openTaskCount = computed(
    () => this.tasks().filter((task) => task.status !== 'done').length,
  );

  protected get canManageProject() {
    const role = this.user()?.role;
    return role === 'admin' || role === 'manager';
  }

  protected get canCreateTask() {
    return this.canManageProject;
  }

  ngOnInit() {
    this.loadProject();
  }

  protected loadProject() {
    const projectId = this.route.snapshot.paramMap.get('projectId');

    if (!projectId) {
      this.error.set('Project id is missing.');
      this.isLoading.set(false);
      return;
    }

    this.isLoading.set(true);
    this.error.set('');

    forkJoin({
      projectResponse: this.projectService.getProject(projectId),
      tasksResponse: this.projectService.listProjectTasks(projectId),
      membersResponse: this.projectService.listProjectMembers(projectId),
      usersResponse: this.canManageProject
        ? this.projectService.listUsers()
        : of({ users: [] }),
    }).subscribe({
      next: ({ projectResponse, tasksResponse, membersResponse, usersResponse }) => {
        this.project.set(projectResponse.project);
        this.projectForm.reset({
          name: projectResponse.project.name,
          description: projectResponse.project.description || '',
        });
        this.tasks.set(tasksResponse.tasks);
        this.members.set(membersResponse.members);
        this.users.set(usersResponse.users);
        this.isLoading.set(false);
      },
      error: (error) => {
        this.error.set(error.error?.message || 'Unable to load project.');
        this.isLoading.set(false);
      },
    });
  }

  protected saveProject() {
    const projectId = this.project()?.id;

    if (!projectId) {
      return;
    }

    if (this.projectForm.invalid) {
      this.projectForm.markAllAsTouched();
      return;
    }

    this.isSavingProject.set(true);
    this.projectEditError.set('');

    const { name, description } = this.projectForm.getRawValue();

    this.projectService
      .updateProject(projectId, {
        name,
        description: description || undefined,
      })
      .subscribe({
        next: (response) => {
          this.project.set(response.project);
          this.projectForm.reset({
            name: response.project.name,
            description: response.project.description || '',
          });
          this.isSavingProject.set(false);
        },
        error: (error) => {
          this.projectEditError.set(error.error?.message || 'Unable to update project.');
          this.isSavingProject.set(false);
        },
      });
  }

  protected deleteProject() {
    const projectId = this.project()?.id;

    if (!projectId) {
      return;
    }

    const confirmed = confirm('Delete this project? This cannot be undone.');

    if (!confirmed) {
      return;
    }

    this.isDeletingProject.set(true);
    this.projectEditError.set('');

    this.projectService.deleteProject(projectId).subscribe({
      next: () => {
        this.router.navigateByUrl('/projects');
      },
      error: (error) => {
        this.projectEditError.set(error.error?.message || 'Unable to delete project.');
        this.isDeletingProject.set(false);
      },
    });
  }

  protected createTask() {
    const projectId = this.project()?.id;

    if (!projectId) {
      return;
    }

    if (this.taskForm.invalid) {
      this.taskForm.markAllAsTouched();
      return;
    }

    this.isCreatingTask.set(true);
    this.createTaskError.set('');

    const { title, description, priority, assigneeId } = this.taskForm.getRawValue();

    this.projectService
      .createTask(projectId, {
        title,
        description: description || undefined,
        priority,
        assigneeId: assigneeId || undefined,
      })
      .subscribe({
        next: () => {
          this.taskForm.reset({
            title: '',
            description: '',
            priority: 'medium',
            assigneeId: '',
          });
          this.isCreatingTask.set(false);
          this.loadProject();
        },
        error: (error) => {
          this.createTaskError.set(error.error?.message || 'Unable to create task.');
          this.isCreatingTask.set(false);
        },
      });
  }

  protected addMember() {
    const projectId = this.project()?.id;

    if (!projectId) {
      return;
    }

    if (this.memberForm.invalid) {
      this.memberForm.markAllAsTouched();
      return;
    }

    this.isAddingMember.set(true);
    this.addMemberError.set('');

    const { userId, role } = this.memberForm.getRawValue();

    this.projectService.addProjectMember(projectId, { userId, role }).subscribe({
      next: () => {
        this.memberForm.reset({
          userId: '',
          role: 'developer',
        });
        this.isAddingMember.set(false);
        this.loadProject();
      },
      error: (error) => {
        this.addMemberError.set(error.error?.message || 'Unable to add member.');
        this.isAddingMember.set(false);
      },
    });
  }

  protected updateMemberRole(member: ProjectMember, role: 'manager' | 'developer') {
    const projectId = this.project()?.id;

    if (!projectId || member.role === role) {
      return;
    }

    this.updatingMemberId.set(member.id);
    this.memberActionError.set('');

    this.projectService.updateProjectMember(projectId, member.id, { role }).subscribe({
      next: () => {
        this.updatingMemberId.set(null);
        this.loadProject();
      },
      error: (error) => {
        this.memberActionError.set(error.error?.message || 'Unable to update member.');
        this.updatingMemberId.set(null);
      },
    });
  }

  protected removeMember(member: ProjectMember) {
    const projectId = this.project()?.id;

    if (!projectId) {
      return;
    }

    const confirmed = confirm(`Remove ${member.userName} from this project?`);

    if (!confirmed) {
      return;
    }

    this.removingMemberId.set(member.id);
    this.memberActionError.set('');

    this.projectService.deleteProjectMember(projectId, member.id).subscribe({
      next: () => {
        this.removingMemberId.set(null);
        this.loadProject();
      },
      error: (error) => {
        this.memberActionError.set(error.error?.message || 'Unable to remove member.');
        this.removingMemberId.set(null);
      },
    });
  }

  protected updateTaskSearch(event: Event) {
    this.taskSearch.set((event.target as HTMLInputElement).value);
  }

  protected updatePriorityFilter(event: Event) {
    this.taskPriorityFilter.set(
      (event.target as HTMLSelectElement).value as 'all' | 'low' | 'medium' | 'high',
    );
  }

  protected updateAssigneeFilter(event: Event) {
    this.taskAssigneeFilter.set((event.target as HTMLSelectElement).value);
  }

  protected moveTask(task: Task, status: TaskStatus) {
    this.updatingTaskId.set(task.id);
    this.statusError.set('');

    this.projectService.updateTaskStatus(task.id, status).subscribe({
      next: () => {
        this.updatingTaskId.set(null);
        this.loadProject();
      },
      error: (error) => {
        this.statusError.set(error.error?.message || 'Unable to update task status.');
        this.updatingTaskId.set(null);
      },
    });
  }

  protected assigneeName(task: Task) {
    if (!task.assigneeId) {
      return 'Unassigned';
    }

    const member = this.members().find(
      (projectMember) => projectMember.userId === task.assigneeId,
    );

    return member?.userName || 'Unknown assignee';
  }

  private tasksByStatus(status: TaskStatus) {
    return this.filteredTasks().filter((task) => task.status === status);
  }
}
