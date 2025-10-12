/**
 * User model interfaces
 */

// Main user interface - matches the backend User model from Assignment 2
export interface User {
  userId: string; // Format: U-XXXXX (e.g., U-00001)
  email: string; // Unique email address for authentication
  password?: string; // Hashed password (optional in frontend for security)
  fullname: string; // Complete name for display (2-100 characters)
  role: 'admin' | 'chef' | 'manager'; // User role defining access permissions
  phone: string; // Contact phone number for communication
  createdAt?: Date; // Timestamp when account was created
  updatedAt?: Date; // Timestamp when record was last modified
}

// Interface for user registration form data
export interface UserRegistration {
  email: string; // Valid email format, unique across all users
  password: string; // Min 8 chars, uppercase, lowercase, number, special char
  fullname: string; // 2-100 characters, no numbers/special chars except spaces, hyphens, apostrophes
  role: 'admin' | 'chef' | 'manager'; // Must be exactly one of the predefined roles
  phone: string; // Valid phone number format (supports international formats)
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
