import { DatePipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { AdminApiService } from '../../core/services/admin-api.service';
import { ToastService } from '../../core/services/toast.service';
import { ConfirmationDialogComponent } from '../../shared/components/confirmation-dialog.component';
import { DataTableComponent } from '../../shared/components/data-table.component';
import { LoadingIndicatorComponent } from '../../shared/components/loading-indicator.component';
import { ModalComponent } from '../../shared/components/modal.component';
import {
  TrainingBatchItem,
  TrainingCourseItem,
  TrainingRegistrationItem,
} from '../../shared/models/domain.models';

interface CourseFormState {
  code: string;
  title: string;
  methodCode: string;
  level: string;
  authorizationBasis: string;
  summary: string;
  durationDays: number;
  theoryHours: number | null;
  practicalHours: number | null;
  feeInr: number | null;
  eligibilityText: string;
  examinationNote: string;
  isPublished: boolean;
}

interface BatchFormState {
  courseId: string;
  batchCode: string;
  locationName: string;
  mode: 'CLASSROOM' | 'PRACTICAL_LAB' | 'HYBRID';
  startDate: string;
  endDate: string;
  capacity: number;
  status: string;
  isPublished: boolean;
}

interface RegistrationFormState {
  courseId: string;
  batchId: string;
  candidateName: string;
  email: string;
  phone: string;
  companyOrOrganization: string;
  highestQualification: string;
  ndtExperienceYears: number;
  city: string;
  state: string;
  address: string;
  status: string;
  reviewNotes: string;
}

const createEmptyCourseForm = (): CourseFormState => ({
  code: '',
  title: '',
  methodCode: '',
  level: 'Level II',
  authorizationBasis: 'ASNT SNT-TC-1A / Written Practice Guidance',
  summary: '',
  durationDays: 10,
  theoryHours: null,
  practicalHours: null,
  feeInr: null,
  eligibilityText: '',
  examinationNote:
    'Registration initiates administrative review and does not automatically guarantee certification.',
  isPublished: true,
});

const createEmptyBatchForm = (defaultCourseId = ''): BatchFormState => ({
  courseId: defaultCourseId,
  batchCode: '',
  locationName: 'Pipili Training Center, Odisha',
  mode: 'HYBRID',
  startDate: '',
  endDate: '',
  capacity: 15,
  status: 'OPEN',
  isPublished: true,
});

const createEmptyRegistrationForm = (
  defaultCourseId = '',
  defaultBatchId = '',
): RegistrationFormState => ({
  courseId: defaultCourseId,
  batchId: defaultBatchId,
  candidateName: '',
  email: '',
  phone: '',
  companyOrOrganization: '',
  highestQualification: '',
  ndtExperienceYears: 0,
  city: '',
  state: '',
  address: '',
  status: 'SUBMITTED',
  reviewNotes: '',
});

@Component({
  selector: 'malla-admin-training-page',
  standalone: true,
  imports: [
    DatePipe,
    FormsModule,
    ConfirmationDialogComponent,
    DataTableComponent,
    ModalComponent,
    LoadingIndicatorComponent,
  ],
  templateUrl: './admin-training.page.html',
})
export class AdminTrainingPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly adminApi = inject(AdminApiService);
  private readonly toast = inject(ToastService);
  protected readonly authService = inject(AuthService);

  protected readonly tab = signal<'courses' | 'batches' | 'registrations'>('courses');
  protected readonly loading = signal(true);
  protected readonly courses = signal<TrainingCourseItem[]>([]);
  protected readonly batches = signal<TrainingBatchItem[]>([]);
  protected readonly registrations = signal<TrainingRegistrationItem[]>([]);

  // Course modal
  protected readonly courseModalOpen = signal(false);
  protected readonly editingCourseId = signal<string | null>(null);
  protected readonly courseSaving = signal(false);
  protected readonly courseSubmitted = signal(false);
  protected readonly courseFormError = signal('');
  protected readonly deletingCourse = signal<TrainingCourseItem | null>(null);
  protected courseForm: CourseFormState = createEmptyCourseForm();

  // Batch modal
  protected readonly batchModalOpen = signal(false);
  protected readonly editingBatchId = signal<string | null>(null);
  protected readonly batchSaving = signal(false);
  protected readonly batchSubmitted = signal(false);
  protected readonly batchFormError = signal('');
  protected readonly deletingBatch = signal<TrainingBatchItem | null>(null);
  protected batchForm: BatchFormState = createEmptyBatchForm();

  // Registration modal
  protected readonly regModalOpen = signal(false);
  protected readonly editingRegId = signal<string | null>(null);
  protected readonly regSaving = signal(false);
  protected readonly regSubmitted = signal(false);
  protected readonly regFormError = signal('');
  protected readonly deletingReg = signal<TrainingRegistrationItem | null>(null);
  protected regForm: RegistrationFormState = createEmptyRegistrationForm();

  protected readonly batchesForSelectedCourse = computed(() => {
    const cId = this.regForm.courseId;
    if (!cId) return this.batches();
    return this.batches().filter((b) => this.extractId(b.courseId) === cId);
  });

  ngOnInit(): void {
    this.route.data.subscribe((d) => {
      const activeTab =
        (d['tab'] as 'courses' | 'batches' | 'registrations' | undefined) ?? 'courses';
      this.tab.set(activeTab);
      this.loadData();
    });
  }

  protected title(): string {
    switch (this.tab()) {
      case 'courses':
        return 'Training Courses';
      case 'batches':
        return 'Training Batches';
      case 'registrations':
        return 'Candidate Training Registrations';
    }
  }

  protected extractId(ref: string | { _id: string } | undefined | null): string {
    if (!ref) return '';
    return typeof ref === 'string' ? ref : ref._id;
  }

  protected courseLabel(ref: string | { _id: string; code?: string; title?: string }): string {
    if (typeof ref !== 'string') return `${ref.code ?? ''} — ${ref.title ?? ''}`.trim();
    const match = this.courses().find((c) => c._id === ref);
    return match ? `${match.code} — ${match.title}` : ref;
  }

  protected batchLabel(ref: string | { _id: string; batchCode?: string }): string {
    if (typeof ref !== 'string') return ref.batchCode ?? ref._id;
    const match = this.batches().find((b) => b._id === ref);
    return match ? match.batchCode : ref;
  }

  protected loadData(): void {
    this.loading.set(true);
    forkJoin({
      courses: this.adminApi.getTrainingCourses().pipe(catchError(() => of(null))),
      batches: this.adminApi.getTrainingBatches().pipe(catchError(() => of(null))),
      registrations:
        this.tab() === 'registrations'
          ? this.adminApi.getTrainingRegistrations().pipe(catchError(() => of(null)))
          : of(null),
    }).subscribe(({ courses, batches, registrations }) => {
      if (courses?.data) this.courses.set(courses.data);
      if (batches?.data) this.batches.set(batches.data);
      if (registrations?.data) this.registrations.set(registrations.data);
      this.loading.set(false);
    });
  }

  // ---- Courses CRUD ----
  protected openAddCourseModal(): void {
    this.editingCourseId.set(null);
    this.courseForm = createEmptyCourseForm();
    this.courseSubmitted.set(false);
    this.courseFormError.set('');
    this.courseModalOpen.set(true);
  }

  protected openEditCourseModal(course: TrainingCourseItem): void {
    this.editingCourseId.set(course._id);
    this.courseForm = {
      code: course.code,
      title: course.title,
      methodCode: course.methodCode,
      level: course.level,
      authorizationBasis: course.authorizationBasis,
      summary: course.summary,
      durationDays: course.durationDays,
      theoryHours: course.theoryHours ?? null,
      practicalHours: course.practicalHours ?? null,
      feeInr: course.feeInr ?? null,
      eligibilityText: (course.eligibilityCriteria ?? []).join(', '),
      examinationNote: course.examinationNote ?? '',
      isPublished: course.isPublished ?? true,
    };
    this.courseSubmitted.set(false);
    this.courseFormError.set('');
    this.courseModalOpen.set(true);
  }

  protected closeCourseModal(): void {
    this.courseModalOpen.set(false);
    this.editingCourseId.set(null);
  }

  protected getCourseFieldErrors(): Record<string, string> {
    const errors: Record<string, string> = {};
    if (!this.courseForm.code.trim()) errors['code'] = 'Course code is required.';
    if (!this.courseForm.title.trim()) errors['title'] = 'Course title is required.';
    if (!this.courseForm.methodCode.trim()) errors['methodCode'] = 'Method code is required.';
    if (!this.courseForm.level.trim()) errors['level'] = 'Level is required.';
    if (!this.courseForm.authorizationBasis.trim())
      errors['authorizationBasis'] = 'Authorization basis is required.';
    if (!this.courseForm.summary.trim()) errors['summary'] = 'Course summary is required.';
    if (!this.courseForm.durationDays || Number(this.courseForm.durationDays) < 1) {
      errors['durationDays'] = 'Duration must be at least 1 day.';
    }
    return errors;
  }

  protected saveCourse(): void {
    this.courseSubmitted.set(true);
    this.courseFormError.set('');
    const errors = this.getCourseFieldErrors();
    if (Object.keys(errors).length > 0) {
      this.courseFormError.set(Object.values(errors)[0]);
      return;
    }

    const payload: Record<string, unknown> = {
      code: this.courseForm.code.trim().toUpperCase(),
      title: this.courseForm.title.trim(),
      methodCode: this.courseForm.methodCode.trim().toUpperCase(),
      level: this.courseForm.level.trim(),
      authorizationBasis: this.courseForm.authorizationBasis.trim(),
      summary: this.courseForm.summary.trim(),
      durationDays: Math.max(1, Math.trunc(Number(this.courseForm.durationDays))),
      eligibilityCriteria: this.courseForm.eligibilityText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      examinationNote: this.courseForm.examinationNote.trim() || undefined,
      isPublished: this.courseForm.isPublished,
    };
    if (this.courseForm.theoryHours !== null && `${this.courseForm.theoryHours}` !== '') {
      payload['theoryHours'] = Math.max(0, Math.trunc(Number(this.courseForm.theoryHours)));
    }
    if (this.courseForm.practicalHours !== null && `${this.courseForm.practicalHours}` !== '') {
      payload['practicalHours'] = Math.max(0, Math.trunc(Number(this.courseForm.practicalHours)));
    }
    if (this.courseForm.feeInr !== null && `${this.courseForm.feeInr}` !== '') {
      payload['feeInr'] = Math.max(0, Math.trunc(Number(this.courseForm.feeInr)));
    }

    const id = this.editingCourseId();
    this.courseSaving.set(true);
    const req$ = id
      ? this.adminApi.updateTrainingCourse(id, payload)
      : this.adminApi.createTrainingCourse(payload);

    req$.subscribe({
      next: () => {
        this.courseSaving.set(false);
        this.closeCourseModal();
        this.toast.success(id ? 'Course Updated' : 'Course Created', String(payload['code']));
        this.loadData();
      },
      error: (err: { error?: { message?: string } }) => {
        this.courseSaving.set(false);
        const msg = err.error?.message ?? 'Could not save training course.';
        this.courseFormError.set(msg);
        this.toast.error('Save Failed', msg);
      },
    });
  }

  protected executeDeleteCourse(): void {
    const course = this.deletingCourse();
    if (!course) return;
    this.adminApi.deleteTrainingCourse(course._id).subscribe({
      next: () => {
        this.deletingCourse.set(null);
        this.toast.success('Course Deleted', course.code);
        this.loadData();
      },
      error: (err: { error?: { message?: string } }) => {
        this.deletingCourse.set(null);
        this.toast.error('Delete Failed', err.error?.message ?? 'Could not delete course.');
      },
    });
  }

  // ---- Batches CRUD ----
  private toDateInputValue(iso: string): string {
    if (!iso) return '';
    return iso.slice(0, 10);
  }

  protected openAddBatchModal(): void {
    this.editingBatchId.set(null);
    this.batchForm = createEmptyBatchForm(this.courses()[0]?._id ?? '');
    this.batchSubmitted.set(false);
    this.batchFormError.set('');
    this.batchModalOpen.set(true);
  }

  protected openEditBatchModal(batch: TrainingBatchItem): void {
    this.editingBatchId.set(batch._id);
    this.batchForm = {
      courseId: this.extractId(batch.courseId),
      batchCode: batch.batchCode,
      locationName: batch.locationName,
      mode: (batch.mode as BatchFormState['mode']) || 'HYBRID',
      startDate: this.toDateInputValue(batch.startDate),
      endDate: this.toDateInputValue(batch.endDate),
      capacity: batch.capacity,
      status: batch.status,
      isPublished: batch.isPublished ?? true,
    };
    this.batchSubmitted.set(false);
    this.batchFormError.set('');
    this.batchModalOpen.set(true);
  }

  protected closeBatchModal(): void {
    this.batchModalOpen.set(false);
    this.editingBatchId.set(null);
  }

  protected getBatchFieldErrors(): Record<string, string> {
    const errors: Record<string, string> = {};
    if (!this.batchForm.courseId) errors['courseId'] = 'Select a training course.';
    if (!this.batchForm.batchCode.trim()) errors['batchCode'] = 'Batch code is required.';
    if (!this.batchForm.locationName.trim()) errors['locationName'] = 'Location is required.';
    if (!this.batchForm.startDate) errors['startDate'] = 'Start date is required.';
    if (!this.batchForm.endDate) errors['endDate'] = 'End date is required.';
    if (
      this.batchForm.startDate &&
      this.batchForm.endDate &&
      this.batchForm.endDate < this.batchForm.startDate
    ) {
      errors['endDate'] = 'End date must be on or after start date.';
    }
    if (!this.batchForm.capacity || Number(this.batchForm.capacity) < 1) {
      errors['capacity'] = 'Capacity must be at least 1.';
    }
    return errors;
  }

  protected saveBatch(): void {
    this.batchSubmitted.set(true);
    this.batchFormError.set('');
    const errors = this.getBatchFieldErrors();
    if (Object.keys(errors).length > 0) {
      this.batchFormError.set(Object.values(errors)[0]);
      return;
    }

    const payload: Record<string, unknown> = {
      courseId: this.batchForm.courseId,
      batchCode: this.batchForm.batchCode.trim().toUpperCase(),
      locationName: this.batchForm.locationName.trim(),
      mode: this.batchForm.mode,
      startDate: this.batchForm.startDate,
      endDate: this.batchForm.endDate,
      capacity: Math.max(1, Math.trunc(Number(this.batchForm.capacity))),
      status: this.batchForm.status,
      isPublished: this.batchForm.isPublished,
    };

    const id = this.editingBatchId();
    this.batchSaving.set(true);
    const req$ = id
      ? this.adminApi.updateTrainingBatch(id, payload)
      : this.adminApi.createTrainingBatch(payload);

    req$.subscribe({
      next: () => {
        this.batchSaving.set(false);
        this.closeBatchModal();
        this.toast.success(id ? 'Batch Updated' : 'Batch Created', String(payload['batchCode']));
        this.loadData();
      },
      error: (err: { error?: { message?: string } }) => {
        this.batchSaving.set(false);
        const msg = err.error?.message ?? 'Could not save training batch.';
        this.batchFormError.set(msg);
        this.toast.error('Save Failed', msg);
      },
    });
  }

  protected executeDeleteBatch(): void {
    const batch = this.deletingBatch();
    if (!batch) return;
    this.adminApi.deleteTrainingBatch(batch._id).subscribe({
      next: () => {
        this.deletingBatch.set(null);
        this.toast.success('Batch Deleted', batch.batchCode);
        this.loadData();
      },
      error: (err: { error?: { message?: string } }) => {
        this.deletingBatch.set(null);
        this.toast.error('Delete Failed', err.error?.message ?? 'Could not delete batch.');
      },
    });
  }

  // ---- Registrations CRUD ----
  protected onRegCourseChange(courseId: string): void {
    this.regForm.courseId = courseId;
    const matching = this.batches().filter((b) => this.extractId(b.courseId) === courseId);
    this.regForm.batchId = matching[0]?._id ?? '';
  }

  protected openAddRegistrationModal(): void {
    const defaultCourseId = this.courses()[0]?._id ?? '';
    const firstBatch =
      this.batches().find((b) => this.extractId(b.courseId) === defaultCourseId)?._id ?? '';
    this.editingRegId.set(null);
    this.regForm = createEmptyRegistrationForm(defaultCourseId, firstBatch);
    this.regSubmitted.set(false);
    this.regFormError.set('');
    this.regModalOpen.set(true);
  }

  protected openEditRegistrationModal(reg: TrainingRegistrationItem): void {
    this.editingRegId.set(reg._id);
    this.regForm = {
      courseId: this.extractId(reg.courseId),
      batchId: this.extractId(reg.batchId),
      candidateName: reg.candidateName,
      email: reg.email,
      phone: reg.phone,
      companyOrOrganization: reg.companyOrOrganization ?? '',
      highestQualification: reg.highestQualification,
      ndtExperienceYears: reg.ndtExperienceYears ?? 0,
      city: reg.city ?? '',
      state: reg.state ?? '',
      address: reg.address ?? '',
      status: reg.status,
      reviewNotes: reg.reviewNotes ?? '',
    };
    this.regSubmitted.set(false);
    this.regFormError.set('');
    this.regModalOpen.set(true);
  }

  protected closeRegModal(): void {
    this.regModalOpen.set(false);
    this.editingRegId.set(null);
  }

  protected getRegFieldErrors(): Record<string, string> {
    const errors: Record<string, string> = {};
    if (!this.regForm.courseId) errors['courseId'] = 'Course is required.';
    if (!this.regForm.batchId) errors['batchId'] = 'Batch is required.';
    if (!this.regForm.candidateName.trim()) errors['candidateName'] = 'Candidate name is required.';
    const email = this.regForm.email.trim();
    if (!email) {
      errors['email'] = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors['email'] = 'Enter a valid email address.';
    }
    if (!this.regForm.phone.trim()) {
      errors['phone'] = 'Phone number is required.';
    } else if (!/^[+\d\s()-]{7,25}$/.test(this.regForm.phone.trim())) {
      errors['phone'] = 'Enter a valid phone number.';
    }
    if (!this.regForm.highestQualification.trim()) {
      errors['highestQualification'] = 'Highest qualification is required.';
    }
    return errors;
  }

  protected saveRegistration(): void {
    this.regSubmitted.set(true);
    this.regFormError.set('');
    const errors = this.getRegFieldErrors();
    if (Object.keys(errors).length > 0) {
      this.regFormError.set(Object.values(errors)[0]);
      return;
    }

    const payload: Record<string, unknown> = {
      courseId: this.regForm.courseId,
      batchId: this.regForm.batchId,
      candidateName: this.regForm.candidateName.trim(),
      email: this.regForm.email.trim().toLowerCase(),
      phone: this.regForm.phone.trim(),
      companyOrOrganization: this.regForm.companyOrOrganization.trim() || undefined,
      highestQualification: this.regForm.highestQualification.trim(),
      ndtExperienceYears: Math.max(0, Math.trunc(Number(this.regForm.ndtExperienceYears) || 0)),
      city: this.regForm.city.trim() || undefined,
      state: this.regForm.state.trim() || undefined,
      address: this.regForm.address.trim() || undefined,
      status: this.regForm.status,
      reviewNotes: this.regForm.reviewNotes.trim() || undefined,
    };

    const id = this.editingRegId();
    this.regSaving.set(true);
    const req$ = id
      ? this.adminApi.updateTrainingRegistration(id, payload)
      : this.adminApi.createTrainingRegistration(payload);

    req$.subscribe({
      next: () => {
        this.regSaving.set(false);
        this.closeRegModal();
        this.toast.success(
          id ? 'Registration Updated' : 'Registration Created',
          String(payload['candidateName']),
        );
        this.loadData();
      },
      error: (err: { error?: { message?: string } }) => {
        this.regSaving.set(false);
        const msg = err.error?.message ?? 'Could not save registration.';
        this.regFormError.set(msg);
        this.toast.error('Save Failed', msg);
      },
    });
  }

  protected executeDeleteRegistration(): void {
    const reg = this.deletingReg();
    if (!reg) return;
    this.adminApi.deleteTrainingRegistration(reg._id).subscribe({
      next: () => {
        this.deletingReg.set(null);
        this.toast.success('Registration Deleted', reg.registrationNumber);
        this.loadData();
      },
      error: (err: { error?: { message?: string } }) => {
        this.deletingReg.set(null);
        this.toast.error('Delete Failed', err.error?.message ?? 'Could not delete registration.');
      },
    });
  }

  protected review(id: string, status: string): void {
    this.adminApi.reviewTrainingRegistration(id, { status }).subscribe({
      next: () => {
        this.toast.success('Registration Updated', `Status set to ${status}`);
        this.loadData();
      },
      error: (err: { error?: { message?: string } }) =>
        this.toast.error('Review Failed', err.error?.message ?? 'Could not update status.'),
    });
  }
}
