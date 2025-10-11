/**
 * Dashboard Service
 */

import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, catchError, map, of, timer, switchMap } from 'rxjs';
import { AuthService } from './auth.service';

export interface DashboardStats {
  totalUsers: number;
  totalRecipes: number;
  totalInventory: number;
  userRecipes: number;
}

export interface DashboardData {
  user: {
    userId: string;
    email: string;
    fullname: string;
    role: string;
  };
  userRole: string;
  stats: DashboardStats;
}

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private readonly API_BASE_URL = 'http://localhost:8080';
  private readonly STUDENT_ID = '33413126';
  
  // Signals for reactive state management
  private dashboardDataSubject = new BehaviorSubject<DashboardData | null>(null);
  public dashboardData$ = this.dashboardDataSubject.asObservable();
  
  // Computed signals for easy access
  public dashboardData = computed(() => this.dashboardDataSubject.value);
  public stats = computed(() => this.dashboardDataSubject.value?.stats || null);
  public user = computed(() => this.dashboardDataSubject.value?.user || null);
  public isLoading = signal(false);
  public errorMessage = signal('');

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {
    // Set up real-time updates 
    this.setupRealTimeUpdates();
  }

  /**
   * Fetch dashboard data from backend
   */
  fetchDashboardData(): Observable<DashboardData> {
    const url = `${this.API_BASE_URL}/api/dashboard-${this.STUDENT_ID}`;
    
    return this.http.get<DashboardData>(url).pipe(
      map(response => {
        // Update the dashboard
        this.dashboardDataSubject.next(response);
        this.isLoading.set(false);
        this.errorMessage.set('');
        return response;
      }),
      catchError(error => {
        console.error('Dashboard data fetch error:', error);
        this.isLoading.set(false);
        this.errorMessage.set('Failed to load dashboard data. Please try again.');
        
        // Return fallback data
        return of({
          user: {
            userId: 'U-00000',
            email: 'user@example.com',
            fullname: 'User',
            role: 'chef'
          },
          userRole: 'chef',
          stats: {
            totalUsers: 0,
            totalRecipes: 0,
            totalInventory: 0,
            userRecipes: 0
          }
        });
      })
    );
  }

  /**
   * Set up real-time updates using timer
   */
  private setupRealTimeUpdates(): void {
    // Update dashboard data every 30 seconds
    timer(0, 30000).pipe(
      switchMap(() => {
        // Only fetch if user is authenticated
        if (this.authService.isAuthenticated()) {
          return this.fetchDashboardData();
        }
        return of(null);
      })
    ).subscribe();
  }

  /**
   * Refresh dashboard data manually
   */
  refreshDashboardData(): void {
    this.isLoading.set(true);
    this.fetchDashboardData().subscribe();
  }

  /**
   * Get student information
   */
  getStudentInfo(): { fullName: string; studentId: string } {
    return {
      fullName: 'Cheuk Hin Chester Man',
      studentId: this.STUDENT_ID
    };
  }

  /**
   * Get quick action buttons configuration
   */
  getQuickActions(): Array<{
    title: string;
    icon: string;
    route: string;
    color: string;
    description: string;
  }> {
    return [
      {
        title: 'View Recipes',
        icon: 'fas fa-book-open',
        route: '/recipes',
        color: 'primary',
        description: 'Browse all recipes'
      },
      {
        title: 'Add Recipe',
        icon: 'fas fa-plus-circle',
        route: '/recipes/add',
        color: 'success',
        description: 'Create new recipe'
      },
      {
        title: 'View Inventory',
        icon: 'fas fa-boxes',
        route: '/inventory',
        color: 'info',
        description: 'Check inventory items'
      },
      {
        title: 'Add Inventory',
        icon: 'fas fa-plus-square',
        route: '/inventory/add',
        color: 'warning',
        description: 'Add new inventory item'
      }
    ];
  }
}
