/**
 * Recipe model interface
 */

// Main recipe interface - matches the backend Recipe model
export interface Recipe {
  recipeId: string; 
  userId: string;
  title: string; 
  chef: string; 
  ingredients: string[]; 
  instructions: string[]; 
  mealType: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack'; 
  cuisineType: 'Italian' | 'Asian' | 'Mexican' | 'American' | 'French' | 'Indian' | 'Mediterranean' | 'Other';
  prepTime: number; 
  difficulty: 'Easy' | 'Medium' | 'Hard'; 
  servings: number; 
  createdDate: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

// Interface for recipe creation form
export interface RecipeCreation {
  title: string;
  chef: string;
  ingredients: string[];
  instructions: string[];
  mealType: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack';
  cuisineType: 'Italian' | 'Asian' | 'Mexican' | 'American' | 'French' | 'Indian' | 'Mediterranean' | 'Other';
  prepTime: number;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  servings: number;
}

// Interface for recipe update
export interface RecipeUpdate extends Partial<RecipeCreation> {
  recipeId: string;
}

// Interface for recipe API responses
export interface RecipeResponse {
  success: boolean;
  message: string;
  recipe?: Recipe;
  recipes?: Recipe[];
}

// Interface for recipe summary
export interface RecipeSummary {
  recipeId: string;
  userId: string;
  title: string;
  chef: string;
  mealType: string;
  cuisineType: string;
  prepTime: number;
  difficulty: string;
  servings: number;
  ingredientCount: number;
  instructionCount: number;
  createdDate: Date;
}

// Interface for recipe form validation
export interface RecipeValidation {
  isValid: boolean;
  errors: string[];
}

// Validation constraints for ingredients and instructions
export interface RecipeValidationConstraints {
  ingredients: {
    minCount: number; // 1
    maxCount: number; // 20
    minLength: number; // 3 characters per ingredient
  };
  instructions: {
    minCount: number; // 1
    maxCount: number; // 15
    minLength: number; // 10 characters per instruction
  };
}

// Default validation constraints
export const RECIPE_VALIDATION_CONSTRAINTS: RecipeValidationConstraints = {
  ingredients: {
    minCount: 1,
    maxCount: 20,
    minLength: 3
  },
  instructions: {
    minCount: 1,
    maxCount: 15,
    minLength: 10
  }
};

// Interface for ingredients 
export interface IngredientItem {
  id: string;
  value: string;
}

// Interface for instructions
export interface InstructionItem {
  id: string;
  value: string;
}
