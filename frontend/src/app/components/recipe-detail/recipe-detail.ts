/**
 * Recipe Detail Component
 */

import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { RecipeService } from '../../services/recipe.service';
import { Recipe } from '../../models/recipe';

@Component({
  selector: 'app-recipe-detail',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './recipe-detail.html',
  styleUrl: './recipe-detail.css'
})
export class RecipeDetailComponent implements OnInit {

  protected readonly isLoading = signal(false);
  protected readonly errorMessage = signal('');
  protected readonly recipe = signal<Recipe | null>(null);

  // Computed signals for derived data
  protected readonly recipeId = computed(() => this.route.snapshot.paramMap.get('id'));
  protected readonly hasRecipe = computed(() => this.recipe() !== null);

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private recipeService: RecipeService
  ) {}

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
   * Navigate to edit recipe form
   */
  protected editRecipe(): void {
    const recipeId = this.recipeId();
    if (recipeId) {
      this.router.navigate(['/recipes', recipeId, 'edit']);
    }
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
}
