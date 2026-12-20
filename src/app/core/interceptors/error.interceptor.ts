import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { ToastService } from '../services/toast.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const toast = inject(ToastService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      // Suppress noisy toast on 401 refresh retries or background SEO probes
      if (error.status !== 401 && !req.url.includes('/cms/seo')) {
        const apiMessage =
          (error.error as { message?: string } | undefined)?.message ??
          'Unable to complete the request. Please try again.';
        if (error.status >= 500 || error.status === 0) {
          toast.error('Server Connection Issue', apiMessage);
        }
      }
      return throwError(() => error);
    }),
  );
};
