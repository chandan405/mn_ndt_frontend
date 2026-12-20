export interface AppEnvironment {
  production: boolean;
  environmentName: 'development' | 'staging' | 'production';
  apiBaseUrl: string;
  companyName: string;
  tagline: string;
}
