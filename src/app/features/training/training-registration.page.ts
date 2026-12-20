import { DatePipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import { PublicApiService } from '../../core/services/public-api.service';
import { SeoService } from '../../core/services/seo.service';
import { ToastService } from '../../core/services/toast.service';
import { HeroComponent } from '../../shared/components/hero.component';
import { TrainingBatchItem, TrainingCourseItem } from '../../shared/models/domain.models';

@Component({
  selector: 'malla-training-registration-page',
  standalone: true,
  imports: [ReactiveFormsModule, DatePipe, HeroComponent],
  templateUrl: './training-registration.page.html',
})
export class TrainingRegistrationPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly publicApi = inject(PublicApiService);
  private readonly seo = inject(SeoService);
  private readonly toast = inject(ToastService);

  protected readonly courses = signal<TrainingCourseItem[]>([]);
  protected readonly batches = signal<TrainingBatchItem[]>([]);
  protected readonly selectedCourseId = signal('');
  protected readonly uploadedDocs = signal<
    Array<{ mediaAssetId: string; documentType: string; originalFileName: string }>
  >([]);
  protected readonly submitting = signal(false);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly registrationNumber = signal<string | null>(null);

  protected readonly filteredBatches = computed(() => {
    const cid = this.selectedCourseId();
    if (!cid) return this.batches();
    return this.batches().filter((b) => {
      const batchCourseId = typeof b.courseId === 'string' ? b.courseId : b.courseId?._id;
      return batchCourseId === cid;
    });
  });

  protected readonly form = this.fb.nonNullable.group({
    courseId: ['', Validators.required],
    batchId: ['', Validators.required],
    candidateName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', Validators.required],
    highestQualification: ['', Validators.required],
    companyOrOrganization: [''],
    ndtExperienceYears: [0],
    disclaimerAccepted: [false, Validators.requiredTrue],
  });

  ngOnInit(): void {
    this.seo.update({
      title: 'Training Registration | Malla NDT Pvt. Ltd.',
      description: 'Register for Malla NDT Level II training courses and upcoming batches.',
    });

    forkJoin({
      courses: this.publicApi.getTrainingCourses().pipe(catchError(() => of(null))),
      batches: this.publicApi.getTrainingBatches().pipe(catchError(() => of(null))),
    }).subscribe(({ courses, batches }) => {
      this.courses.set(courses?.data ?? []);
      this.batches.set(batches?.data ?? []);

      const qp = this.route.snapshot.queryParamMap;
      const cid = qp.get('courseId');
      const bid = qp.get('batchId');
      if (cid) {
        this.selectedCourseId.set(cid);
        this.form.patchValue({ courseId: cid });
      }
      if (bid) {
        this.form.patchValue({ batchId: bid });
      }
    });
  }

  protected onCourseChange(): void {
    this.selectedCourseId.set(this.form.controls.courseId.value);
    this.form.patchValue({ batchId: '' });
  }

  protected onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    this.publicApi
      .presignTrainingDocument({
        originalName: file.name,
        mimeType: file.type || 'application/pdf',
        sizeBytes: file.size,
      })
      .subscribe({
        next: (res) => {
          this.uploadedDocs.update((docs) => [
            ...docs,
            {
              mediaAssetId: res.data.asset._id,
              documentType: 'QUALIFICATION_CERTIFICATE',
              originalFileName: file.name,
            },
          ]);
          this.toast.success('Document Attached', file.name);
        },
        error: () => {
          this.toast.error('Upload Validation Failed', 'Ensure file is under 10MB and PDF/image.');
        },
      });
  }

  protected onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.errorMessage.set(
        'Please complete all required fields and accept the training registration terms.',
      );
      return;
    }

    this.submitting.set(true);
    this.errorMessage.set(null);
    const v = this.form.getRawValue();

    this.publicApi
      .submitTrainingRegistration({
        courseId: v.courseId,
        batchId: v.batchId,
        candidateName: v.candidateName,
        email: v.email,
        phone: v.phone,
        highestQualification: v.highestQualification,
        companyOrOrganization: v.companyOrOrganization || undefined,
        ndtExperienceYears: Number(v.ndtExperienceYears) || 0,
        disclaimerAccepted: v.disclaimerAccepted,
        documents: this.uploadedDocs(),
      })
      .subscribe({
        next: (res) => {
          this.submitting.set(false);
          this.registrationNumber.set(res.data.registrationNumber);
          this.toast.success('Registration Submitted', res.data.registrationNumber);
        },
        error: (err: { error?: { message?: string } }) => {
          this.submitting.set(false);
          this.errorMessage.set(err.error?.message ?? 'Unable to submit training registration.');
        },
      });
  }
}
