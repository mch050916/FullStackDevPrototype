/**
 * User model interfaces
 */

// Main user interface
export interface User {
  userId: string; 
  email: string; 
  password?: string; 
  fullname: string; 
  role: 'admin' | 'chef' | 'manager'; 
  phone: string; 
  createdAt?: Date; 
  updatedAt?: Date; 
}

// Interface for user registration form
export interface UserRegistration {
  email: string; 
  password: string; 
  fullname: string; 
  role: 'admin' | 'chef' | 'manager'; 
  phone?: string; 
}

// Interface for user login form
export interface UserLogin {
  email: string;
  password: string;
}

// Interface for authentication 
export interface AuthResponse {
  success: boolean; 
  message: string; // Success or error message
  user?: User; 
  userId?: string; 
  redirectUrl?: string; 
}

// Interface for password validation
export interface PasswordValidation {
  isValid: boolean; // Whether password meets all requirements
  errors: string[]; // Array of validation error messages
}
