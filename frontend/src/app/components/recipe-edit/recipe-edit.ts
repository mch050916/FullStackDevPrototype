/**
 * Recipe Edit Component
 * Handles editing existing recipes with form validation
 */

import { Component, inject, signal, output } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RecipeService } from '../../services/recipe.service';
import { AuthService } from '../../services/auth.service';
import { Recipe, RecipeUpdate } from '../../models/recipe';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-recipe-edit',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './recipe-edit.html',
  styleUrl: './recipe-edit.css'
})
export class RecipeEditComponent {
  // Input properties - using regular input for modal usage
  recipe: Recipe | null = null;
  
  // Output events
  recipeUpdated = output<Recipe>();
  
  // Form and state
  recipeForm: FormGroup;
  isLoading = signal(false);
  errorMessage = signal('');
  successMessage = signal('');

  // Injected services
  private formBuilder = inject(FormBuilder);
  private recipeService = inject(RecipeService);
  private authService = inject(AuthService);
  private activeModal = inject(NgbActiveModal);

  constructor() {
    this.recipeForm = this.createForm();
  }

  ngOnInit() {
    // Populate form with existing recipe data
    if (this.recipe) {
      this.populateForm();
    } else {
      // If recipe is not set yet, wait a bit and try again
      setTimeout(() => {
        if (this.recipe) {
          this.populateForm();
        }
      }, 100);
    }
  }

  /**
   * Create the reactive form with validation
   */
  private createForm(): FormGroup {
    const currentUser = this.authService.currentUser();
    const chefName = currentUser?.fullname || '';
    
    return this.formBuilder.group({
      title: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
      chef: [chefName, [Validators.required, Validators.minLength(2), Validators.maxLength(50), Validators.pattern(/^[a-zA-Z\s\-']+$/)]],
      ingredients: this.formBuilder.array([]),
      instructions: this.formBuilder.array([]),
      mealType: ['', Validators.required],
      cuisineType: ['', Validators.required],
      prepTime: [0, [Validators.required, Validators.min(1), Validators.max(480)]],
      difficulty: ['', Validators.required],
      servings: [1, [Validators.required, Validators.min(1), Validators.max(20)]]
    });
  }

  /**
   * Populate form with existing recipe data
   */
  private populateForm(): void {
    if (!this.recipe) {
      console.error('No recipe data provided to edit component');
      return;
    }
    
    const recipe = this.recipe;
    
    this.recipeForm.patchValue({
      title: recipe.title,
      chef: recipe.chef,
      mealType: recipe.mealType,
      cuisineType: recipe.cuisineType,
      prepTime: recipe.prepTime,
      difficulty: recipe.difficulty,
      servings: recipe.servings
    });

    // Clear existing arrays
    this.clearFormArrays();
    
    // Add ingredients
    recipe.ingredients.forEach(ingredient => {
      this.addIngredient(ingredient);
    });
    
    // Add instructions
    recipe.instructions.forEach(instruction => {
      this.addInstruction(instruction);
    });
  }

  /**
   * Clear form arrays
   */
  private clearFormArrays(): void {
    while (this.ingredients.length !== 0) {
      this.ingredients.removeAt(0);
    }
    while (this.instructions.length !== 0) {
      this.instructions.removeAt(0);
    }
  }

  /**
   * Get ingredients form array
   */
  get ingredients() {
    return this.recipeForm.get('ingredients') as any;
  }

  /**
   * Get instructions form array
   */
  get instructions() {
    return this.recipeForm.get('instructions') as any;
  }

  /**
   * Add new ingredient field
   */
  addIngredient(value: string = ''): void {
    this.ingredients.push(this.formBuilder.control(value, [
      Validators.required,
      Validators.minLength(3),
      Validators.maxLength(100)
    ]));
  }

  /**
   * Remove ingredient field
   */
  removeIngredient(index: number): void {
    if (this.ingredients.length > 1) {
      this.ingredients.removeAt(index);
    }
  }

  /**
   * Add new instruction field
   */
  addInstruction(value: string = ''): void {
    this.instructions.push(this.formBuilder.control(value, [
      Validators.required,
      Validators.minLength(10),
      Validators.maxLength(500)
    ]));
  }

  /**
   * Remove instruction field
   */
  removeInstruction(index: number): void {
    if (this.instructions.length > 1) {
      this.instructions.removeAt(index);
    }
  }

  /**
   * Handle form submission
   */
  onSubmit(): void {
    if (this.recipeForm.valid) {
      this.isLoading.set(true);
      this.errorMessage.set('');
      this.successMessage.set('');

      const recipeData: RecipeUpdate = {
        recipeId: this.recipeForm.value.recipeId,
        title: this.recipeForm.value.title,
        chef: this.recipeForm.value.chef,
        ingredients: this.recipeForm.value.ingredients.filter((ing: string) => ing.trim() !== ''),
        instructions: this.recipeForm.value.instructions.filter((inst: string) => inst.trim() !== ''),
        mealType: this.recipeForm.value.mealType,
        cuisineType: this.recipeForm.value.cuisineType,
        prepTime: this.recipeForm.value.prepTime,
        difficulty: this.recipeForm.value.difficulty,
        servings: this.recipeForm.value.servings
      };

      if (!this.recipe) {
        this.errorMessage.set('No recipe data available for update');
        this.isLoading.set(false);
        return;
      }
      
      this.recipeService.updateRecipe(this.recipe.recipeId, recipeData).subscribe({
        next: (response) => {
          this.isLoading.set(false);
          if (response.success && response.recipe) {
            this.successMessage.set('Recipe updated successfully!');
            this.recipeUpdated.emit(response.recipe);
            // Close modal after a short delay
            setTimeout(() => {
              this.activeModal.close('updated');
            }, 1500);
          } else {
            this.errorMessage.set(response.message || 'Failed to update recipe');
          }
        },
        error: (error) => {
          this.isLoading.set(false);
          this.errorMessage.set(error.message || 'Failed to update recipe. Please try again.');
        }
      });
    } else {
      this.errorMessage.set('Please fill in all required fields correctly');
    }
  }

  /**
   * Close modal without saving
   */
  onCancel(): void {
    this.activeModal.dismiss('cancelled');
  }

  /**
   * Check if form is valid
   */
  isFormValid(): boolean {
    return this.recipeForm.valid;
  }

  /**
   * Get validation status for a specific field
   */
  hasError(fieldName: string, errorType: string): boolean {
    const field = this.recipeForm.get(fieldName);
    return !!(field && field.hasError(errorType) && (field.dirty || field.touched));
  }

  /**
   * Get validation status for array fields
   */
  hasArrayError(arrayName: string, index: number, errorType: string): boolean {
    const array = this.recipeForm.get(arrayName) as any;
    const field = array?.at(index);
    return !!(field && field.hasError(errorType) && (field.dirty || field.touched));
  }
}
