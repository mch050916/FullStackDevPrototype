/**
 * Logout Component
 * Handles user logout 
 */

import { Component, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-logout',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './logout.html',
  styleUrl: './logout.css'
})
export class LogoutComponent implements OnInit {
  // Signals for reactive state
  protected readonly isLoading = signal(false);
  protected readonly errorMessage = signal('');
  protected readonly successMessage = signal('');

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Automatically logout when component loads
    this.performLogout();
  }

  /**
   * Perform logout operation
   */
  private performLogout(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    this.authService.logout().subscribe({
      next: (response) => {
        this.isLoading.set(false);
        if (response.success) {
          this.successMessage.set('Logged out successfully! Redirecting to login...');
          setTimeout(() => {
            this.router.navigate(['/login']);
          }, 2000);
        } else {
          this.errorMessage.set(response.message || 'Logout failed. Please try again.');
        }
      },
      error: (error) => {
        this.isLoading.set(false);
        this.errorMessage.set('Logout failed. Please try again.');
        console.error('Logout error:', error);
        
        // Even if logout fails, redirect to login after a delay
        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 3000);
      }
    });
  }

  /**
   * Manual logout button handler
   */
  protected onLogoutClick(): void {
    this.performLogout();
  }

  /**
   * Navigate to login page
   */
  protected goToLogin(): void {
    this.router.navigate(['/login']);
  }
}
