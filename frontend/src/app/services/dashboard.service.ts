/**
 * Dashboard Service
 */

import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, catchError, map, of, timer, switchMap } from 'rxjs';
import { toObservable } from '@angular/core/rxjs-interop';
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
  private readonly API_BASE_URL = 'http://118.139.70.153:8080';
  private readonly STUDENT_ID = '33413126';
  
  // Signals for reactive state management
  private dashboardDataSignal = signal<DashboardData | null>(null);
  public dashboardData$ = toObservable(this.dashboardDataSignal);
  
  // Computed signals for easy access
  public dashboardData = computed(() => this.dashboardDataSignal());
  public stats = computed(() => this.dashboardDataSignal()?.stats || null);
  public user = computed(() => this.dashboardDataSignal()?.user || null);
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
    console.log('DashboardService: fetchDashboardData called');
    
    // Get current data from both services (they will load if empty)
    return this.inventoryService.getInventory().pipe(
      switchMap(inventory => {
        console.log('DashboardService: Got inventory data:', inventory.length, 'items');
        return this.recipeService.getRecipes().pipe(
          map(recipes => {
            console.log('DashboardService: Got recipe data:', recipes.length, 'recipes');
            
            const dashboardData: DashboardData = {
              user: {
                userId: 'U-34846',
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

            console.log('DashboardService: Final dashboard data:', dashboardData.stats);

            // Update the dashboard with real data
            this.dashboardDataSignal.set(dashboardData);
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
    // Update dashboard data every 60 seconds
    timer(60000, 60000).pipe(
      switchMap(() => {
        console.log('DashboardService: Real-time update triggered');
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
