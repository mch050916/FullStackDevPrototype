/**
 * Recipe Service
 */

import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, catchError, map, of } from 'rxjs';
import { Recipe, RecipeCreation, RecipeUpdate, RecipeResponse, RecipeSummary, RecipeValidation, RECIPE_VALIDATION_CONSTRAINTS } from '../models/recipe';
import { AuthService } from './auth.service';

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

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  /**
   * Validate recipe ingredients according to schema requirements
   */
  validateIngredients(ingredients: string[]): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];
    const constraints = RECIPE_VALIDATION_CONSTRAINTS.ingredients;

    // Check minimum count
    if (ingredients.length < constraints.minCount) {
      errors.push(`At least ${constraints.minCount} ingredient is required`);
    }

    // Check maximum count
    if (ingredients.length > constraints.maxCount) {
      errors.push(`Maximum ${constraints.maxCount} ingredients allowed`);
    }

    // Check each ingredient length
    ingredients.forEach((ingredient, index) => {
      if (ingredient.trim().length < constraints.minLength) {
        errors.push(`Ingredient ${index + 1}: Minimum ${constraints.minLength} characters required`);
      }
    });

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Validate recipe instructions according to schema requirements
   */
  validateInstructions(instructions: string[]): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];
    const constraints = RECIPE_VALIDATION_CONSTRAINTS.instructions;

    // Check minimum count
    if (instructions.length < constraints.minCount) {
      errors.push(`At least ${constraints.minCount} instruction step is required`);
    }

    // Check maximum count
    if (instructions.length > constraints.maxCount) {
      errors.push(`Maximum ${constraints.maxCount} instruction steps allowed`);
    }

    // Check each instruction length
    instructions.forEach((instruction, index) => {
      if (instruction.trim().length < constraints.minLength) {
        errors.push(`Instruction ${index + 1}: Minimum ${constraints.minLength} characters required`);
      }
    });

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Validate complete recipe data
   */
  validateRecipe(recipeData: RecipeCreation): RecipeValidation {
    const errors: string[] = [];

    // Validate ingredients
    const ingredientValidation = this.validateIngredients(recipeData.ingredients);
    if (!ingredientValidation.isValid) {
      errors.push(...ingredientValidation.errors);
    }

    // Validate instructions
    const instructionValidation = this.validateInstructions(recipeData.instructions);
    if (!instructionValidation.isValid) {
      errors.push(...instructionValidation.errors);
    }

    // Additional validations
    if (!recipeData.title || recipeData.title.trim().length < 2) {
      errors.push('Recipe title must be at least 2 characters long');
    }

    if (!recipeData.chef || recipeData.chef.trim().length < 2) {
      errors.push('Chef name must be at least 2 characters long');
    }

    if (recipeData.prepTime <= 0) {
      errors.push('Preparation time must be greater than 0');
    }

    if (recipeData.servings <= 0) {
      errors.push('Servings must be greater than 0');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Get test recipes data
   */
  private getTestRecipes(): Recipe[] {
    return [
      {
        recipeId: "R-00001",
        userId: "Cheuk Hin Chester Man-33413126",
        title: "Classic Spaghetti Carbonara",
        chef: "Cheuk Hin Chester Man-33413126",
        ingredients: ["400g spaghetti", "200g pancetta", "4 large eggs", "100g Pecorino Romano", "Black pepper"],
        instructions: ["Boil salted water for pasta", "Cook pancetta until crispy", "Whisk eggs with cheese and pepper", "Combine hot pasta with pancetta", "Add egg mixture off heat and stir"],
        mealType: "Dinner",
        cuisineType: "Italian",
        prepTime: 25,
        difficulty: "Medium",
        servings: 4,
        createdDate: new Date("2025-07-20"),
        updatedAt: new Date("2025-07-20")
      },
      {
        recipeId: "R-00002",
        userId: "Cheuk Hin Chester Man-33413126",
        title: "Avocado Toast Supreme",
        chef: "Cheuk Hin Chester Man-33413126",
        ingredients: ["2 slices sourdough bread", "1 ripe avocado", "1 tomato", "Feta cheese", "Olive oil", "Lemon juice"],
        instructions: ["Toast bread until golden brown", "Mash avocado with lemon juice", "Slice tomato into thin pieces", "Spread avocado mixture on toast", "Top with tomato slices and feta"],
        mealType: "Breakfast",
        cuisineType: "Mediterranean",
        prepTime: 10,
        difficulty: "Easy",
        servings: 2,
        createdDate: new Date("2025-07-21"),
        updatedAt: new Date("2025-07-21")
      },
      {
        recipeId: "R-00003",
        userId: "Cheuk Hin Chester Man-33413126",
        title: "Chicken Stir Fry",
        chef: "Cheuk Hin Chester Man-33413126",
        ingredients: ["2 chicken breasts", "1 broccoli head", "2 carrots", "3 tbsp soy sauce", "3 garlic cloves", "1 inch ginger"],
        instructions: ["Cut chicken into bite-sized pieces", "Chop vegetables into small pieces", "Heat oil in wok over high heat", "Stir-fry chicken until golden brown", "Add vegetables and cook until tender", "Add soy sauce and seasonings to taste"],
        mealType: "Dinner",
        cuisineType: "Asian",
        prepTime: 20,
        difficulty: "Easy",
        servings: 4,
        createdDate: new Date("2025-07-22"),
        updatedAt: new Date("2025-07-22")
      },
      {
        recipeId: "R-00004",
        userId: "Cheuk Hin Chester Man-33413126",
        title: "Greek Salad",
        chef: "Cheuk Hin Chester Man-33413126",
        ingredients: ["1 cucumber", "2 tomatoes", "1 red onion", "100g feta cheese", "1/2 cup olives", "2 tbsp olive oil", "1 tbsp lemon juice"],
        instructions: ["Chop cucumber, tomatoes, and onion into pieces", "Combine all vegetables in large bowl", "Add crumbled feta cheese on top", "Add olives and mix gently", "Drizzle with olive oil and lemon juice", "Season with salt and pepper to taste"],
        mealType: "Lunch",
        cuisineType: "Mediterranean",
        prepTime: 15,
        difficulty: "Easy",
        servings: 4,
        createdDate: new Date("2025-07-23"),
        updatedAt: new Date("2025-07-23")
      },
      {
        recipeId: "R-00005",
        userId: "Cheuk Hin Chester Man-33413126",
        title: "Chocolate Chip Cookies",
        chef: "Cheuk Hin Chester Man-33413126",
        ingredients: ["2 cups flour", "1/2 tsp baking soda", "1/2 tsp salt", "3/4 cup butter", "1 cup brown sugar", "1/2 cup white sugar", "1 tsp vanilla", "1 egg", "1 egg yolk", "2 cups chocolate chips"],
        instructions: ["Preheat oven to 325°F and prepare baking sheets", "Sift flour, baking soda, and salt together", "Cream butter and sugars until light and fluffy", "Beat in vanilla extract and eggs one at a time", "Mix in flour mixture gradually until combined", "Stir in chocolate chips until evenly distributed", "Drop rounded tablespoons onto prepared baking sheets", "Bake for 15-17 minutes until golden brown"],
        mealType: "Snack",
        cuisineType: "American",
        prepTime: 30,
        difficulty: "Medium",
        servings: 24,
        createdDate: new Date("2025-07-24"),
        updatedAt: new Date("2025-07-24")
      }
    ];
  }

  /**
   * Get all recipes for the current user
   */
  getRecipes(): Observable<Recipe[]> {
    // For now, return test data from sampleData
    const testRecipes = this.getTestRecipes();

    this.recipesSubject.next(testRecipes);
    this.isLoading.set(false);
    this.errorMessage.set('');
    
    return of(testRecipes);
  }

  /**
   * Get recipe by ID
   */
  getRecipeById(recipeId: string): Observable<Recipe> {
    // For now, return test data from sampleData
    const testRecipes = this.getTestRecipes();

    const recipe = testRecipes.find(r => r.recipeId === recipeId);
    if (recipe) {
      this.isLoading.set(false);
      this.errorMessage.set('');
      return of(recipe);
    } else {
      this.isLoading.set(false);
      this.errorMessage.set('Recipe not found.');
      throw new Error('Recipe not found');
    }
  }

  /**
   * Create new recipe
   */
  createRecipe(recipeData: RecipeCreation): Observable<RecipeResponse> {
    // For now, simulate creation with test data
    this.isLoading.set(true);
    
    // Validate the recipe data
    const validation = this.validateRecipe(recipeData);
    if (!validation.isValid) {
      this.isLoading.set(false);
      this.errorMessage.set('Validation failed: ' + validation.errors.join(', '));
      return of({
        success: false,
        message: 'Validation failed: ' + validation.errors.join(', ')
      });
    }

    // Generate new recipe ID
    const currentRecipes = this.recipesSubject.value;
    const nextId = currentRecipes.length + 1;
    const newRecipeId = `R-${nextId.toString().padStart(5, '0')}`;

    // Get current user ID
    const currentUserId = this.authService.getCurrentUserId();
    if (!currentUserId) {
      this.isLoading.set(false);
      this.errorMessage.set('User not authenticated');
      return of({
        success: false,
        message: 'User not authenticated'
      });
    }

    // Create new recipe
    const newRecipe: Recipe = {
      recipeId: newRecipeId,
      userId: currentUserId,
      ...recipeData,
      createdDate: new Date(),
      updatedAt: new Date()
    };

    // Add to recipes list
    this.recipesSubject.next([...currentRecipes, newRecipe]);

    this.isLoading.set(false);
    this.errorMessage.set('');
    
    return of({
      success: true,
      message: 'Recipe created successfully!',
      recipe: newRecipe
    });
  }

  /**
   * Update recipe
   */
  updateRecipe(recipeId: string, recipeData: RecipeUpdate): Observable<RecipeResponse> {
    // For now, simulate update with test data
    this.isLoading.set(true);
    
    // Validate the update data
    const validation = this.validateRecipe(recipeData as RecipeCreation);
    if (!validation.isValid) {
      this.isLoading.set(false);
      this.errorMessage.set('Validation failed: ' + validation.errors.join(', '));
      return of({
        success: false,
        message: 'Validation failed: ' + validation.errors.join(', ')
      });
    }

    // Simulate successful update
    const currentRecipes = this.recipesSubject.value;
    const recipeIndex = currentRecipes.findIndex(recipe => recipe.recipeId === recipeId);
    
    if (recipeIndex === -1) {
      this.isLoading.set(false);
      this.errorMessage.set('Recipe not found');
      return of({
        success: false,
        message: 'Recipe not found'
      });
    }

    // Update the recipe
    const updatedRecipe: Recipe = {
      ...currentRecipes[recipeIndex],
      ...recipeData,
      updatedAt: new Date()
    };

    const updatedRecipes = [...currentRecipes];
    updatedRecipes[recipeIndex] = updatedRecipe;
    this.recipesSubject.next(updatedRecipes);

    this.isLoading.set(false);
    this.errorMessage.set('');
    
    return of({
      success: true,
      message: 'Recipe updated successfully!',
      recipe: updatedRecipe
    });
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
