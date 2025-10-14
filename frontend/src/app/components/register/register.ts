/**
 * User Registration Component
 * Handles user registration with form validation
 */

import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { UserRegistration, PasswordValidation } from '../../models/user';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class RegisterComponent {
  
  protected readonly isLoading = signal(false); 
  protected readonly errorMessage = signal(''); 
  protected readonly successMessage = signal(''); 
  protected readonly passwordValidation = signal<PasswordValidation>({ isValid: false, errors: [] });

  // Form
  protected registerForm: FormGroup;

  constructor(
    private formBuilder: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.registerForm = this.createForm();
  }

  /**
   * Create reactive form with validation
   */
  private createForm(): FormGroup {
    return this.formBuilder.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', [Validators.required]],
      fullname: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
      phone: [''], // Make phone optional
      role: ['chef', [Validators.required]]
    }, { validators: this.passwordMatchValidator });
  }

  /**
   * Custom validator to check if passwords match
   */
  private passwordMatchValidator(form: FormGroup) {
    
    const password = form.get('password');
    const confirmPassword = form.get('confirmPassword');
    
    if (password && confirmPassword && password.value !== confirmPassword.value) {
      confirmPassword.setErrors({ passwordMismatch: true });
      return { passwordMismatch: true };
    }
    
    // Return null if validation passes (no errors)
    return null;
  }

  /**
   * Handle password input changes for real-time validation
   */
  protected onPasswordChange(): void {
    const password = this.registerForm.get('password')?.value;
    if (password) {
      const validation = this.authService.validatePassword(password);
      this.passwordValidation.set(validation);
    }
  }

  /**
   * Handle form submission
   */
  protected onSubmit(): void {
    // Only proceed if form passes all validation
    if (this.registerForm.valid) {
      // Set loading state and clear previous messages
      this.isLoading.set(true);
      this.errorMessage.set('');
      this.successMessage.set('');

      const userData: UserRegistration = {
        email: this.registerForm.value.email,
        password: this.registerForm.value.password,
        fullname: this.registerForm.value.fullname,
        phone: this.registerForm.value.phone || '', // Handle optional phone field
        role: this.registerForm.value.role
      };

      this.authService.register(userData).subscribe({
        next: (response) => {
          this.isLoading.set(false);
            if (response.success) {
              // Show success message and redirect to login page
              this.successMessage.set('Registration successful! Please login with your credentials. Redirecting to login...');
              setTimeout(() => {
                this.router.navigate(['/login']);
              }, 2000);
            } else {
            // Display server error message
            this.errorMessage.set(response.message);
          }
        },
        error: (error) => {
          // Handle network or unexpected errors
          this.isLoading.set(false);
          this.errorMessage.set('Registration failed. Please try again.');
          console.error('Registration error:', error);
        }
      });
    } else {
      // Mark all fields as touched to show validation errors
      this.markFormGroupTouched();
    }
  }

  /**
   * Mark all form fields as touched to show validation errors
   */
  private markFormGroupTouched(): void {
    Object.keys(this.registerForm.controls).forEach(key => {
      const control = this.registerForm.get(key);
      control?.markAsTouched();
    });
  }

  /**
   * Navigate to login page
   */
  protected goToLogin(): void {
    this.router.navigate(['/login']);
  }

  /**
   * Get form control for template access
   */
  protected getFormControl(controlName: string) {
    return this.registerForm.get(controlName);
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
    if (control.hasError('minlength')) {
      return `${this.getFieldLabel(fieldName)} must be at least ${control.errors['minlength'].requiredLength} characters`;
    }
    if (control.hasError('maxlength')) {
      return `${this.getFieldLabel(fieldName)} must not exceed ${control.errors['maxlength'].requiredLength} characters`;
    }
    if (control.hasError('passwordMismatch')) {
      return 'Passwords do not match';
    }

    return '';
  }

  /**
   * Get field label for error messages
   */
  private getFieldLabel(fieldName: string): string {
    const labels: { [key: string]: string } = {
      email: 'Email',
      password: 'Password',
      confirmPassword: 'Confirm Password',
      fullname: 'Full Name',
      role: 'Role'
    };
    return labels[fieldName] || fieldName;
  }
}
