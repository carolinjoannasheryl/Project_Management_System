import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { forkJoin, of, switchMap } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { AppHeaderComponent } from '../../shared/app-header/app-header.component';
import { ProjectMember, Task, TaskComment, UserSummary } from './task.models';
import { TaskService } from './task.service';

@Component({
  selector: 'app-task-detail-page',
  imports: [AppHeaderComponent, DatePipe, ReactiveFormsModule, RouterLink],
  templateUrl: './task-detail.page.html',
  styleUrl: './task-detail.page.scss',
})
export class TaskDetailPage implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly taskService = inject(TaskService);

  protected readonly user = this.authService.user;
  protected readonly task = signal<Task | null>(null);
  protected readonly assignee = signal<UserSummary | null>(null);
  protected readonly members = signal<ProjectMember[]>([]);
  protected readonly comments = signal<TaskComment[]>([]);
  protected readonly isLoading = signal(true);
  protected readonly isCommenting = signal(false);
  protected readonly isSaving = signal(false);
  protected readonly isDeleting = signal(false);
  protected readonly error = signal('');
  protected readonly commentError = signal('');
  protected readonly editError = signal('');

  protected readonly commentForm = this.fb.nonNullable.group({
    body: ['', [Validators.required]],
  });

  protected readonly editForm = this.fb.nonNullable.group({
    title: ['', [Validators.required]],
    description: [''],
    priority: ['medium' as 'low' | 'medium' | 'high'],
    assigneeId: [''],
  });

  protected get canManageTask() {
    const role = this.user()?.role;
    return role === 'admin' || role === 'manager';
  }

  ngOnInit() {
    this.loadTask();
  }

  protected loadTask() {
    const taskId = this.route.snapshot.paramMap.get('taskId');

    if (!taskId) {
      this.error.set('Task id is missing.');
      this.isLoading.set(false);
      return;
    }

    this.isLoading.set(true);
    this.error.set('');

    this.taskService
      .getTask(taskId)
      .pipe(
        switchMap((taskResponse) =>
          forkJoin({
            taskResponse: of(taskResponse),
            commentsResponse: this.taskService.listComments(taskId),
            membersResponse: this.taskService.listProjectMembers(taskResponse.task.projectId),
            assigneeResponse: taskResponse.task.assigneeId
              ? this.taskService.getUser(taskResponse.task.assigneeId)
              : of(null),
          }),
        ),
      )
      .subscribe({
        next: ({ taskResponse, commentsResponse, membersResponse, assigneeResponse }) => {
          this.task.set(taskResponse.task);
          this.assignee.set(assigneeResponse?.user || null);
          this.members.set(membersResponse.members);
          this.comments.set(commentsResponse.comments);
          this.editForm.reset({
            title: taskResponse.task.title,
            description: taskResponse.task.description || '',
            priority: taskResponse.task.priority,
            assigneeId: taskResponse.task.assigneeId || '',
          });
          this.isLoading.set(false);
        },
        error: (error) => {
          this.error.set(error.error?.message || 'Unable to load task.');
          this.isLoading.set(false);
        },
      });
  }

  protected saveTask() {
    const task = this.task();

    if (!task) {
      return;
    }

    if (this.editForm.invalid) {
      this.editForm.markAllAsTouched();
      return;
    }

    this.isSaving.set(true);
    this.editError.set('');

    const { title, description, priority, assigneeId } = this.editForm.getRawValue();

    this.taskService
      .updateTask(task.id, {
        title,
        description: description || '',
        priority,
        assigneeId: assigneeId || '',
      })
      .subscribe({
        next: () => {
          this.isSaving.set(false);
          this.loadTask();
        },
        error: (error) => {
          this.editError.set(error.error?.message || 'Unable to update task.');
          this.isSaving.set(false);
        },
      });
  }

  protected deleteTask() {
    const task = this.task();

    if (!task) {
      return;
    }

    this.isDeleting.set(true);
    this.editError.set('');

    this.taskService.deleteTask(task.id).subscribe({
      next: () => this.router.navigate(['/projects', task.projectId]),
      error: (error) => {
        this.editError.set(error.error?.message || 'Unable to delete task.');
        this.isDeleting.set(false);
      },
    });
  }

  protected createComment() {
    const taskId = this.task()?.id;

    if (!taskId) {
      return;
    }

    if (this.commentForm.invalid) {
      this.commentForm.markAllAsTouched();
      return;
    }

    this.isCommenting.set(true);
    this.commentError.set('');

    const { body } = this.commentForm.getRawValue();

    this.taskService.createComment(taskId, body).subscribe({
      next: () => {
        this.commentForm.reset({ body: '' });
        this.isCommenting.set(false);
        this.loadTask();
      },
      error: (error) => {
        this.commentError.set(error.error?.message || 'Unable to add comment.');
        this.isCommenting.set(false);
      },
    });
  }

  protected initials(name?: string | null) {
    if (!name) {
      return 'U';
    }

    return name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('');
  }
}
