import { Component, inject, input, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { PublicApiService } from '../../core/services/public-api.service';
import { ToastService } from '../../core/services/toast.service';

const SERVICE_OPTIONS = [
  'Ultrasonic Testing (UT)',
  'Magnetic Particle Testing (MT)',
  'Liquid Penetrant Testing (PT)',
  'Radiographic Testing (RT)',
  'Eddy Current Testing (ECT)',
  'Phased Array Ultrasonic Testing (PAUT)',
  'Time of Flight Diffraction (TOFD)',
  'Civil NDT & Structural Health Assessment',
  'Condition Monitoring',
  'ASNT Level III Consultancy',
  'Third Party Inspection (TPI)',
  'NDT Training',
];

@Component({
  selector: 'malla-enquiry-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './enquiry-form.component.html',
})
export class EnquiryFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly publicApi = inject(PublicApiService);
  private readonly toast = inject(ToastService);

  readonly defaultService = input<string>('');
  readonly source = input<'WEBSITE' | 'QUOTE_FORM' | 'SERVICE_PAGE' | 'TRAINING_PAGE'>(
    'QUOTE_FORM',
  );
  readonly submitLabel = input<string>('Submit Enquiry');

  protected readonly serviceOptions = SERVICE_OPTIONS;
  protected readonly submitting = signal(false);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly submittedEnquiryNumber = signal<string | null>(null);
  private idempotencyKey = this.createIdempotencyKey();

  protected readonly form = this.fb.nonNullable.group({
    customerName: ['', [Validators.required, Validators.minLength(2)]],
    companyName: [''],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, Validators.minLength(7)]],
    requestedService: ['', [Validators.required]],
    projectLocation: [''],
    industry: [''],
    expectedDate: [''],
    projectDescription: ['', [Validators.required, Validators.minLength(10)]],
  });

  ngOnInit(): void {
    const preset = this.defaultService();
    if (preset) {
      this.form.patchValue({ requestedService: preset });
    }
  }

  protected onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.errorMessage.set('Please complete all required fields with valid information.');
      return;
    }

    this.submitting.set(true);
    this.errorMessage.set(null);
    const val = this.form.getRawValue();

    this.publicApi
      .submitEnquiry({
        customerName: val.customerName,
        email: val.email,
        phone: val.phone,
        companyName: val.companyName || undefined,
        industry: val.industry || undefined,
        requestedServices: [val.requestedService],
        projectLocation: val.projectLocation || undefined,
        projectDescription: val.projectDescription,
        expectedDate: val.expectedDate || undefined,
        source: this.source(),
        idempotencyKey: this.idempotencyKey,
      })
      .subscribe({
        next: (res) => {
          this.submitting.set(false);
          this.submittedEnquiryNumber.set(res.data.enquiryNumber);
          this.toast.success('Enquiry Submitted', `Reference: ${res.data.enquiryNumber}`);
        },
        error: (err: { error?: { message?: string } }) => {
          this.submitting.set(false);
          this.errorMessage.set(
            err.error?.message ?? 'Unable to submit enquiry. Please verify your details.',
          );
        },
      });
  }

  protected resetForm(): void {
    this.form.reset({ requestedService: this.defaultService() || '' });
    this.submittedEnquiryNumber.set(null);
    this.idempotencyKey = this.createIdempotencyKey();
  }

  private createIdempotencyKey(): string {
    return `enq-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  }
}
