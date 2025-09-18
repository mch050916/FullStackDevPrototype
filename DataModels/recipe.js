/**
 * This is the recipe entity 
 * A recipe entity includes title, chef, ingredients, instructions, mealType, cuisineType, prepTime, difficulty, servings
 */

class Recipe {
    constructor(title, chef, ingredients, instructions, mealType, cuisineType, prepTime, difficulty, servings){
        this.recipeId = this.generateRecipeId();
        this.title = title;
        this.chef = chef;
        this.ingredients = ingredients;
        this.instructions = instructions;
        this.mealType = mealType;
        this.cuisineType = cuisineType;
        this.prepTime = prepTime;
        this.difficulty = difficulty;
        this.servings = servings;
        this.createdDate = this.getCurrentDate();

        // Validate the data
        this.validate();
    }

    // Generate recipe ID
    generateRecipeId() {
        return 'R-00000';
    }

    // Get current date
    getCurrentDate() {
        const today = new Date();
        return today.toISOString().split('T')[0];
    }

    validate() {
        const errors = [];

        // Check if title is empty
        if (!this.title || this.title.trim() === '') {
            errors.push('Recipe title is required');
        }

        // Check if chef is empty
        if (!this.chef || this.chef.trim() === '') {
            errors.push('Chef name is required');
        }

        // Check if ingredients array exists and has items
        if (!this.ingredients || this.ingredients.length === 0) {
            errors.push('At least one ingredient is required');
        }

        // Check if instructions array exists and has items
        if (!this.instructions || this.instructions.length === 0) {
            errors.push('At least one instruction is required');
        }

        // Check meal type
        const validMealTypes = ['Dinner', 'Breakfast', 'Lunch', 'Snack'];
        if (!validMealTypes.includes(this.mealType)) {
            errors.push('Meal type must be Dinner, Breakfast, Lunch, or Snack');
        }

        // Check cuisine type
        if (!this.cuisineType || this.cuisineType.trim() === '') {
            errors.push('Cuisine type is required');
        }

        // Check prep time
        if (!this.prepTime || this.prepTime <= 0) {
            errors.push('Prep time must be greater than 0');
        }

        // Check difficulty
        const validDifficulties = ['Easy', 'Medium', 'Hard'];
        if (!validDifficulties.includes(this.difficulty)) {
            errors.push('Difficulty must be Easy, Medium, or Hard');
        }

        // Check servings
        if (!this.servings || this.servings <= 0) {
            errors.push('Servings must be greater than 0');
        }

        // Throw error if any validation failed
        if (errors.length > 0) {
            throw new Error(errors.join(', '));
        }
    }

    // Update recipe
    update(updates) {
        if (updates.title) this.title = updates.title;
        if (updates.chef) this.chef = updates.chef;
        if (updates.ingredients) this.ingredients = updates.ingredients;
        if (updates.instructions) this.instructions = updates.instructions;
        if (updates.mealType) this.mealType = updates.mealType;
        if (updates.cuisineType) this.cuisineType = updates.cuisineType;
        if (updates.prepTime) this.prepTime = updates.prepTime;
        if (updates.difficulty) this.difficulty = updates.difficulty;
        if (updates.servings) this.servings = updates.servings;
        
        return this;
    }

    // Get recipe summary
    getSummary() {
        return {
            recipeId: this.recipeId,
            title: this.title,
            chef: this.chef,
            mealType: this.mealType,
            cuisineType: this.cuisineType,
            prepTime: this.prepTime,
            difficulty: this.difficulty,
            servings: this.servings,
            ingredientCount: this.ingredients.length,
            instructionCount: this.instructions.length,
            createdDate: this.createdDate
        };
    }

    // Convert to JSON
    toJSON() {
        return {
            recipeId: this.recipeId,
            title: this.title,
            chef: this.chef,
            ingredients: this.ingredients,
            instructions: this.instructions,
            mealType: this.mealType,
            cuisineType: this.cuisineType,
            prepTime: this.prepTime,
            difficulty: this.difficulty,
            servings: this.servings,
            createdDate: this.createdDate
        };
    }
}

// Export the Recipe class
module.exports = Recipe;