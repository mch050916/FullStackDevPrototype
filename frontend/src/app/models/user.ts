/**
 * User model interfaces
 */

// Main user interface - matches the backend User model
export interface User {
  userId: string; 
  email: string; 
  fullname: string; 
  role: 'admin' | 'chef' | 'manager'; 
  createdAt?: Date; 
  updatedAt?: Date; 
}

// Interface for user registration form data
export interface UserRegistration {
  email: string;
  password: string;
  fullname: string;
  role: 'admin' | 'chef' | 'manager';
}

// Interface for user login form data
export interface UserLogin {
  email: string;
  password: string;
}

// Interface for authentication API responses
export interface AuthResponse {
  success: boolean; 
  message: string; // Success or error message
  user?: User; // User data (only present on successful login/register)
  redirectUrl?: string; 
}

// Interface for password validation results
export interface PasswordValidation {
  isValid: boolean; // Whether password meets all requirements
  errors: string[]; // Array of validation error messages
}
