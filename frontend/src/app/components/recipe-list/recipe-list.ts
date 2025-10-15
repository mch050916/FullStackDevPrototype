/**
 * Recipe List Component
 * Displays all recipes in a responsive data table with search, filter, and action capabilities
 */

import { Component, OnInit, signal, computed, inject, ViewChild, TemplateRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { RecipeService } from '../../services/recipe.service';
import { Recipe, RecipeSummary } from '../../models/recipe';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-recipe-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './recipe-list.html',
  styleUrl: './recipe-list.css'
})
export class RecipeListComponent implements OnInit {

  // Signals for reactive state management
  protected readonly isLoading = signal(false);
  protected readonly errorMessage = signal('');
  protected readonly searchTerm = signal('');
  protected readonly selectedMealType = signal('');
  protected readonly selectedDifficulty = signal('');
  protected readonly sortBy = signal('createdDate');
  protected readonly sortOrder = signal<'asc' | 'desc'>('desc');
  
  // Local recipes signal to ensure reactivity
  protected readonly recipes = signal<Recipe[]>([]);

  // Computed signals for filtered and sorted recipes
  protected readonly filteredRecipes = computed(() => {
    let recipes = this.recipes();
    console.log('RecipeList: filteredRecipes computed with', recipes.length, 'recipes');
    console.log('RecipeList: Recipe IDs:', recipes.map(r => r.recipeId));
    
    // Apply search filter
    const search = this.searchTerm().toLowerCase();
    if (search) {
      recipes = recipes.filter(recipe => 
        recipe.title.toLowerCase().includes(search) ||
        recipe.chef.toLowerCase().includes(search) ||
        recipe.cuisineType.toLowerCase().includes(search) ||
        recipe.ingredients.some(ingredient => ingredient.toLowerCase().includes(search))
      );
      console.log('RecipeList: After search filter:', recipes.length, 'recipes');
    }
    
    // Apply meal type filter
    const mealType = this.selectedMealType();
    if (mealType) {
      recipes = recipes.filter(recipe => recipe.mealType === mealType);
    }
    
    // Apply difficulty filter
    const difficulty = this.selectedDifficulty();
    if (difficulty) {
      recipes = recipes.filter(recipe => recipe.difficulty === difficulty);
    }
    
    // Apply sorting
    const sortBy = this.sortBy();
    const sortOrder = this.sortOrder();
    
    recipes.sort((a, b) => {
      let aValue: any, bValue: any;
      
      switch (sortBy) {
        case 'title':
          aValue = a.title.toLowerCase();
          bValue = b.title.toLowerCase();
          break;
        case 'chef':
          aValue = a.chef.toLowerCase();
          bValue = b.chef.toLowerCase();
          break;
        case 'prepTime':
          aValue = a.prepTime;
          bValue = b.prepTime;
          break;
        case 'difficulty':
          const difficultyOrder = { 'Easy': 1, 'Medium': 2, 'Hard': 3 };
          aValue = difficultyOrder[a.difficulty as keyof typeof difficultyOrder];
          bValue = difficultyOrder[b.difficulty as keyof typeof difficultyOrder];
          break;
        case 'createdDate':
        default:
          aValue = new Date(a.createdDate).getTime();
          bValue = new Date(b.createdDate).getTime();
          break;
      }
      
      if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });
    
    console.log('RecipeList: Final filtered recipes:', recipes.length, 'recipes');
    return recipes;
  });

  protected readonly totalRecipes = computed(() => this.recipes().length);
  protected readonly filteredCount = computed(() => this.filteredRecipes().length);

  // Injected services
  private modalService = inject(NgbModal);
  
  // Template references
  @ViewChild('deleteConfirmationTemplate', { static: true }) deleteConfirmationTemplate!: TemplateRef<any>;
  
  // Current recipe being deleted
  protected currentDeleteRecipe: Recipe | null = null;

  constructor(
    private recipeService: RecipeService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadRecipes();
    
    // Subscribe to recipe changes to ensure reactive updates
    this.recipeService.getRecipes().subscribe({
      next: (recipes) => {
        console.log('RecipeList: ngOnInit subscription received', recipes.length, 'recipes');
        this.recipes.set(recipes); 
      },
      error: (error) => {
        console.error('RecipeList: ngOnInit subscription error:', error);
      }
    });
  }

  /**
   * Load recipes from the service
   */
  private loadRecipes(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');
    
    // Force refresh recipes from API
    this.recipeService.refreshRecipes();
    
    // Subscribe to recipe changes
    this.recipeService.getRecipes().subscribe({
      next: (recipes) => {
        this.isLoading.set(false);
        this.errorMessage.set('');
        console.log('Recipe list loaded:', recipes.length, 'recipes');
        this.recipes.set(recipes); // Update local signal to trigger computed signals
      },
      error: (error) => {
        this.isLoading.set(false);
        this.errorMessage.set('Failed to load recipes. Please try again.');
        console.error('Recipe list load error:', error);
      }
    });
  }

  /**
   * Refresh recipes list
   */
  protected refreshRecipes(): void {
    this.recipeService.refreshRecipes();
  }

  /**
   * Navigate to recipe detail view
   */
  protected viewRecipe(recipeId: string): void {
    this.router.navigate(['/recipes', recipeId]);
  }

  /**
   * Navigate to recipe edit form
   */
  protected editRecipe(recipeId: string): void {
    this.router.navigate(['/recipes', recipeId, 'edit']);
  }

  /**
   * Navigate to add recipe form
   */
  protected addRecipe(): void {
    this.router.navigate(['/recipes/add']);
  }

  /**
   * Navigate back to dashboard
   */
  protected goToDashboard(): void {
    this.router.navigate(['/dashboard']);
  }

  /**
   * Update search term
   */
  protected onSearchChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.searchTerm.set(target.value);
  }

  /**
   * Update meal type filter
   */
  protected onMealTypeChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this.selectedMealType.set(target.value);
  }

  /**
   * Update difficulty filter
   */
  protected onDifficultyChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this.selectedDifficulty.set(target.value);
  }

  /**
   * Update sort criteria
   */
  protected onSortChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this.sortBy.set(target.value);
  }

  /**
   * Toggle sort order
   */
  protected toggleSortOrder(): void {
    this.sortOrder.set(this.sortOrder() === 'asc' ? 'desc' : 'asc');
  }

  /**
   * Clear all filters
   */
  protected clearFilters(): void {
    this.searchTerm.set('');
    this.selectedMealType.set('');
    this.selectedDifficulty.set('');
    this.sortBy.set('createdDate');
    this.sortOrder.set('desc');
  }

  /**
   * Get meal type options
   */
  protected getMealTypes(): string[] {
    return this.recipeService.getMealTypes();
  }

  /**
   * Get difficulty options
   */
  protected getDifficultyLevels(): string[] {
    return this.recipeService.getDifficultyLevels();
  }

  /**
   * Format prep time for display
   */
  protected formatPrepTime(minutes: number): string {
    if (minutes < 60) {
      return `${minutes}m`;
    } else {
      const hours = Math.floor(minutes / 60);
      const remainingMinutes = minutes % 60;
      return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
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
   * Format date for display
   */
  protected formatDate(date: Date): string {
    return new Date(date).toLocaleDateString();
  }

  /**
   * Get count of dinner recipes
   */
  protected getDinnerRecipeCount(): number {
    return this.filteredRecipes().filter(r => r.mealType === 'Dinner').length;
  }

  /**
   * Get count of easy recipes
   */
  protected getEasyRecipeCount(): number {
    return this.filteredRecipes().filter(r => r.difficulty === 'Easy').length;
  }


  /**
   * Open delete confirmation modal
   */
  protected openDeleteModal(recipe: Recipe): void {
    this.currentDeleteRecipe = recipe;
    
    const modalRef = this.modalService.open(this.deleteConfirmationTemplate, {
      ariaLabelledBy: 'modal-basic-title',
      backdrop: 'static',
      keyboard: false
    });

    modalRef.result.then((result) => {
      if (result === 'delete' && this.currentDeleteRecipe) {
        this.deleteRecipe(this.currentDeleteRecipe);
      }
      this.currentDeleteRecipe = null;
    }).catch((error) => {
      console.log('Delete modal dismissed:', error);
      this.currentDeleteRecipe = null;
    });
  }

  /**
   * Delete recipe after confirmation
   */
  private deleteRecipe(recipe: Recipe): void {
    this.recipeService.deleteRecipe(recipe.recipeId).subscribe({
      next: (response) => {
        if (response.success) {
          this.loadRecipes(); 
        } else {
          this.errorMessage.set(response.message || 'Failed to delete recipe');
        }
      },
      error: (error) => {
        this.errorMessage.set(error.message || 'Failed to delete recipe. Please try again.');
      }
    });
  }
}
