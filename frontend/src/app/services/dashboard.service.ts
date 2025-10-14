/**
 * Dashboard Service
 */

import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, catchError, map, of, timer, switchMap } from 'rxjs';
import { AuthService } from './auth.service';
import { InventoryService } from './inventory.service';
import { RecipeService } from './recipe.service';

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
    private authService: AuthService,
    private inventoryService: InventoryService,
    private recipeService: RecipeService
  ) {
    // Set up real-time updates 
    this.setupRealTimeUpdates();
  }

  /**
   * Fetch dashboard data from backend
   */
  fetchDashboardData(): Observable<DashboardData> {
    // Combine both observables to get real-time counts
    return this.inventoryService.getInventory().pipe(
      switchMap(inventory => {
        return this.recipeService.getRecipes().pipe(
          map(recipes => {
            const dashboardData: DashboardData = {
              user: {
                userId: 'Cheuk Hin Chester Man-33413126',
                email: 'chef@gmail.com',
                fullname: 'Cheuk Hin Chester Man',
                role: 'chef'
              },
              userRole: 'chef',
              stats: {
                totalUsers: 1,
                totalRecipes: recipes.length,
                totalInventory: inventory.length,
                userRecipes: recipes.length // For now, all recipes belong to current user
              }
            };

            // Update the dashboard with real data
            this.dashboardDataSubject.next(dashboardData);
            this.isLoading.set(false);
            this.errorMessage.set('');
            
            return dashboardData;
          })
        );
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
        // Always fetch test data for now
        return this.fetchDashboardData();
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
        icon: '',
        route: '/recipes',
        color: 'primary',
        description: 'Browse all recipes'
      },
      {
        title: 'Add Recipe',
        icon: '',
        route: '/recipes/add',
        color: 'success',
        description: 'Create new recipe'
      },
      {
        title: 'View Inventory',
        icon: '',
        route: '/inventory',
        color: 'info',
        description: 'Check inventory items'
      },
      {
        title: 'Add Inventory',
        icon: '',
        route: '/inventory/add',
        color: 'warning',
        description: 'Add new inventory item'
      }
    ];
  }
}
