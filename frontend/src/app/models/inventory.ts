/**
 * Inventory Models and Interfaces
 */

export interface InventoryItem {
  inventoryId: string; 
  userId: string; 
  ingredientName: string; 
  quantity: number;
  unit: InventoryUnit;
  category: InventoryCategory;
  purchaseDate: Date;
  expirationDate: Date;
  location: InventoryLocation;
  cost: number; 
  createdDate: Date;
  updatedAt?: Date;
  
  // Computed properties
  isExpired?: boolean;
  isExpiringSoon?: boolean;
  isLowStock?: boolean;
}

export interface InventoryCreation {
  ingredientName: string;
  quantity: number;
  unit: InventoryUnit;
  category: InventoryCategory;
  purchaseDate: Date;
  expirationDate: Date;
  location: InventoryLocation;
  cost: number;
}

export interface InventoryUpdate extends Partial<InventoryCreation> {
  inventoryId: string;
}

export interface InventoryResponse {
  success: boolean;
  message: string;
  inventory?: InventoryItem;
  inventoryItems?: InventoryItem[];
}

export interface InventorySearch {
  searchTerm?: string;
  category?: InventoryCategory;
  location?: InventoryLocation;
  isExpired?: boolean;
  isExpiringSoon?: boolean;
  isLowStock?: boolean;
}

export interface InventoryStats {
  totalItems: number;
  expiredItems: number;
  expiringSoonItems: number;
  lowStockItems: number;
  totalValue: number;
  categoryBreakdown: { [key: string]: number };
}

// Enums matching A2 schema
export type InventoryUnit = 
  | 'pieces' 
  | 'kg' 
  | 'g' 
  | 'liters' 
  | 'ml' 
  | 'cups' 
  | 'tbsp' 
  | 'tsp' 
  | 'dozen';

export type InventoryCategory = 
  | 'Vegetables' 
  | 'Fruits' 
  | 'Meat' 
  | 'Dairy' 
  | 'Grains' 
  | 'Spices' 
  | 'Beverages' 
  | 'Frozen' 
  | 'Canned' 
  | 'Other';

export type InventoryLocation = 
  | 'Fridge' 
  | 'Freezer' 
  | 'Pantry' 
  | 'Counter' 
  | 'Cupboard';

// Validation constraints
export interface InventoryValidationConstraints {
  ingredientName: {
    minLength: number;
    maxLength: number;
    pattern: RegExp;
  };
  quantity: {
    min: number;
    max: number;
  };
  cost: {
    min: number;
    max: number;
  };
  expirationDays: {
    warningThreshold: number; // Days before expiration to show warning
  };
  lowStockThreshold: number;
}

export const INVENTORY_VALIDATION_CONSTRAINTS: InventoryValidationConstraints = {
  ingredientName: {
    minLength: 2,
    maxLength: 50,
    pattern: /^[a-zA-Z\s\-]+$/
  },
  quantity: {
    min: 0.01,
    max: 9999
  },
  cost: {
    min: 0.01,
    max: 999.99
  },
  expirationDays: {
    warningThreshold: 7 // Show warning 7 days before expiration
  },
  lowStockThreshold: 2
};

// Helper functions
export function getInventoryUnits(): InventoryUnit[] {
  return ['pieces', 'kg', 'g', 'liters', 'ml', 'cups', 'tbsp', 'tsp', 'dozen'];
}

export function getInventoryCategories(): InventoryCategory[] {
  return ['Vegetables', 'Fruits', 'Meat', 'Dairy', 'Grains', 'Spices', 'Beverages', 'Frozen', 'Canned', 'Other'];
}

export function getInventoryLocations(): InventoryLocation[] {
  return ['Fridge', 'Freezer', 'Pantry', 'Counter', 'Cupboard'];
}

export function isExpired(expirationDate: Date): boolean {
  const today = new Date();
  return expirationDate < today;
}

export function isExpiringSoon(expirationDate: Date, days: number = 7): boolean {
  const today = new Date();
  const diffTime = expirationDate.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays <= days && diffDays >= 0;
}

export function isLowStock(quantity: number, threshold: number = 2): boolean {
  return quantity <= threshold;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(amount);
}

export function formatDate(date: Date | string): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return dateObj.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

export function getDaysUntilExpiration(expirationDate: Date): number {
  const today = new Date();
  const diffTime = expirationDate.getTime() - today.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}