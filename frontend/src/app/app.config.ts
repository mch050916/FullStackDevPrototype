import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZoneChangeDetection } from '@angular/core';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    // Error handling for unhandled errors
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    // HTTP client for API communication
    provideHttpClient(withInterceptorsFromDi()),
    // Router configuration with our defined routes
    provideRouter(routes),
    // ng-bootstrap for modal dialogs
    NgbModule
  ]
};
