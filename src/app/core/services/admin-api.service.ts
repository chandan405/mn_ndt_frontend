import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiSuccessResponse } from '../../shared/models/api-response.model';
import {
  AdminUserItem,
  ClientItem,
  CompanyProfile,
  EnquiryItem,
  GalleryCategory,
  GalleryItem,
  IndustryItem,
  NdtServiceItem,
  PermissionItem,
  ProjectItem,
  RoleItem,
  ServiceItem,
  TeamMemberItem,
  TrainingBatchItem,
  TrainingCourseItem,
  TrainingRegistrationItem,
} from '../../shared/models/domain.models';

export interface DashboardSummary {
  cards: {
    totalEnquiries: number;
    newEnquiries: number;
    pendingEnquiries: number;
    quotedEnquiries: number;
    trainingRegistrations: number;
    activeCourses: number;
    projectsCount: number;
  };
  recentEnquiries: EnquiryItem[];
  followUpReminders: EnquiryItem[];
  recentActivities: Array<{
    _id: string;
    action: string;
    resource: string;
    userEmail?: string;
    createdAt: string;
  }>;
  charts: {
    monthlyEnquiries: Array<{ _id: { year: number; month: number }; count: number }>;
    serviceBreakdown: Array<{ _id: string; count: number }>;
  };
}

@Injectable({ providedIn: 'root' })
export class AdminApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/admin`;

  getDashboardSummary(): Observable<ApiSuccessResponse<DashboardSummary>> {
    return this.http.get<ApiSuccessResponse<DashboardSummary>>(`${this.baseUrl}/dashboard/summary`);
  }

  // Enquiries CRM
  getEnquiries(paramsObj: {
    page?: number;
    limit?: number;
    status?: string;
    search?: string;
  }): Observable<ApiSuccessResponse<EnquiryItem[]>> {
    let params = new HttpParams();
    if (paramsObj.page) params = params.set('page', paramsObj.page);
    if (paramsObj.limit) params = params.set('limit', paramsObj.limit);
    if (paramsObj.status) params = params.set('status', paramsObj.status);
    if (paramsObj.search) params = params.set('search', paramsObj.search);
    return this.http.get<ApiSuccessResponse<EnquiryItem[]>>(`${this.baseUrl}/enquiries`, {
      params,
    });
  }

  getEnquiryById(id: string): Observable<ApiSuccessResponse<EnquiryItem>> {
    return this.http.get<ApiSuccessResponse<EnquiryItem>>(`${this.baseUrl}/enquiries/${id}`);
  }

  updateEnquiryStatus(
    id: string,
    payload: { status: string; priority?: string; followUpDate?: string; notes?: string },
  ): Observable<ApiSuccessResponse<EnquiryItem>> {
    return this.http.patch<ApiSuccessResponse<EnquiryItem>>(
      `${this.baseUrl}/enquiries/${id}/status`,
      payload,
    );
  }

  assignEnquiry(
    id: string,
    payload: { assignedTo: string; notes?: string },
  ): Observable<ApiSuccessResponse<EnquiryItem>> {
    return this.http.patch<ApiSuccessResponse<EnquiryItem>>(
      `${this.baseUrl}/enquiries/${id}/assign`,
      payload,
    );
  }

  addEnquiryActivity(
    id: string,
    payload: { activityType: string; summary: string; details?: string },
  ): Observable<ApiSuccessResponse<unknown>> {
    return this.http.post<ApiSuccessResponse<unknown>>(
      `${this.baseUrl}/enquiries/${id}/activities`,
      payload,
    );
  }

  // Company & CMS
  getCompanyProfile(): Observable<
    ApiSuccessResponse<{ profile: CompanyProfile; locations: unknown[] }>
  > {
    return this.http.get<ApiSuccessResponse<{ profile: CompanyProfile; locations: unknown[] }>>(
      `${this.baseUrl}/company/profile`,
    );
  }

  updateCompanyProfile(payload: Partial<CompanyProfile>): Observable<ApiSuccessResponse<CompanyProfile>> {
    return this.http.patch<ApiSuccessResponse<CompanyProfile>>(
      `${this.baseUrl}/company/profile`,
      payload,
    );
  }

  getPages(): Observable<ApiSuccessResponse<Array<{ _id: string; slug: string; title: string; subtitle?: string; status: string }>>> {
    return this.http.get<ApiSuccessResponse<Array<{ _id: string; slug: string; title: string; subtitle?: string; status: string }>>>(
      `${this.baseUrl}/pages`,
    );
  }

  updatePage(id: string, payload: Record<string, unknown>): Observable<ApiSuccessResponse<unknown>> {
    return this.http.patch<ApiSuccessResponse<unknown>>(`${this.baseUrl}/pages/${id}`, payload);
  }

  getSeoEntries(): Observable<ApiSuccessResponse<Array<{ _id: string; routePath: string; title: string; description: string; noIndex: boolean }>>> {
    return this.http.get<ApiSuccessResponse<Array<{ _id: string; routePath: string; title: string; description: string; noIndex: boolean }>>>(
      `${this.baseUrl}/seo`,
    );
  }

  upsertSeo(payload: Record<string, unknown>): Observable<ApiSuccessResponse<unknown>> {
    return this.http.put<ApiSuccessResponse<unknown>>(`${this.baseUrl}/seo`, payload);
  }

  // Services, NDT, Industries, Projects, Clients, Team
  getServices(): Observable<ApiSuccessResponse<ServiceItem[]>> {
    return this.http.get<ApiSuccessResponse<ServiceItem[]>>(`${this.baseUrl}/services`);
  }

  createService(payload: Partial<ServiceItem>): Observable<ApiSuccessResponse<ServiceItem>> {
    return this.http.post<ApiSuccessResponse<ServiceItem>>(`${this.baseUrl}/services`, payload);
  }

  updateService(id: string, payload: Partial<ServiceItem>): Observable<ApiSuccessResponse<ServiceItem>> {
    return this.http.patch<ApiSuccessResponse<ServiceItem>>(`${this.baseUrl}/services/${id}`, payload);
  }

  getNdtServices(): Observable<ApiSuccessResponse<NdtServiceItem[]>> {
    return this.http.get<ApiSuccessResponse<NdtServiceItem[]>>(`${this.baseUrl}/ndt-services`, {
      params: new HttpParams().set('limit', 50),
    });
  }

  updateNdtService(id: string, payload: Partial<NdtServiceItem>): Observable<ApiSuccessResponse<NdtServiceItem>> {
    return this.http.patch<ApiSuccessResponse<NdtServiceItem>>(
      `${this.baseUrl}/ndt-services/${id}`,
      payload,
    );
  }

  getIndustries(): Observable<ApiSuccessResponse<IndustryItem[]>> {
    return this.http.get<ApiSuccessResponse<IndustryItem[]>>(`${this.baseUrl}/industries`);
  }

  getProjects(): Observable<ApiSuccessResponse<ProjectItem[]>> {
    return this.http.get<ApiSuccessResponse<ProjectItem[]>>(`${this.baseUrl}/projects`);
  }

  createProject(payload: Partial<ProjectItem>): Observable<ApiSuccessResponse<ProjectItem>> {
    return this.http.post<ApiSuccessResponse<ProjectItem>>(`${this.baseUrl}/projects`, payload);
  }

  updateProject(id: string, payload: Partial<ProjectItem>): Observable<ApiSuccessResponse<ProjectItem>> {
    return this.http.patch<ApiSuccessResponse<ProjectItem>>(
      `${this.baseUrl}/projects/${id}`,
      payload,
    );
  }

  getClients(): Observable<ApiSuccessResponse<ClientItem[]>> {
    return this.http.get<ApiSuccessResponse<ClientItem[]>>(`${this.baseUrl}/clients`);
  }

  updateClient(id: string, payload: Partial<ClientItem>): Observable<ApiSuccessResponse<ClientItem>> {
    return this.http.patch<ApiSuccessResponse<ClientItem>>(`${this.baseUrl}/clients/${id}`, payload);
  }

  getTeam(): Observable<ApiSuccessResponse<TeamMemberItem[]>> {
    return this.http.get<ApiSuccessResponse<TeamMemberItem[]>>(`${this.baseUrl}/team`);
  }

  createTeamMember(
    payload: Partial<TeamMemberItem>,
  ): Observable<ApiSuccessResponse<TeamMemberItem>> {
    return this.http.post<ApiSuccessResponse<TeamMemberItem>>(`${this.baseUrl}/team`, payload);
  }

  updateTeamMember(id: string, payload: Partial<TeamMemberItem>): Observable<ApiSuccessResponse<TeamMemberItem>> {
    return this.http.patch<ApiSuccessResponse<TeamMemberItem>>(`${this.baseUrl}/team/${id}`, payload);
  }

  deleteTeamMember(id: string): Observable<ApiSuccessResponse<null>> {
    return this.http.delete<ApiSuccessResponse<null>>(`${this.baseUrl}/team/${id}`);
  }

  // Training
  getTrainingCourses(): Observable<ApiSuccessResponse<TrainingCourseItem[]>> {
    return this.http.get<ApiSuccessResponse<TrainingCourseItem[]>>(
      `${this.baseUrl}/training/courses`,
    );
  }

  createTrainingCourse(
    payload: Record<string, unknown>,
  ): Observable<ApiSuccessResponse<TrainingCourseItem>> {
    return this.http.post<ApiSuccessResponse<TrainingCourseItem>>(
      `${this.baseUrl}/training/courses`,
      payload,
    );
  }

  updateTrainingCourse(
    id: string,
    payload: Record<string, unknown>,
  ): Observable<ApiSuccessResponse<TrainingCourseItem>> {
    return this.http.patch<ApiSuccessResponse<TrainingCourseItem>>(
      `${this.baseUrl}/training/courses/${id}`,
      payload,
    );
  }

  deleteTrainingCourse(id: string): Observable<ApiSuccessResponse<null>> {
    return this.http.delete<ApiSuccessResponse<null>>(`${this.baseUrl}/training/courses/${id}`);
  }

  getTrainingBatches(): Observable<ApiSuccessResponse<TrainingBatchItem[]>> {
    return this.http.get<ApiSuccessResponse<TrainingBatchItem[]>>(
      `${this.baseUrl}/training/batches`,
    );
  }

  createTrainingBatch(
    payload: Record<string, unknown>,
  ): Observable<ApiSuccessResponse<TrainingBatchItem>> {
    return this.http.post<ApiSuccessResponse<TrainingBatchItem>>(
      `${this.baseUrl}/training/batches`,
      payload,
    );
  }

  updateTrainingBatch(
    id: string,
    payload: Record<string, unknown>,
  ): Observable<ApiSuccessResponse<TrainingBatchItem>> {
    return this.http.patch<ApiSuccessResponse<TrainingBatchItem>>(
      `${this.baseUrl}/training/batches/${id}`,
      payload,
    );
  }

  deleteTrainingBatch(id: string): Observable<ApiSuccessResponse<null>> {
    return this.http.delete<ApiSuccessResponse<null>>(`${this.baseUrl}/training/batches/${id}`);
  }

  getTrainingRegistrations(
    status?: string,
  ): Observable<ApiSuccessResponse<TrainingRegistrationItem[]>> {
    let params = new HttpParams().set('limit', 100);
    if (status) params = params.set('status', status);
    return this.http.get<ApiSuccessResponse<TrainingRegistrationItem[]>>(
      `${this.baseUrl}/training/registrations`,
      { params },
    );
  }

  createTrainingRegistration(
    payload: Record<string, unknown>,
  ): Observable<ApiSuccessResponse<TrainingRegistrationItem>> {
    return this.http.post<ApiSuccessResponse<TrainingRegistrationItem>>(
      `${this.baseUrl}/training/registrations`,
      payload,
    );
  }

  updateTrainingRegistration(
    id: string,
    payload: Record<string, unknown>,
  ): Observable<ApiSuccessResponse<TrainingRegistrationItem>> {
    return this.http.patch<ApiSuccessResponse<TrainingRegistrationItem>>(
      `${this.baseUrl}/training/registrations/${id}`,
      payload,
    );
  }

  deleteTrainingRegistration(id: string): Observable<ApiSuccessResponse<null>> {
    return this.http.delete<ApiSuccessResponse<null>>(
      `${this.baseUrl}/training/registrations/${id}`,
    );
  }

  reviewTrainingRegistration(
    id: string,
    payload: { status: string; reviewNotes?: string },
  ): Observable<ApiSuccessResponse<unknown>> {
    return this.http.patch<ApiSuccessResponse<unknown>>(
      `${this.baseUrl}/training/registrations/${id}/status`,
      payload,
    );
  }

  // Media, Users, Roles, Reports, Audit Logs, Settings
  getMedia(): Observable<ApiSuccessResponse<Array<Record<string, unknown>>>> {
    return this.http.get<ApiSuccessResponse<Array<Record<string, unknown>>>>(`${this.baseUrl}/media`);
  }

  presignMedia(payload: {
    originalName: string;
    mimeType: string;
    sizeBytes: number;
    category: string;
  }): Observable<ApiSuccessResponse<{ asset: Record<string, unknown>; uploadUrl: string }>> {
    return this.http.post<ApiSuccessResponse<{ asset: Record<string, unknown>; uploadUrl: string }>>(
      `${this.baseUrl}/media/presign`,
      payload,
    );
  }

  uploadMediaDirect(
    file: File,
    category: string,
    altText?: string,
  ): Observable<ApiSuccessResponse<{ _id: string; url: string; originalName: string }>> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('category', category);
    if (altText) formData.append('altText', altText);
    return this.http.post<ApiSuccessResponse<{ _id: string; url: string; originalName: string }>>(
      `${this.baseUrl}/media/upload`,
      formData,
    );
  }

  getGallery(category?: GalleryCategory): Observable<ApiSuccessResponse<GalleryItem[]>> {
    let params = new HttpParams().set('limit', 60);
    if (category) params = params.set('category', category);
    return this.http.get<ApiSuccessResponse<GalleryItem[]>>(`${this.baseUrl}/gallery`, { params });
  }

  createGalleryItem(payload: Partial<GalleryItem>): Observable<ApiSuccessResponse<GalleryItem>> {
    return this.http.post<ApiSuccessResponse<GalleryItem>>(`${this.baseUrl}/gallery`, payload);
  }

  updateGalleryItem(
    id: string,
    payload: Partial<GalleryItem>,
  ): Observable<ApiSuccessResponse<GalleryItem>> {
    return this.http.patch<ApiSuccessResponse<GalleryItem>>(
      `${this.baseUrl}/gallery/${id}`,
      payload,
    );
  }

  deleteGalleryItem(id: string): Observable<ApiSuccessResponse<null>> {
    return this.http.delete<ApiSuccessResponse<null>>(`${this.baseUrl}/gallery/${id}`);
  }

  getUsers(search?: string): Observable<ApiSuccessResponse<AdminUserItem[]>> {
    let params = new HttpParams().set('limit', 100);
    if (search?.trim()) params = params.set('search', search.trim());
    return this.http.get<ApiSuccessResponse<AdminUserItem[]>>(`${this.baseUrl}/users`, { params });
  }

  getAssignableRoles(): Observable<ApiSuccessResponse<RoleItem[]>> {
    return this.http.get<ApiSuccessResponse<RoleItem[]>>(`${this.baseUrl}/users/roles`);
  }

  getAssignablePermissions(): Observable<ApiSuccessResponse<PermissionItem[]>> {
    return this.http.get<ApiSuccessResponse<PermissionItem[]>>(
      `${this.baseUrl}/users/permissions`,
    );
  }

  createUser(payload: Record<string, unknown>): Observable<ApiSuccessResponse<AdminUserItem>> {
    return this.http.post<ApiSuccessResponse<AdminUserItem>>(`${this.baseUrl}/users`, payload);
  }

  updateUser(
    id: string,
    payload: Record<string, unknown>,
  ): Observable<ApiSuccessResponse<AdminUserItem>> {
    return this.http.patch<ApiSuccessResponse<AdminUserItem>>(
      `${this.baseUrl}/users/${id}`,
      payload,
    );
  }

  deleteUser(id: string): Observable<ApiSuccessResponse<null>> {
    return this.http.delete<ApiSuccessResponse<null>>(`${this.baseUrl}/users/${id}`);
  }

  getRoles(): Observable<ApiSuccessResponse<RoleItem[]>> {
    return this.http.get<ApiSuccessResponse<RoleItem[]>>(`${this.baseUrl}/roles`);
  }

  createRole(payload: {
    name: string;
    displayName: string;
    description?: string;
    permissionCodes: string[];
  }): Observable<ApiSuccessResponse<RoleItem>> {
    return this.http.post<ApiSuccessResponse<RoleItem>>(`${this.baseUrl}/roles`, payload);
  }

  updateRole(
    id: string,
    payload: {
      displayName?: string;
      description?: string;
      permissionCodes?: string[];
      isActive?: boolean;
    },
  ): Observable<ApiSuccessResponse<RoleItem>> {
    return this.http.patch<ApiSuccessResponse<RoleItem>>(`${this.baseUrl}/roles/${id}`, payload);
  }

  deleteRole(id: string): Observable<ApiSuccessResponse<null>> {
    return this.http.delete<ApiSuccessResponse<null>>(`${this.baseUrl}/roles/${id}`);
  }

  getPermissions(): Observable<ApiSuccessResponse<PermissionItem[]>> {
    return this.http.get<ApiSuccessResponse<PermissionItem[]>>(`${this.baseUrl}/permissions`);
  }

  getReports(): Observable<ApiSuccessResponse<Record<string, unknown>>> {
    return this.http.get<ApiSuccessResponse<Record<string, unknown>>>(`${this.baseUrl}/reports`);
  }

  getAuditLogs(): Observable<ApiSuccessResponse<Array<Record<string, unknown>>>> {
    return this.http.get<ApiSuccessResponse<Array<Record<string, unknown>>>>(
      `${this.baseUrl}/audit-logs`,
    );
  }

  getSettings(): Observable<ApiSuccessResponse<Array<Record<string, unknown>>>> {
    return this.http.get<ApiSuccessResponse<Array<Record<string, unknown>>>>(
      `${this.baseUrl}/settings`,
    );
  }
}
