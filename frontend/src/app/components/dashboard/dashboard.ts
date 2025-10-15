/**
 * Dashboard Component
 * Main dashboard with personalized user information, statistics and quick actions
 */

import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { DashboardService } from '../../services/dashboard.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class DashboardComponent implements OnInit {

  protected readonly isLoading = signal(false);
  protected readonly errorMessage = signal('');
  protected readonly lastUpdated = signal<Date | null>(null);

  protected readonly dashboardData = computed(() => this.dashboardService.dashboardData());
  protected readonly stats = computed(() => this.dashboardService.stats());
  protected readonly user = computed(() => this.dashboardService.user());
  protected readonly currentUser = computed(() => this.authService.currentUser());
  protected readonly studentInfo = computed(() => this.dashboardService.getStudentInfo());
  protected readonly quickActions = computed(() => this.dashboardService.getQuickActions());

  constructor(
    private dashboardService: DashboardService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Load dashboard data on component initialization
    this.loadDashboardData();
    
    // Debug: Log the stats signal value
    console.log('DashboardComponent: ngOnInit - stats signal:', this.stats());
    console.log('DashboardComponent: ngOnInit - dashboardData signal:', this.dashboardData());
  }

  /**
   * Load dashboard data from the service
   */
  private loadDashboardData(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');
    
    this.dashboardService.fetchDashboardData().subscribe({
      next: (data) => {
        this.isLoading.set(false);
        this.lastUpdated.set(new Date());
        this.errorMessage.set('');
        
        // Debug: Log the received data and current signal values
        console.log('DashboardComponent: loadDashboardData - received data:', data);
        console.log('DashboardComponent: loadDashboardData - stats signal after:', this.stats());
        console.log('DashboardComponent: loadDashboardData - dashboardData signal after:', this.dashboardData());
      },
      error: (error) => {
        this.isLoading.set(false);
        this.errorMessage.set('Failed to load dashboard data. Please try again.');
        console.error('Dashboard load error:', error);
      }
    });
  }

  /**
   * Refresh dashboard data
   */
  protected refreshDashboard(): void {
    this.dashboardService.refreshDashboardData();
    this.lastUpdated.set(new Date());
  }

  /**
   * Navigate to a route
   */
  protected navigateTo(route: string): void {
    this.router.navigate([route]);
  }

  /**
   * Logout
   */
  protected logout(): void {
    this.authService.logout().subscribe({
      next: () => {
        this.router.navigate(['/login']);
      },
      error: (error) => {
        console.error('Logout error:', error);
        // Still navigate to login even if logout fails
        this.router.navigate(['/login']);
      }
    });
  }

  /**
   * Format date for display
   */
  protected formatDate(date: Date | null): string {
    if (!date) return 'Never';
    return date.toLocaleString();
  }

  /**
   * Get user role display name
   */
  protected getUserRoleDisplay(role: string): string {
    const roleMap: { [key: string]: string } = {
      'admin': 'Administrator',
      'chef': 'Chef',
      'manager': 'Manager'
    };
    return roleMap[role] || role;
  }
}
