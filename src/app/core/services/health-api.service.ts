import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiSuccessResponse } from '../../shared/models/api-response.model';

export interface HealthLivenessData {
  status: 'ok';
  service: string;
  environment: string;
  timestamp: string;
  uptimeSeconds: number;
  database: {
    status: 'connected' | 'connecting' | 'disconnected' | 'disconnecting';
    name: string;
  };
}

@Injectable({
  providedIn: 'root',
})
export class HealthApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiBaseUrl;

  getLiveness(): Observable<ApiSuccessResponse<HealthLivenessData>> {
    return this.http.get<ApiSuccessResponse<HealthLivenessData>>(`${this.baseUrl}/health`);
  }
}
