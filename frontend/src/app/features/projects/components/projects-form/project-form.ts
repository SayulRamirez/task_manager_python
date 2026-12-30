import { Component, inject, OnInit, signal } from '@angular/core';
import { AbstractControl, NonNullableFormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { ProjectService } from '../../../../services/project.service';
import { ToastService } from '../../../../services/toas.service';
import { getTodayIsoLocal, Project, UpdateProjectRequest } from '../../project.model';
import { AppInput } from '../../../../shared/forms/input/input';
import { AppTextArea } from '../../../../shared/forms/text-area/text-area';
import { AppLabel } from '../../../../shared/forms/label/label';

@Component({
  imports: [ReactiveFormsModule, RouterLink, AppInput, AppTextArea, AppLabel],
  selector: 'app-project-form',
  templateUrl: './project-form.html',
})
export class ProjectForm implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly projectService = inject(ProjectService);
  private readonly toast = inject(ToastService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  protected readonly today = getTodayIsoLocal();
  protected readonly isEditMode = signal(false);
  protected readonly loading = signal(false);
  protected readonly saving = signal(false);
  private readonly originalProject = signal<Project | null>(null);

  protected readonly form = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(60)]],
    description: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(300)]],
    estimatedCompletion: [this.today, [Validators.required, (c) => this.futureDateValidator(c)]],
  });

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      const id = Number(idParam);
      if (id > 0) {
        this.isEditMode.set(true);
        this.loadProject(id);
      }
    }
  }

  private futureDateValidator(control: AbstractControl): ValidationErrors | null {
    const value = control.value as string;
    if (!value) return null;

    const original = this.originalProject();
    if (this.isEditMode() && original && value === original.estimatedCompletion) {
      return null;
    }

    return value < this.today ? { pastDate: true } : null;
  }

  private loadProject(id: number): void {
    this.loading.set(true);

    this.projectService
      .getById(id)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (project) => {
          this.originalProject.set(project);
          this.form.patchValue({
            title: project.title,
            description: project.description,
            estimatedCompletion: project.estimatedCompletion,
          });
          this.form.controls.estimatedCompletion.updateValueAndValidity();
        },
        error: () => this.router.navigate(['/projects']),
      });
  }

  protected onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    const title = raw.title.trim();
    const description = raw.description.trim();
    const estimatedCompletion = raw.estimatedCompletion;

    if (!this.isEditMode()) {
      this.saving.set(true);
      this.projectService
        .create({ title, description, estimatedCompletion })
        .pipe(finalize(() => this.saving.set(false)))
        .subscribe({
          next: (created) => {
            this.toast.success('Proyecto creado correctamente');
            this.router.navigate(['/projects', created.id]);
          },
          error: () => {},
        });
      return;
    }

    const original = this.originalProject();
    if (!original) return;

    const payload: UpdateProjectRequest = {};
    if (title !== original.title) payload.title = title;
    if (description !== original.description) payload.description = description;
    if (estimatedCompletion !== original.estimatedCompletion) payload.estimatedCompletion = estimatedCompletion;

    if (Object.keys(payload).length === 0) {
      this.router.navigate(['/projects', original.id]);
      return;
    }

    this.saving.set(true);
    this.projectService
      .update(original.id, payload)
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: (updated) => {
          this.toast.success('Cambios guardados correctamente');
          this.router.navigate(['/projects', updated.id]);
        },
        error: () => {},
      });
  }

  protected get backLink(): string[] {
    const original = this.originalProject();
    return this.isEditMode() && original ? ['/projects', String(original.id)] : ['/projects'];
  }
}