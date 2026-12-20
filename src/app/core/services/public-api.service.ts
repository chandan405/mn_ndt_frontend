import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiSuccessResponse } from '../../shared/models/api-response.model';
import {
  ClientItem,
  CompanyProfile,
  GalleryCategory,
  GalleryItem,
  IndustryItem,
  NdtCategory,
  NdtServiceItem,
  ProjectItem,
  ServiceItem,
  TeamMemberItem,
  TestimonialItem,
  TrainingBatchItem,
  TrainingCourseItem,
} from '../../shared/models/domain.models';

export interface SubmitEnquiryPayload {
  customerName: string;
  email: string;
  phone: string;
  companyName?: string;
  industry?: string;
  requestedServices: string[];
  projectLocation?: string;
  projectDescription: string;
  expectedDate?: string;
  source?: 'WEBSITE' | 'QUOTE_FORM' | 'SERVICE_PAGE' | 'TRAINING_PAGE';
  idempotencyKey?: string;
}

export interface SubmitContactPayload {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  subject: string;
  message: string;
}

export interface SubmitTrainingRegistrationPayload {
  courseId: string;
  batchId: string;
  candidateName: string;
  email: string;
  phone: string;
  dateOfBirth?: string;
  companyOrOrganization?: string;
  highestQualification: string;
  ndtExperienceYears?: number;
  address?: string;
  city?: string;
  state?: string;
  disclaimerAccepted: boolean;
  documents?: Array<{
    mediaAssetId: string;
    documentType: string;
    originalFileName: string;
  }>;
}

@Injectable({ providedIn: 'root' })
export class PublicApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiBaseUrl;

  getCompanyProfile(): Observable<ApiSuccessResponse<CompanyProfile>> {
    return this.http.get<ApiSuccessResponse<CompanyProfile>>(`${this.baseUrl}/company/profile`);
  }

  getVisionMission(): Observable<ApiSuccessResponse<CompanyProfile>> {
    return this.http.get<ApiSuccessResponse<CompanyProfile>>(
      `${this.baseUrl}/company/vision-mission`,
    );
  }

  getNdtServices(category?: NdtCategory, search?: string): Observable<ApiSuccessResponse<NdtServiceItem[]>> {
    let params = new HttpParams().set('limit', 50);
    if (category) params = params.set('category', category);
    if (search) params = params.set('search', search);
    return this.http.get<ApiSuccessResponse<NdtServiceItem[]>>(`${this.baseUrl}/ndt-services`, {
      params,
    });
  }

  getNdtServiceBySlug(slug: string): Observable<ApiSuccessResponse<NdtServiceItem>> {
    return this.http.get<ApiSuccessResponse<NdtServiceItem>>(
      `${this.baseUrl}/ndt-services/${slug}`,
    );
  }

  getServices(category?: string): Observable<ApiSuccessResponse<ServiceItem[]>> {
    let params = new HttpParams().set('limit', 50);
    if (category) params = params.set('category', category);
    return this.http.get<ApiSuccessResponse<ServiceItem[]>>(`${this.baseUrl}/services`, { params });
  }

  getIndustries(): Observable<ApiSuccessResponse<IndustryItem[]>> {
    return this.http.get<ApiSuccessResponse<IndustryItem[]>>(`${this.baseUrl}/industries`, {
      params: new HttpParams().set('limit', 50),
    });
  }

  getIndustryBySlug(slug: string): Observable<ApiSuccessResponse<IndustryItem>> {
    return this.http.get<ApiSuccessResponse<IndustryItem>>(`${this.baseUrl}/industries/${slug}`);
  }

  getProjects(featured?: boolean): Observable<ApiSuccessResponse<ProjectItem[]>> {
    let params = new HttpParams().set('limit', 50);
    if (featured) params = params.set('featured', 'true');
    return this.http.get<ApiSuccessResponse<ProjectItem[]>>(`${this.baseUrl}/projects`, { params });
  }

  getProjectBySlug(slug: string): Observable<ApiSuccessResponse<ProjectItem>> {
    return this.http.get<ApiSuccessResponse<ProjectItem>>(`${this.baseUrl}/projects/${slug}`);
  }

  getTeam(): Observable<ApiSuccessResponse<TeamMemberItem[]>> {
    return this.http.get<ApiSuccessResponse<TeamMemberItem[]>>(`${this.baseUrl}/team`);
  }

  getClients(): Observable<ApiSuccessResponse<ClientItem[]>> {
    return this.http.get<ApiSuccessResponse<ClientItem[]>>(`${this.baseUrl}/clients`);
  }

  getTestimonials(): Observable<ApiSuccessResponse<TestimonialItem[]>> {
    return this.http.get<ApiSuccessResponse<TestimonialItem[]>>(`${this.baseUrl}/testimonials`);
  }

  getGallery(
    category?: GalleryCategory,
    search?: string,
  ): Observable<ApiSuccessResponse<GalleryItem[]>> {
    let params = new HttpParams().set('limit', 60);
    if (category) params = params.set('category', category);
    if (search) params = params.set('search', search);
    return this.http.get<ApiSuccessResponse<GalleryItem[]>>(`${this.baseUrl}/gallery`, { params });
  }

  getTrainingCourses(): Observable<ApiSuccessResponse<TrainingCourseItem[]>> {
    return this.http.get<ApiSuccessResponse<TrainingCourseItem[]>>(
      `${this.baseUrl}/training/courses`,
    );
  }

  getTrainingCourseBySlug(slug: string): Observable<ApiSuccessResponse<TrainingCourseItem>> {
    return this.http.get<ApiSuccessResponse<TrainingCourseItem>>(
      `${this.baseUrl}/training/courses/${slug}`,
    );
  }

  getTrainingBatches(courseId?: string): Observable<ApiSuccessResponse<TrainingBatchItem[]>> {
    let params = new HttpParams();
    if (courseId) params = params.set('courseId', courseId);
    return this.http.get<ApiSuccessResponse<TrainingBatchItem[]>>(
      `${this.baseUrl}/training/batches`,
      { params },
    );
  }

  presignTrainingDocument(payload: {
    originalName: string;
    mimeType: string;
    sizeBytes: number;
  }): Observable<ApiSuccessResponse<{ asset: { _id: string; originalName: string }; uploadUrl: string }>> {
    return this.http.post<
      ApiSuccessResponse<{ asset: { _id: string; originalName: string }; uploadUrl: string }>
    >(`${this.baseUrl}/public/media/presign-training-doc`, {
      ...payload,
      category: 'TRAINING_DOC',
    });
  }

  submitTrainingRegistration(
    payload: SubmitTrainingRegistrationPayload,
  ): Observable<ApiSuccessResponse<{ registrationNumber: string; status: string }>> {
    return this.http.post<ApiSuccessResponse<{ registrationNumber: string; status: string }>>(
      `${this.baseUrl}/training/registrations`,
      payload,
    );
  }

  submitEnquiry(
    payload: SubmitEnquiryPayload,
  ): Observable<ApiSuccessResponse<{ enquiryNumber: string; status: string; deduplicated: boolean }>> {
    const headers = payload.idempotencyKey
      ? new HttpHeaders({ 'Idempotency-Key': payload.idempotencyKey })
      : undefined;
    return this.http.post<
      ApiSuccessResponse<{ enquiryNumber: string; status: string; deduplicated: boolean }>
    >(`${this.baseUrl}/enquiries`, payload, { headers });
  }

  submitContact(
    payload: SubmitContactPayload,
  ): Observable<ApiSuccessResponse<{ id: string; status: string }>> {
    return this.http.post<ApiSuccessResponse<{ id: string; status: string }>>(
      `${this.baseUrl}/contact`,
      payload,
    );
  }
}
