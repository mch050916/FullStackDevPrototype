/**
 * Navigation Component
 */

import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-navigation',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './navigation.html',
  styleUrl: './navigation.css'
})
export class NavigationComponent {
  protected readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  
  // Navigation state
  protected readonly isMenuOpen = signal(false);
  
  // Computed properties
  protected readonly isLoggedIn = computed(() => this.authService.isAuthenticated());
  protected readonly currentUser = computed(() => this.authService.currentUser());
  
  /**
   * Toggle mobile menu
   */
  protected toggleMenu(): void {
    this.isMenuOpen.update(open => !open);
  }
  
  /**
   * Close mobile menu
   */
  protected closeMenu(): void {
    this.isMenuOpen.set(false);
  }
  
  /**
   * Navigate to route and close menu
   */
  protected navigateTo(route: string): void {
    this.router.navigate([route]);
    this.closeMenu();
  }
  
  /**
   * Handle logout
   */
  protected logout(): void {
    this.authService.logout();
    this.closeMenu();
    this.router.navigate(['/login']);
  }
  
  /**
   * Get user display name
   */
  protected getUserDisplayName(): string {
    const user = this.currentUser();
    return user?.fullname || user?.email || 'User';
  }
  
  /**
   * Get user role display
   */
  protected getUserRoleDisplay(): string {
    const user = this.currentUser();
    return user?.role || 'User';
  }
}
