/**
 * 404 Error Page
 */

import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './not-found.html',
  styleUrl: './not-found.css'
})
export class NotFoundComponent {
  private router = inject(Router);
  private authService = inject(AuthService);
  
  // Check if user is logged in
  protected readonly isLoggedIn = () => this.authService.isAuthenticated();
  
  /**
   * Navigate to dashboard
   */
  protected goHome(): void {
    this.router.navigate(['/dashboard']);
  }
  
  /**
   * Go back to previous page
   */
  protected goBack(): void {
    window.history.back();
  }
}
