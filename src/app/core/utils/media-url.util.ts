import { environment } from '../../../environments/environment';

export function resolveMediaUrl(url?: string | null): string {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url;
  }
  if (url.startsWith('/uploads/')) {
    const apiOrigin = environment.apiBaseUrl.replace(/\/api\/v\d+\/?$/, '');
    return `${apiOrigin}${url}`;
  }
  return url.startsWith('/') ? url.slice(1) : url;
}
