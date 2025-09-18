/** 
 * This is the inventory items entity 
 * This class includes all the attributes for the item 
*/

class InventoryItems {
    constructor(userId, ingredientName, quantity, unit, category, purchaseDate, expirationDate, location, cost) {
        this.inventoryId = this.generateId();
        this.userId = userId;
        this.ingredientName = ingredientName;
        this.quantity = quantity;
        this.unit = unit;
        this.category = category;
        this.purchaseDate = purchaseDate;
        this.expirationDate = expirationDate;
        this.location = location;
        this.cost = cost;
        this.createdDate = this.getCurrentDate();
    }

    // generate the inventory ID
    generateId() {
        return 'I-00000';
    }

    // get the current date
    getCurrentDate() {
        const today = new Date();
        return today.toISOString().split('T')[0];
    }

    // validate the properties of the inventory item 
    // push an error message if invalid info
    validate() {
        const errors = [];

        if (!this.userId || this.userId.trim() === '') {
            errors.push('User ID is required');
        } else {
            if (!this.userId.includes('-')) {
                errors.push('User ID must be in format: Name-ID');
            }
        }

        if (!this.ingredientName || this.ingredientName.trim() === '') {
            errors.push('Ingredient name is required');
        }

        if (!this.quantity || this.quantity <= 0) {
            errors.push('Quantity must be greater than 0');
        }

        if (!this.unit || this.unit.trim() === '') {
            errors.push('Unit is required');
        }

        const validCategories = ['Vegetables', 'Meat', 'Dairy', 'Grains', 'Fruits', 'Spices', 'Beverages', 'Frozen', 'Canned', 'Other'];
        if (!validCategories.includes(this.category)) {
            errors.push('Category must be from the list: Vegetables, Meat, Dairy, Grains, Fruits, Spices, Beverages, Frozen, Canned, Other');
        }

        if (!this.isValidDate(this.purchaseDate)) {
            errors.push('Purchase date must be in YYYY-MM-DD format');
        }

        if (!this.isValidDate(this.expirationDate)) {
            errors.push('Expiration date must be in YYYY-MM-DD format');
        }

        if (this.isValidDate(this.purchaseDate) && this.isValidDate(this.expirationDate)) {
            const purchaseDate = new Date(this.purchaseDate);
            const expirationDate = new Date(this.expirationDate);
            if (expirationDate <= purchaseDate) {
                errors.push('Expiration date must be after purchase date');
            }
        }

        const validLocations = ['Fridge', 'Pantry', 'Freezer', 'Counter', 'Cabinet', 'Other'];
        if (!validLocations.includes(this.location)) {
            errors.push('Location must be from the list: Fridge, Pantry, Freezer, Counter, Cabinet, Other');
        }

        if (this.cost < 0) {
            errors.push('Cost cannot be negative');
        }

        if (errors.length > 0) {
            throw new Error(errors.join(', '));
        }
    }

    // check if the date is valid
    isValidDate(dateString) {
        if (!dateString || typeof dateString !== 'string') {
            return false;
        }
        
        if (!dateString.includes('-') || dateString.split('-').length !== 3) {
            return false;
        }
        
        const date = new Date(dateString);
        return date instanceof Date && !isNaN(date);
    }

    // Update the inventory item
    update(updates) {
        if (updates.userId) this.userId = updates.userId;
        if (updates.ingredientName) this.ingredientName = updates.ingredientName;
        if (updates.quantity) this.quantity = updates.quantity;
        if (updates.unit) this.unit = updates.unit;
        if (updates.category) this.category = updates.category;
        if (updates.purchaseDate) this.purchaseDate = updates.purchaseDate;
        if (updates.expirationDate) this.expirationDate = updates.expirationDate;
        if (updates.location) this.location = updates.location;
        if (updates.cost) this.cost = updates.cost;
        
        return this;
    }

    // Add quantity
    addQuantity(amount) {
        if (amount > 0) {
            this.quantity += amount;
        }
        return this;
    }

    // Remove quantity
    removeQuantity(amount) {
        if (amount > 0 && this.quantity >= amount) {
            this.quantity -= amount;
        }
        return this;
    }

    // Check if expiring soon
    isExpiringSoon(days = 7) {
        if (!this.isValidDate(this.expirationDate)) {
            return false;
        }
        
        const today = new Date();
        const expirationDate = new Date(this.expirationDate);
        const diffTime = expirationDate - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        return diffDays <= days && diffDays >= 0;
    }

    // Check if expired
    isExpired() {
        if (!this.isValidDate(this.expirationDate)) {
            return false;
        }
        
        const today = new Date();
        const expirationDate = new Date(this.expirationDate);
        return expirationDate < today;
    }

    // Check if low stock
    isLowStock(threshold = 2) {
        return this.quantity <= threshold;
    }

    // Get inventory summary
    getSummary() {
        return {
            inventoryId: this.inventoryId,
            userId: this.userId,
            ingredientName: this.ingredientName,
            quantity: this.quantity,
            unit: this.unit,
            category: this.category,
            location: this.location,
            cost: this.cost,
            purchaseDate: this.purchaseDate,
            expirationDate: this.expirationDate,
            isExpired: this.isExpired(),
            isExpiringSoon: this.isExpiringSoon(),
            isLowStock: this.isLowStock(),
            createdDate: this.createdDate
        };
    }

    // Convert to JSON
    toJSON() {
        return {
            inventoryId: this.inventoryId,
            userId: this.userId,
            ingredientName: this.ingredientName,
            quantity: this.quantity,
            unit: this.unit,
            category: this.category,
            purchaseDate: this.purchaseDate,
            expirationDate: this.expirationDate,
            location: this.location,
            cost: this.cost,
            createdDate: this.createdDate
        };
    }
}

// export the InventoryItems class
module.exports = InventoryItems;
