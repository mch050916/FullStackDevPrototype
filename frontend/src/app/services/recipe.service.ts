/**
 * Recipe Service
 */

import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, catchError, map, of } from 'rxjs';
import { Recipe, RecipeCreation, RecipeUpdate, RecipeResponse, RecipeSummary, RecipeValidation } from '../models/recipe';

@Injectable({
  providedIn: 'root'
})
export class RecipeService {
  private readonly API_BASE_URL = 'http://localhost:8080';
  private readonly STUDENT_ID = '33413126';
  
  // Signals for reactive state management
  private recipesSubject = new BehaviorSubject<Recipe[]>([]);
  public recipes$ = this.recipesSubject.asObservable();
  
  public recipes = computed(() => this.recipesSubject.value);
  public isLoading = signal(false);
  public errorMessage = signal('');

  constructor(private http: HttpClient) {}

  /**
   * Get all recipes for the current user
   */
  getRecipes(): Observable<Recipe[]> {
    const url = `${this.API_BASE_URL}/api/recipes-${this.STUDENT_ID}`;
    
    return this.http.get<Recipe[]>(url).pipe(
      map(recipes => {
        this.recipesSubject.next(recipes);
        this.isLoading.set(false);
        this.errorMessage.set('');
        return recipes;
      }),
      catchError(error => {
        console.error('Error getting recipes:', error);
        this.isLoading.set(false);
        this.errorMessage.set('Failed to load recipes. Please try again.');
        return of([]);
      })
    );
  }

  /**
   * Get recipe by ID
   */
  getRecipeById(recipeId: string): Observable<Recipe> {
    const url = `${this.API_BASE_URL}/api/recipe-${this.STUDENT_ID}/${recipeId}`;
    
    return this.http.get<Recipe>(url).pipe(
      map(recipe => {
        this.isLoading.set(false);
        this.errorMessage.set('');
        return recipe;
      }),
      catchError(error => {
        console.error('Error getting recipe by ID:', error);
        this.isLoading.set(false);
        this.errorMessage.set('Failed to load recipe. Please try again.');
        throw error;
      })
    );
  }

  /**
   * Create new recipe
   */
  createRecipe(recipeData: RecipeCreation): Observable<RecipeResponse> {
    const url = `${this.API_BASE_URL}/api/add-recipe-${this.STUDENT_ID}`;
    
    return this.http.post<RecipeResponse>(url, recipeData).pipe(
      map(response => {
        if (response.success && response.recipe) {
          // Add new recipe to the list
          const currentRecipes = this.recipesSubject.value;
          this.recipesSubject.next([...currentRecipes, response.recipe]);
        }
        this.isLoading.set(false);
        this.errorMessage.set('');
        return response;
      }),
      catchError(error => {
        console.error('Error creating recipe:', error);
        this.isLoading.set(false);
        this.errorMessage.set('Failed to create recipe. Please try again.');
        return of({
          success: false,
          message: error.error?.message || 'Failed to create recipe. Please try again.'
        });
      })
    );
  }

  /**
   * Update recipe
   */
  updateRecipe(recipeId: string, recipeData: RecipeUpdate): Observable<RecipeResponse> {
    const url = `${this.API_BASE_URL}/edit-recipe-${this.STUDENT_ID}/${recipeId}`;
    
    return this.http.post<RecipeResponse>(url, recipeData).pipe(
      map(response => {
        if (response.success && response.recipe) {
          // Update recipe in the list
          const currentRecipes = this.recipesSubject.value;
          const updatedRecipes = currentRecipes.map(recipe => 
            recipe.recipeId === recipeId ? response.recipe! : recipe
          );
          this.recipesSubject.next(updatedRecipes);
        }
        this.isLoading.set(false);
        this.errorMessage.set('');
        return response;
      }),
      catchError(error => {
        console.error('Error updating recipe:', error);
        this.isLoading.set(false);
        this.errorMessage.set('Failed to update recipe. Please try again.');
        return of({
          success: false,
          message: error.error?.message || 'Failed to update recipe. Please try again.'
        });
      })
    );
  }

  /**
   * Delete recipe
   */
  deleteRecipe(recipeId: string): Observable<RecipeResponse> {
    const url = `${this.API_BASE_URL}/api/delete-recipe-${this.STUDENT_ID}`;
    
    return this.http.post<RecipeResponse>(url, { recipeId }).pipe(
      map(response => {
        if (response.success) {
          // Remove recipe from the list
          const currentRecipes = this.recipesSubject.value;
          const filteredRecipes = currentRecipes.filter(recipe => recipe.recipeId !== recipeId);
          this.recipesSubject.next(filteredRecipes);
        }
        this.isLoading.set(false);
        this.errorMessage.set('');
        return response;
      }),
      catchError(error => {
        console.error('Error deleting recipe:', error);
        this.isLoading.set(false);
        this.errorMessage.set('Failed to delete recipe. Please try again.');
        return of({
          success: false,
          message: error.error?.message || 'Failed to delete recipe. Please try again.'
        });
      })
    );
  }

  /**
   * Validatation
   */
  validateRecipe(recipeData: RecipeCreation): RecipeValidation {
    const errors: string[] = [];
    
    // Title validation
    if (!recipeData.title || recipeData.title.trim() === '') {
      errors.push('Recipe title is required');
    } else if (recipeData.title.length < 3) {
      errors.push('Recipe title must be at least 3 characters long');
    } else if (recipeData.title.length > 100) {
      errors.push('Recipe title must not exceed 100 characters');
    }
    
    // Chef name validation
    if (!recipeData.chef || recipeData.chef.trim() === '') {
      errors.push('Chef name is required');
    } else if (recipeData.chef.length < 2) {
      errors.push('Chef name must be at least 2 characters long');
    } else if (recipeData.chef.length > 50) {
      errors.push('Chef name must not exceed 50 characters');
    } else if (!/^[a-zA-Z\s\-']+$/.test(recipeData.chef)) {
      errors.push('Chef name can only contain letters, spaces, hyphens, and apostrophes');
    }
    
    // Ingredients validation
    if (!recipeData.ingredients || recipeData.ingredients.length === 0) {
      errors.push('At least one ingredient is required');
    } else if (recipeData.ingredients.length > 20) {
      errors.push('Maximum 20 ingredients allowed');
    } else {
      const emptyIngredients = recipeData.ingredients.filter(ingredient => !ingredient.trim());
      if (emptyIngredients.length > 0) {
        errors.push('All ingredients must have content');
      }
    }
    
    // Instructions validation
    if (!recipeData.instructions || recipeData.instructions.length === 0) {
      errors.push('At least one instruction is required');
    } else if (recipeData.instructions.length > 15) {
      errors.push('Maximum 15 instructions allowed');
    } else {
      const emptyInstructions = recipeData.instructions.filter(instruction => !instruction.trim());
      if (emptyInstructions.length > 0) {
        errors.push('All instructions must have content');
      }
    }
    
    // Prep time validation
    if (!recipeData.prepTime || recipeData.prepTime < 1) {
      errors.push('Prep time must be at least 1 minute');
    } else if (recipeData.prepTime > 480) {
      errors.push('Prep time must not exceed 480 minutes');
    }
    
    // Servings validation
    if (!recipeData.servings || recipeData.servings < 1) {
      errors.push('Servings must be at least 1');
    } else if (recipeData.servings > 20) {
      errors.push('Servings must not exceed 20');
    }
    
    return {
      isValid: errors.length === 0,
      errors: errors
    };
  }

  /**
   * Get meal types
   */
  getMealTypes(): string[] {
    return ['Breakfast', 'Lunch', 'Dinner', 'Snack'];
  }

  /**
   * Get cuisine types
   */
  getCuisineTypes(): string[] {
    return ['Italian', 'Asian', 'Mexican', 'American', 'French', 'Indian', 'Mediterranean', 'Other'];
  }

  /**
   * Get difficulty levels
   */
  getDifficultyLevels(): string[] {
    return ['Easy', 'Medium', 'Hard'];
  }

  /**
   * Refresh recipes list
   */
  refreshRecipes(): void {
    this.isLoading.set(true);
    this.getRecipes().subscribe();
  }

  /**
   * Get recipe summary to display
   */
  getRecipeSummary(recipe: Recipe): RecipeSummary {
    return {
      recipeId: recipe.recipeId,
      userId: recipe.userId,
      title: recipe.title,
      chef: recipe.chef,
      mealType: recipe.mealType,
      cuisineType: recipe.cuisineType,
      prepTime: recipe.prepTime,
      difficulty: recipe.difficulty,
      servings: recipe.servings,
      ingredientCount: recipe.ingredients.length,
      instructionCount: recipe.instructions.length,
      createdDate: recipe.createdDate
    };
  }
}
