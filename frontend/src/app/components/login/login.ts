/**
 * User Login Component
 * Handles user login with credential validation and error handling
 */

import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { UserLogin } from '../../models/user';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class LoginComponent {
  // Signals for reactive state - automatically trigger UI updates when changed
  protected readonly isLoading = signal(false); // Tracks login request status
  protected readonly errorMessage = signal(''); // Stores error messages from server
  protected readonly successMessage = signal(''); // Stores success messages

  // Form
  protected loginForm: FormGroup;

  constructor(
    private formBuilder: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.loginForm = this.createForm();
  }

  /**
   * Create reactive form with validation
   */
  private createForm(): FormGroup {
    return this.formBuilder.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]] 
    });
  }

  /**
   * Form submission
   */
  protected onSubmit(): void {
    if (this.loginForm.valid) {
      this.isLoading.set(true);
      this.errorMessage.set('');
      this.successMessage.set('');

      const credentials: UserLogin = {
        email: this.loginForm.value.email,
        password: this.loginForm.value.password
      };

      this.authService.login(credentials).subscribe({
        next: (response) => {
          this.isLoading.set(false);
          if (response.success) {
            this.successMessage.set('Login successful! Redirecting ...');
            
            // Get redirect URL or default to dashboard
            const redirectUrl = this.authService.getRedirectUrl() || '/dashboard';
            
            setTimeout(() => {
              this.router.navigate([redirectUrl]);
            }, 1500);
          } else {
            this.errorMessage.set(response.message);
          }
        },
        error: (error) => {
          this.isLoading.set(false);
          this.errorMessage.set('Login failed. Please check your credentials and try again.');
          console.error('Login error:', error);
        }
      });
    } else {
      this.markFormGroupTouched();
    }
  }

  /**
   * Mark all form fields as touched to show validation errors
   */
  private markFormGroupTouched(): void {
    Object.keys(this.loginForm.controls).forEach(key => {
      const control = this.loginForm.get(key);
      control?.markAsTouched();
    });
  }

  /**
   * Navigate to registration page
   */
  protected goToRegister(): void {
    this.router.navigate(['/register']);
  }

  /**
   * Get form control for template access
   */
  protected getFormControl(controlName: string) {
    return this.loginForm.get(controlName);
  }

  /**
   * Check if field has error
   */
  protected hasError(fieldName: string, errorType: string): boolean {
    const control = this.getFormControl(fieldName);
    return !!(control && control.hasError(errorType) && control.touched);
  }

  /**
   * Get error message for field
   */
  protected getErrorMessage(fieldName: string): string {
    const control = this.getFormControl(fieldName);
    if (!control || !control.errors || !control.touched) return '';

    if (control.hasError('required')) {
      return `${this.getFieldLabel(fieldName)} is required`;
    }
    if (control.hasError('email')) {
      return 'Please enter a valid email address';
    }

    return '';
  }

  /**
   * Get field label for error messages
   */
  private getFieldLabel(fieldName: string): string {
    const labels: { [key: string]: string } = {
      email: 'Email',
      password: 'Password'
    };
    return labels[fieldName] || fieldName;
  }

  /**
   * Clear error message when user starts typing
   */
  protected onInputChange(): void {
    this.errorMessage.set('');
  }
}
