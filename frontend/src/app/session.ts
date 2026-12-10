// Who is signed in, plus the interceptor and guard that depend on it.
import { HttpInterceptorFn } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthResponse } from './api';

const KEY = 'cloudkitchen.session';

@Injectable({ providedIn: 'root' })
export class Session {
  private router = inject(Router);
  private state = signal<AuthResponse | null>(read());

  readonly user = computed(() => this.state()?.user ?? null);
  readonly token = computed(() => this.state()?.token ?? null);

  start(data: AuthResponse) {
    localStorage.setItem(KEY, JSON.stringify(data));
    this.state.set(data);
  }

  end(returnTo?: string) {
    localStorage.removeItem(KEY);
    this.state.set(null);
    this.router.navigate(['/login'], { queryParams: returnTo ? { returnTo } : {} });
  }
}

function read(): AuthResponse | null {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    return data?.token && data?.user ? data : null;
  } catch {
    return null;
  }
}

/** Adds the bearer token; an expired or rejected token sends the user back to sign in. */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const session = inject(Session);
  const router = inject(Router);
  const token = session.token();
  const authed = token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;
  return next(authed).pipe(
    catchError((err) => {
      if (err.status === 401 && token) session.end(router.url);
      return throwError(() => err);
    }),
  );
};

export const signedIn: CanActivateFn = (_route, state) =>
  inject(Session).token() ? true : inject(Router).createUrlTree(['/login'], { queryParams: { returnTo: state.url } });

export const signedOut: CanActivateFn = () => (inject(Session).token() ? inject(Router).createUrlTree(['/']) : true);
