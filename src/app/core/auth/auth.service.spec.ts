import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { environment } from '../../../environments/environment';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    sessionStorage.clear();
  });

  it('should persist session and evaluate permissions on login', () => {
    service.login('admin@mallandt.local', 'StrongPass@123').subscribe((user) => {
      expect(user.email).toBe('admin@mallandt.local');
      expect(service.isAuthenticated()).toBeTrue();
      expect(service.hasPermission('enquiries.read')).toBeTrue();
      expect(service.hasPermission('users.manage')).toBeFalse();
    });

    const req = httpMock.expectOne(`${environment.apiBaseUrl}/auth/login`);
    expect(req.request.method).toBe('POST');
    req.flush({
      success: true,
      message: 'Authenticated successfully',
      data: {
        accessToken: 'test-jwt',
        refreshToken: 'test-refresh',
        expiresIn: '15m',
        user: {
          userId: 'u1',
          email: 'admin@mallandt.local',
          firstName: 'Admin',
          lastName: 'User',
          roles: ['ENQUIRY_MANAGER'],
          permissions: ['enquiries.read', 'enquiries.update'],
          userType: 'STAFF',
        },
      },
      meta: null,
    });
  });
});
