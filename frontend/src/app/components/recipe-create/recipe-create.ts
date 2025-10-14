/**
 * Recipe Creation Component
 */

import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { RecipeService } from '../../services/recipe.service';
import { AuthService } from '../../services/auth.service';
import { RecipeCreation, RecipeValidation, IngredientItem, InstructionItem } from '../../models/recipe';

@Component({
  selector: 'app-recipe-create',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './recipe-create.html',
  styleUrl: './recipe-create.css'
})
export class RecipeCreateComponent {

  protected readonly isLoading = signal(false);
  protected readonly errorMessage = signal('');
  protected readonly successMessage = signal('');
  protected readonly validationErrors = signal<string[]>([]);

  // Form group for recipe creation
  protected recipeForm: FormGroup;

  constructor(
    private formBuilder: FormBuilder,
    private recipeService: RecipeService,
    private authService: AuthService,
    private router: Router
  ) {
    this.recipeForm = this.createForm();
  }

  /**
   * Create the reactive form with all validators
   */
  private createForm(): FormGroup {
    // Get current user's fullname for auto-filling chef field
    const currentUser = this.authService.getCurrentUser();
    const chefName = currentUser?.fullname || '';
    
    return this.formBuilder.group({
      title: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
      chef: [chefName, [Validators.required, Validators.minLength(2), Validators.maxLength(50), Validators.pattern(/^[a-zA-Z\s\-']+$/)]],
      ingredients: this.formBuilder.array([
        this.createIngredientControl()
      ], [Validators.required, Validators.minLength(1), Validators.maxLength(20)]),
      instructions: this.formBuilder.array([
        this.createInstructionControl()
      ], [Validators.required, Validators.minLength(1), Validators.maxLength(15)]),
      mealType: ['Dinner', [Validators.required]],
      cuisineType: ['Other', [Validators.required]],
      prepTime: [30, [Validators.required, Validators.min(1), Validators.max(480)]],
      difficulty: ['Medium', [Validators.required]],
      servings: [4, [Validators.required, Validators.min(1), Validators.max(20)]]
    });
  }

  /**
   * Create ingredient form control
   */
  private createIngredientControl(): FormGroup {
    return this.formBuilder.group({
      value: ['', [Validators.required, Validators.minLength(1)]]
    });
  }

  /**
   * Create instruction form control
   */
  private createInstructionControl(): FormGroup {
    return this.formBuilder.group({
      value: ['', [Validators.required, Validators.minLength(1)]]
    });
  }

  /**
   * Get ingredients form array
   */
  protected get ingredientsArray(): FormArray {
    return this.recipeForm.get('ingredients') as FormArray;
  }

  /**
   * Get instructions form array
   */
  protected get instructionsArray(): FormArray {
    return this.recipeForm.get('instructions') as FormArray;
  }

  /**
   * Add new ingredient
   */
  protected addIngredient(): void {
    if (this.ingredientsArray.length < 20) {
      this.ingredientsArray.push(this.createIngredientControl());
    }
  }

  /**
   * Remove ingredient
   */
  protected removeIngredient(index: number): void {
    if (this.ingredientsArray.length > 1) {
      this.ingredientsArray.removeAt(index);
    }
  }

  /**
   * Add new instruction
   */
  protected addInstruction(): void {
    if (this.instructionsArray.length < 15) {
      this.instructionsArray.push(this.createInstructionControl());
    }
  }

  /**
   * Remove instruction
   */
  protected removeInstruction(index: number): void {
    if (this.instructionsArray.length > 1) {
      this.instructionsArray.removeAt(index);
    }
  }

  /**
   * Get meal type options
   */
  protected getMealTypes(): string[] {
    return this.recipeService.getMealTypes();
  }

  /**
   * Get cuisine type options
   */
  protected getCuisineTypes(): string[] {
    return this.recipeService.getCuisineTypes();
  }

  /**
   * Get difficulty levels
   */
  protected getDifficultyLevels(): string[] {
    return this.recipeService.getDifficultyLevels();
  }

  /**
   * Validate form and submit
   */
  protected onSubmit(): void {
    if (this.recipeForm.valid) {
      this.isLoading.set(true);
      this.errorMessage.set('');
      this.successMessage.set('');
      this.validationErrors.set([]);

      // Prepare recipe data
      const recipeData: RecipeCreation = {
        title: this.recipeForm.value.title.trim(),
        chef: this.recipeForm.value.chef.trim(),
        ingredients: this.ingredientsArray.value.map((item: IngredientItem) => item.value.trim()).filter((value: string) => value),
        instructions: this.instructionsArray.value.map((item: InstructionItem) => item.value.trim()).filter((value: string) => value),
        mealType: this.recipeForm.value.mealType,
        cuisineType: this.recipeForm.value.cuisineType,
        prepTime: this.recipeForm.value.prepTime,
        difficulty: this.recipeForm.value.difficulty,
        servings: this.recipeForm.value.servings
      };

      // Additional validation using service
      const validation = this.recipeService.validateRecipe(recipeData);
      if (!validation.isValid) {
        this.isLoading.set(false);
        this.validationErrors.set(validation.errors);
        this.errorMessage.set('Please fix the validation errors below.');
        return;
      }

      // Submit to service
      this.recipeService.createRecipe(recipeData).subscribe({
        next: (response) => {
          this.isLoading.set(false);
          if (response.success) {
            this.successMessage.set('Recipe created successfully! Redirecting to recipe list...');
            setTimeout(() => {
              this.router.navigate(['/recipes']);
            }, 2000);
          } else {
            this.errorMessage.set(response.message);
          }
        },
        error: (error) => {
          this.isLoading.set(false);
          this.errorMessage.set('Failed to create recipe. Please try again.');
          console.error('Recipe creation error:', error);
        }
      });
    } else {
      this.markFormGroupTouched();
      this.errorMessage.set('Please fill in all required fields correctly.');
    }
  }

  /**
   * Mark all form controls as touched to show validation errors
   */
  private markFormGroupTouched(): void {
    Object.keys(this.recipeForm.controls).forEach(key => {
      const control = this.recipeForm.get(key);
      control?.markAsTouched();
      
      if (control instanceof FormArray) {
        control.controls.forEach(arrayControl => {
          if (arrayControl instanceof FormGroup) {
            Object.keys(arrayControl.controls).forEach(arrayKey => {
              arrayControl.get(arrayKey)?.markAsTouched();
            });
          }
        });
      }
    });
  }

  /**
   * Reset form to initial state
   */
  protected resetForm(): void {
    this.recipeForm.reset();
    this.ingredientsArray.clear();
    this.instructionsArray.clear();
    this.ingredientsArray.push(this.createIngredientControl());
    this.instructionsArray.push(this.createInstructionControl());
    this.errorMessage.set('');
    this.successMessage.set('');
    this.validationErrors.set([]);
  }

  /**
   * Navigate back to recipe list
   */
  protected goBack(): void {
    this.router.navigate(['/recipes']);
  }

  /**
   * Navigate to dashboard
   */
  protected goToDashboard(): void {
    this.router.navigate(['/dashboard']);
  }

  /**
   * Get form control error message
   */
  protected getFieldError(fieldName: string): string {
    const control = this.recipeForm.get(fieldName);
    if (control?.errors && control.touched) {
      if (control.errors['required']) return `${fieldName} is required`;
      if (control.errors['minlength']) return `${fieldName} must be at least ${control.errors['minlength'].requiredLength} characters`;
      if (control.errors['maxlength']) return `${fieldName} must not exceed ${control.errors['maxlength'].requiredLength} characters`;
      if (control.errors['min']) return `${fieldName} must be at least ${control.errors['min'].min}`;
      if (control.errors['max']) return `${fieldName} must not exceed ${control.errors['max'].max}`;
      if (control.errors['pattern']) return `${fieldName} contains invalid characters`;
    }
    return '';
  }

  /**
   * Get array field error message
   */
  protected getArrayFieldError(arrayName: string, index: number, fieldName: string): string {
    const array = this.recipeForm.get(arrayName) as FormArray;
    const control = array.at(index).get(fieldName);
    if (control?.errors && control.touched) {
      if (control.errors['required']) return 'This field is required';
    }
    return '';
  }

  /**
   * Check if form has any errors
   */
  protected hasFormErrors(): boolean {
    return !this.recipeForm.valid && this.recipeForm.touched;
  }

  /**
   * Get ingredient count
   */
  protected getIngredientCount(): number {
    return this.ingredientsArray.length;
  }

  /**
   * Get instruction count
   */
  protected getInstructionCount(): number {
    return this.instructionsArray.length;
  }

  /**
   * Check if can add more ingredients
   */
  protected canAddIngredient(): boolean {
    return this.ingredientsArray.length < 20;
  }

  /**
   * Check if can add more instructions
   */
  protected canAddInstruction(): boolean {
    return this.instructionsArray.length < 15;
  }

  /**
   * Check if can remove ingredient
   */
  protected canRemoveIngredient(): boolean {
    return this.ingredientsArray.length > 1;
  }

  /**
   * Check if can remove instruction
   */
  protected canRemoveInstruction(): boolean {
    return this.instructionsArray.length > 1;
  }
}
