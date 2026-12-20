import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { EnquiryFormComponent } from './enquiry-form.component';

describe('EnquiryFormComponent', () => {
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EnquiryFormComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should block submission when required fields are empty', () => {
    const fixture = TestBed.createComponent(EnquiryFormComponent);
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector('button[type="submit"]') as HTMLButtonElement;
    button.click();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain(
      'Please complete all required fields with valid information.',
    );
    httpMock.expectNone(`${environment.apiBaseUrl}/enquiries`);
  });

  it('should submit valid enquiry with Idempotency-Key header and show reference number', () => {
    const fixture = TestBed.createComponent(EnquiryFormComponent);
    fixture.detectChanges();

    const comp = fixture.componentInstance as unknown as {
      form: { patchValue: (v: Record<string, unknown>) => void };
      submittedEnquiryNumber: () => string | null;
    };

    comp.form.patchValue({
      customerName: 'Vikram Singh',
      email: 'vikram@example.com',
      phone: '+919876543210',
      requestedService: 'Ultrasonic Testing (UT)',
      projectDescription: 'UT weld inspection for pressure vessel fabrication.',
    });

    const button = fixture.nativeElement.querySelector('button[type="submit"]') as HTMLButtonElement;
    button.click();

    const req = httpMock.expectOne(`${environment.apiBaseUrl}/enquiries`);
    expect(req.request.method).toBe('POST');
    expect(req.request.headers.has('Idempotency-Key')).toBeTrue();

    req.flush({
      success: true,
      message: 'Enquiry submitted successfully',
      data: { enquiryNumber: 'MNDT-ENQ-2026-0001', status: 'NEW', deduplicated: false },
      meta: null,
    });

    fixture.detectChanges();
    expect(comp.submittedEnquiryNumber()).toBe('MNDT-ENQ-2026-0001');
    expect(fixture.nativeElement.textContent).toContain('MNDT-ENQ-2026-0001');
  });
});
