/**
 * Authentication Service
 * Handles user registration, login, logout and authentication state
 */

import { Injectable, signal, computed } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject, catchError, map, of } from 'rxjs';
import { User, UserRegistration, UserLogin, AuthResponse, PasswordValidation } from '../models/user';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly API_BASE_URL = 'http://localhost:8080';
  private readonly STUDENT_ID = '33413126';
  
  // Signals for reactive state management
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  private redirectUrl: string | null = null;
  
  public currentUser$ = this.currentUserSubject.asObservable();
  
  // isAuthenticated: true if user exists, false if null
  public isAuthenticated = computed(() => this.currentUserSubject.value !== null);
  // currentUser: returns the current user or null
  public currentUser = computed(() => this.currentUserSubject.value);
  // userRole: returns the user's role or null if no user
  public userRole = computed(() => this.currentUserSubject.value?.role || null);

  constructor(private http: HttpClient) {
    // Check for existing session on service initialization
    this.checkExistingSession();
  }

  /**
   * Register a new user
   */
  register(userData: UserRegistration): Observable<AuthResponse> {
    const url = `${this.API_BASE_URL}/api/register-${this.STUDENT_ID}`;
    
    return this.http.post<AuthResponse>(url, userData).pipe(
      map(response => {
        // If registration successful and user data received, update state
        if (response.success && response.user) {
          // Update the current user state 
          this.currentUserSubject.next(response.user);
          this.setSessionData(response.user);
        }
        return response;
      }),
      // Handle any HTTP errors gracefully
      catchError(error => {
        console.error('Registration error:', error);
        // Return an error response 
        return of({
          success: false,
          // Extract error message from server response or use the default error message
          message: error.error?.message || 'Registration failed. Please try again.'
        });
      })
    );
  }

  /**
   * Login user
   */
  login(credentials: UserLogin): Observable<AuthResponse> {
    const url = `${this.API_BASE_URL}/api/login-${this.STUDENT_ID}`;
    
    return this.http.post<AuthResponse>(url, credentials).pipe(
      map(response => {
        if (response.success && response.user && response.userId) {
          this.currentUserSubject.next(response.user);
          this.setSessionData(response.user, response.userId);
        }
        return response;
      }),
      catchError(error => {
        console.error('Login error:', error);
        return of({
          success: false,
          message: error.error?.message || 'Login failed. Please check your credentials.'
        });
      })
    );
  }

  /**
   * Logout user
   */
  logout(): Observable<AuthResponse> {
    const url = `${this.API_BASE_URL}/api/logout-${this.STUDENT_ID}`;
    
    return this.http.post<AuthResponse>(url, {}).pipe(
      map(response => {
        this.currentUserSubject.next(null);
        this.clearSessionData();
        return response;
      }),
      catchError(error => {
        console.error('Logout error:', error);
        // Even if logout fails on server, clear local session
        this.currentUserSubject.next(null);
        this.clearSessionData();
        return of({
          success: true,
          message: 'Logged out successfully'
        });
      })
    );
  }

  /**
   * Validate password strength
   * Matches backend validation requirements
   */
  validatePassword(password: string): PasswordValidation {
    const errors: string[] = [];
    
    if (password.length < 8) {
      errors.push('Password must be at least 8 characters long');
    }
    
    if (!/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    }
    
    if (!/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    }
    
    if (!/\d/.test(password)) {
      errors.push('Password must contain at least one number');
    }
    
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      errors.push('Password must contain at least one special character');
    }
    
    return {
      isValid: errors.length === 0,
      errors: errors
    };
  }

  /**
   * Check if user has required role
   */
  hasRole(requiredRole: string | string[]): boolean {
    const user = this.currentUserSubject.value;
    // Return false if no user is logged in
    if (!user) return false;
    
    if (Array.isArray(requiredRole)) {
      return requiredRole.includes(user.role);
    }
    
    return user.role === requiredRole;
  }

  /**
   * Check existing session on app initialization
   */
  private checkExistingSession(): void {
    const sessionData = localStorage.getItem('cloudkitchen_session');
    if (sessionData) {
      try {
        const parsedData = JSON.parse(sessionData);
        // Handle both old format (just user) and new format (user + userId)
        if (parsedData.user) {
          this.currentUserSubject.next(parsedData.user);
        } else {
          // Old format - just user data
          this.currentUserSubject.next(parsedData);
        }
      } catch (error) {
        console.error('Error parsing session data:', error);
        this.clearSessionData();
      }
    }
  }

  /**
   * Store session data in localStorage
   */
  private setSessionData(user: User, userId?: string): void {
    const sessionData = {
      user: user,
      userId: userId
    };
    localStorage.setItem('cloudkitchen_session', JSON.stringify(sessionData));
  }

  /**
   * Clear session data from localStorage
   */
  private clearSessionData(): void {
    localStorage.removeItem('cloudkitchen_session');
  }

  /**
   * Get current user ID
   */
  getCurrentUserId(): string | null {
    const sessionData = localStorage.getItem('cloudkitchen_session');
    if (sessionData) {
      try {
        const parsedData = JSON.parse(sessionData);
        return parsedData.userId || null;
      } catch (error) {
        console.error('Error parsing session data:', error);
        return null;
      }
    }
    return null;
  }

  /**
   * Set redirect URL for after login
   */
  setRedirectUrl(url: string): void {
    this.redirectUrl = url;
  }

  /**
   * Get and clear redirect URL
   */
  getRedirectUrl(): string | null {
    const url = this.redirectUrl;
    this.redirectUrl = null;
    return url;
  }
}
