import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { AppHeaderComponent } from '../../shared/app-header/app-header.component';
import { Project } from './project.models';
import { ProjectService } from './project.service';

@Component({
  selector: 'app-projects-page',
  imports: [AppHeaderComponent, DatePipe, ReactiveFormsModule, RouterLink],
  templateUrl: './projects.page.html',
  styleUrl: './projects.page.scss',
})
export class ProjectsPage implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly fb = inject(FormBuilder);
  private readonly projectService = inject(ProjectService);

  protected readonly user = this.authService.user;
  protected readonly projects = signal<Project[]>([]);
  protected readonly isLoading = signal(true);
  protected readonly isCreating = signal(false);
  protected readonly error = signal('');
  protected readonly createError = signal('');
  protected readonly totalProjects = computed(() => this.projects().length);
  protected readonly myProjects = computed(() => {
    const userId = this.user()?.id;

    if (!userId) {
      return 0;
    }

    return this.projects().filter((project) => project.createdBy === userId).length;
  });
  protected readonly recentProject = computed(() => {
    return [...this.projects()].sort(
      (first, second) =>
        new Date(second.createdAt).getTime() - new Date(first.createdAt).getTime(),
    )[0];
  });

  protected readonly createForm = this.fb.nonNullable.group({
    name: ['', [Validators.required]],
    description: [''],
  });

  protected get canCreateProject() {
    const role = this.user()?.role;
    return role === 'admin' || role === 'manager';
  }

  protected get isDeveloper() {
    return this.user()?.role === 'developer';
  }

  ngOnInit() {
    this.loadProjects();
  }

  protected loadProjects() {
    this.isLoading.set(true);
    this.error.set('');

    this.projectService.listProjects().subscribe({
      next: (response) => {
        this.projects.set(response.projects);
        this.isLoading.set(false);
      },
      error: (error) => {
        this.error.set(error.error?.message || 'Unable to load projects.');
        this.isLoading.set(false);
      },
    });
  }

  protected createProject() {
    if (this.createForm.invalid) {
      this.createForm.markAllAsTouched();
      return;
    }

    this.isCreating.set(true);
    this.createError.set('');

    const { name, description } = this.createForm.getRawValue();

    this.projectService
      .createProject({
        name,
        description: description || undefined,
      })
      .subscribe({
        next: () => {
          this.createForm.reset();
          this.isCreating.set(false);
          this.loadProjects();
        },
        error: (error) => {
          this.createError.set(error.error?.message || 'Unable to create project.');
          this.isCreating.set(false);
        },
      });
  }
}
