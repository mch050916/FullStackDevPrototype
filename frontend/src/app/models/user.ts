/**
 * User model interface
 */

export interface User {
  userId: string;
  email: string;
  fullname: string;
  role: 'admin' | 'chef' | 'manager';
  createdAt?: Date;
  updatedAt?: Date;
}

export interface UserRegistration {
  email: string;
  password: string;
  fullname: string;
  role: 'admin' | 'chef' | 'manager';
}

export interface UserLogin {
  email: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  user?: User;
  redirectUrl?: string;
}

export interface PasswordValidation {
  isValid: boolean;
  errors: string[];
}
