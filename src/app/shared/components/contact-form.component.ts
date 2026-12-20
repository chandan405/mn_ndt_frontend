import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { PublicApiService } from '../../core/services/public-api.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'malla-contact-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './contact-form.component.html',
})
export class ContactFormComponent {
  private readonly fb = inject(FormBuilder);
  private readonly publicApi = inject(PublicApiService);
  private readonly toast = inject(ToastService);

  protected readonly submitting = signal(false);
  protected readonly submitted = signal(false);
  protected readonly errorMessage = signal<string | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: [''],
    company: [''],
    subject: ['', Validators.required],
    message: ['', [Validators.required, Validators.minLength(10)]],
  });

  protected onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.errorMessage.set('Please complete all required fields.');
      return;
    }

    this.submitting.set(true);
    this.errorMessage.set(null);
    const val = this.form.getRawValue();

    this.publicApi
      .submitContact({
        name: val.name,
        email: val.email,
        phone: val.phone || undefined,
        company: val.company || undefined,
        subject: val.subject,
        message: val.message,
      })
      .subscribe({
        next: () => {
          this.submitting.set(false);
          this.submitted.set(true);
          this.form.reset();
          this.toast.success('Message Sent', 'We will respond shortly.');
        },
        error: () => {
          this.submitting.set(false);
          this.errorMessage.set('Unable to send message right now. Please try again.');
        },
      });
  }
}
