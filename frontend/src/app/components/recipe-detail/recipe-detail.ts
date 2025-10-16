/**
 * Recipe Detail Component
 */

import { Component, OnInit, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { RecipeService } from '../../services/recipe.service';
import { AuthService } from '../../services/auth.service';
import { TranslationService } from '../../services/translation.service';
import { Recipe, RecipeUpdate } from '../../models/recipe';
import { LanguageSelectorComponent } from '../language-selector/language-selector';

@Component({
  selector: 'app-recipe-detail',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, LanguageSelectorComponent],
  templateUrl: './recipe-detail.html',
  styleUrl: './recipe-detail.css'
})
export class RecipeDetailComponent implements OnInit {

  protected readonly isLoading = signal(false);
  protected readonly errorMessage = signal('');
  protected readonly recipe = signal<Recipe | null>(null);
  protected readonly isEditing = signal(false);
  protected readonly isSaving = signal(false);
  protected readonly successMessage = signal('');
  
  // Translation-related signals
  protected readonly isTranslating = signal(false);
  protected readonly translationError = signal('');
  protected readonly translatedInstructions = signal<string>('');
  protected readonly translatedIngredients = signal<string[]>([]);
  protected readonly showTranslation = signal(false);

  // Form for editing
  recipeForm: FormGroup;

  // Computed signals for derived data
  protected readonly recipeId = computed(() => this.route.snapshot.paramMap.get('id'));
  protected readonly hasRecipe = computed(() => this.recipe() !== null);

  // Injected services
  private formBuilder = inject(FormBuilder);
  private authService = inject(AuthService);
  private translationService = inject(TranslationService);

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private recipeService: RecipeService
  ) {
    this.recipeForm = this.createForm();
  }

  ngOnInit(): void {
    const recipeId = this.recipeId();
    if (recipeId) {
      this.loadRecipe(recipeId);
    } else {
      this.errorMessage.set('Recipe ID not provided');
    }
  }

  /**
   * Load recipe by ID
   */
  private loadRecipe(recipeId: string): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.recipeService.getRecipeById(recipeId).subscribe({
      next: (recipe) => {
        this.recipe.set(recipe);
        this.isLoading.set(false);
        this.errorMessage.set('');
      },
      error: (error) => {
        this.isLoading.set(false);
        this.errorMessage.set('Failed to load recipe. Please try again.');
        console.error('Recipe detail load error:', error);
      }
    });
  }

  /**
   * Navigate back to recipe list
   */
  protected goBack(): void {
    this.router.navigate(['/recipes']);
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
   * Toggle edit mode
   */
  protected editRecipe(): void {
    if (this.isEditing()) {
      this.cancelEdit();
    } else {
      this.startEdit();
    }
  }

  /**
   * Start editing mode
   */
  private startEdit(): void {
    const currentRecipe = this.recipe();
    if (!currentRecipe) return;

    this.isEditing.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');
    this.populateForm(currentRecipe);
  }

  /**
   * Cancel editing mode
   */
  private cancelEdit(): void {
    this.isEditing.set(false);
    this.errorMessage.set('');
    this.successMessage.set('');
  }

  /**
   * Populate form with recipe data
   */
  private populateForm(recipe: Recipe): void {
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
   * Save recipe changes
   */
  protected saveRecipe(): void {
    if (this.recipeForm.valid) {
      this.isSaving.set(true);
      this.errorMessage.set('');
      this.successMessage.set('');

      const currentRecipe = this.recipe();
      if (!currentRecipe) {
        this.errorMessage.set('No recipe data available for update');
        this.isSaving.set(false);
        return;
      }

      const recipeData: RecipeUpdate = {
        recipeId: currentRecipe.recipeId,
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

      this.recipeService.updateRecipe(currentRecipe.recipeId, recipeData).subscribe({
        next: (response) => {
          this.isSaving.set(false);
          if (response.success && response.recipe) {
            this.successMessage.set('Recipe updated successfully!');
            this.recipe.set(response.recipe);
            this.isEditing.set(false);
          } else {
            this.errorMessage.set(response.message || 'Failed to update recipe');
          }
        },
        error: (error) => {
          this.isSaving.set(false);
          this.errorMessage.set(error.message || 'Failed to update recipe. Please try again.');
        }
      });
    } else {
      this.errorMessage.set('Please fill in all required fields correctly');
    }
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

  /**
   * Delete recipe with confirmation
   */
  protected deleteRecipe(): void {
    const currentRecipe = this.recipe();
    if (!currentRecipe) return;

    const confirmed = confirm(`Are you sure you want to delete "${currentRecipe.title}"? This action cannot be undone.`);
    
    if (confirmed) {
      this.isLoading.set(true);
      this.recipeService.deleteRecipe(currentRecipe.recipeId).subscribe({
        next: (response) => {
          this.isLoading.set(false);
          if (response.success) {
            // Navigate back to recipe list after successful deletion
            this.router.navigate(['/recipes']);
          } else {
            this.errorMessage.set(response.message);
          }
        },
        error: (error) => {
          this.isLoading.set(false);
          this.errorMessage.set('Failed to delete recipe. Please try again.');
          console.error('Recipe deletion error:', error);
        }
      });
    }
  }

  /**
   * Navigate to dashboard
   */
  protected goToDashboard(): void {
    this.router.navigate(['/dashboard']);
  }

  /**
   * Format prep time for display
   */
  protected formatPrepTime(minutes: number): string {
    if (minutes < 60) {
      return `${minutes} minutes`;
    } else {
      const hours = Math.floor(minutes / 60);
      const remainingMinutes = minutes % 60;
      if (remainingMinutes === 0) {
        return `${hours} hour${hours > 1 ? 's' : ''}`;
      } else {
        return `${hours} hour${hours > 1 ? 's' : ''} ${remainingMinutes} minute${remainingMinutes > 1 ? 's' : ''}`;
      }
    }
  }

  /**
   * Get difficulty badge class
   */
  protected getDifficultyBadgeClass(difficulty: string): string {
    switch (difficulty) {
      case 'Easy': return 'badge bg-success';
      case 'Medium': return 'badge bg-warning';
      case 'Hard': return 'badge bg-danger';
      default: return 'badge bg-secondary';
    }
  }

  /**
   * Get meal type badge class
   */
  protected getMealTypeBadgeClass(mealType: string): string {
    switch (mealType) {
      case 'Breakfast': return 'badge bg-primary';
      case 'Lunch': return 'badge bg-info';
      case 'Dinner': return 'badge bg-dark';
      case 'Snack': return 'badge bg-secondary';
      default: return 'badge bg-secondary';
    }
  }

  /**
   * Get cuisine type badge class
   */
  protected getCuisineTypeBadgeClass(cuisineType: string): string {
    switch (cuisineType) {
      case 'Italian': return 'badge bg-success';
      case 'Asian': return 'badge bg-warning';
      case 'Mexican': return 'badge bg-danger';
      case 'American': return 'badge bg-primary';
      case 'French': return 'badge bg-info';
      case 'Indian': return 'badge bg-dark';
      case 'Mediterranean': return 'badge bg-secondary';
      case 'Other': return 'badge bg-light text-dark';
      default: return 'badge bg-secondary';
    }
  }

  /**
   * Format date for display
   */
  protected formatDate(date: Date | null | undefined): string {
    if (!date) return 'Not available';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  /**
   * Format date and time for display
   */
  protected formatDateTime(date: Date | null | undefined): string {
    if (!date) return 'Not available';
    return new Date(date).toLocaleString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  /**
   * Get ingredient count
   */
  protected getIngredientCount(): number {
    return this.recipe()?.ingredients.length || 0;
  }

  /**
   * Get instruction count
   */
  protected getInstructionCount(): number {
    return this.recipe()?.instructions.length || 0;
  }

  /**
   * Get estimated cooking time (prep time + 20% time buffer)
   */
  protected getEstimatedCookingTime(): number {
    const prepTime = this.recipe()?.prepTime || 0;
    return Math.round(prepTime * 1.2);
  }

  /**
   * Format estimated cooking time
   */
  protected formatEstimatedCookingTime(): string {
    return this.formatPrepTime(this.getEstimatedCookingTime());
  }

  /**
   * Get difficulty description
   */
  protected getDifficultyDescription(difficulty: string): string {
    switch (difficulty) {
      case 'Easy': return 'Perfect for beginners - simple techniques and common ingredients';
      case 'Medium': return 'Some cooking experience helpful - moderate techniques required';
      case 'Hard': return 'Advanced cooking skills needed - complex techniques and timing';
      default: return 'Difficulty level not specified';
    }
  }

  /**
   * Get meal type description
   */
  protected getMealTypeDescription(mealType: string): string {
    switch (mealType) {
      case 'Breakfast': return 'Start your day with this delicious morning meal';
      case 'Lunch': return 'Perfect for a midday meal or light dinner';
      case 'Dinner': return 'Ideal for the main evening meal';
      case 'Snack': return 'Great for between meals or light bites';
      default: return 'Meal type not specified';
    }
  }

  /**
   * Get cuisine type description
   */
  protected getCuisineTypeDescription(cuisineType: string): string {
    switch (cuisineType) {
      case 'Italian': return 'Traditional Italian flavors and techniques';
      case 'Asian': return 'Inspired by Asian culinary traditions';
      case 'Mexican': return 'Authentic Mexican flavors and spices';
      case 'American': return 'Classic American comfort food';
      case 'French': return 'Elegant French cooking techniques';
      case 'Indian': return 'Rich Indian spices and flavors';
      case 'Mediterranean': return 'Fresh Mediterranean ingredients and style';
      case 'Other': return 'Unique culinary style and flavors';
      default: return 'Cuisine type not specified';
    }
  }

  // Translation methods
  
  /**
   * Translate recipe instructions
   */
  protected translateInstructions(targetLanguage: string): void {
    const currentRecipe = this.recipe();
    if (!currentRecipe || !currentRecipe.instructions || currentRecipe.instructions.length === 0) {
      return;
    }

    this.isTranslating.set(true);
    this.translationError.set('');

    // Join instructions into a single string for translation
    const instructionsText = currentRecipe.instructions.join('\n\n');
    this.translationService.translateRecipe(instructionsText, targetLanguage)
      .subscribe({
        next: (response) => {
          this.isTranslating.set(false);
          if (response.success) {
            this.translatedInstructions.set(response.translatedText);
            this.showTranslation.set(true);
          } else {
            this.translationError.set(response.error || 'Translation failed');
          }
        },
        error: (error) => {
          this.isTranslating.set(false);
          this.translationError.set('Translation service temporarily unavailable');
          console.error('Translation error:', error);
        }
      });
  }

  /**
   * Translate recipe ingredients
   */
  protected translateIngredients(targetLanguage: string): void {
    const currentRecipe = this.recipe();
    if (!currentRecipe || !currentRecipe.ingredients || currentRecipe.ingredients.length === 0) {
      return;
    }

    this.isTranslating.set(true);
    this.translationError.set('');

    this.translationService.translateIngredients(currentRecipe.ingredients, targetLanguage)
      .subscribe({
        next: (response) => {
          this.isTranslating.set(false);
          if (response.success) {
            this.translatedIngredients.set(response.translatedIngredients);
            this.showTranslation.set(true);
          } else {
            this.translationError.set(response.error || 'Ingredients translation failed');
          }
        },
        error: (error) => {
          this.isTranslating.set(false);
          this.translationError.set('Ingredients translation service temporarily unavailable');
          console.error('Ingredients translation error:', error);
        }
      });
  }

  /**
   * Translate both instructions and ingredients
   */
  protected translateRecipe(targetLanguage: string): void {
    this.translateInstructions(targetLanguage);
    this.translateIngredients(targetLanguage);
  }

  /**
   * Hide translation and show original text
   */
  protected hideTranslation(): void {
    this.showTranslation.set(false);
    this.translatedInstructions.set('');
    this.translatedIngredients.set([]);
    this.translationError.set('');
  }

  /**
   * Get display instructions (translated or original)
   */
  protected getDisplayInstructions(): string {
    if (this.showTranslation() && this.translatedInstructions()) {
      return this.translatedInstructions();
    }
    
    const currentRecipe = this.recipe();
    if (currentRecipe && currentRecipe.instructions) {
      return currentRecipe.instructions.join('\n\n');
    }
    
    return '';
  }

  /**
   * Get display ingredients (translated or original)
   */
  protected getDisplayIngredients(): string[] {
    return this.showTranslation() && this.translatedIngredients().length > 0
      ? this.translatedIngredients()
      : this.recipe()?.ingredients || [];
  }
}
