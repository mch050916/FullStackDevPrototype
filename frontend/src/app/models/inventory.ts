/**
 * Inventory model interfaces
 */

// Inventory interface
export interface InventoryItem {
  inventoryId: string; 
  userId: string; 
  ingredientName: string; 
  quantity: number; 
  unit: 'pieces' | 'kg' | 'g' | 'liters' | 'ml' | 'cups' | 'tbsp' | 'tsp' | 'dozen'; 
  category: 'Vegetables' | 'Fruits' | 'Meat' | 'Dairy' | 'Grains' | 'Spices' | 'Beverages' | 'Frozen' | 'Canned' | 'Other'; 
  purchaseDate: Date; 
  expirationDate: Date; 
  location: 'Fridge' | 'Freezer' | 'Pantry' | 'Counter' | 'Cupboard'; 
  cost: number; 
  createdDate: Date; 
  createdAt?: Date;
  updatedAt?: Date; 
}

// Interface for inventory creation form
export interface InventoryCreation {
  ingredientName: string;
  quantity: number;
  unit: 'pieces' | 'kg' | 'g' | 'liters' | 'ml' | 'cups' | 'tbsp' | 'tsp' | 'dozen';
  category: 'Vegetables' | 'Fruits' | 'Meat' | 'Dairy' | 'Grains' | 'Spices' | 'Beverages' | 'Frozen' | 'Canned' | 'Other';
  purchaseDate: Date;
  expirationDate: Date;
  location: 'Fridge' | 'Freezer' | 'Pantry' | 'Counter' | 'Cupboard';
  cost: number;
}

// Interface for inventory update
export interface InventoryUpdate extends Partial<InventoryCreation> {
  inventoryId: string;
}

// Grab data from backend then show success/error message to handle an API response 
export interface InventoryResponse {
  success: boolean;
  message: string;
  inventory?: InventoryItem;
  inventoryItems?: InventoryItem[];
}

// Interface for inventory form validation
export interface InventoryValidation {
  isValid: boolean;
  errors: string[];
}

// Interface for inventory summary
export interface InventorySummary {
  inventoryId: string;
  userId: string;
  ingredientName: string;
  quantity: number;
  unit: string;
  category: string;
  purchaseDate: Date;
  expirationDate: Date;
  location: string;
  cost: number;
  daysUntilExpiry: number;
  isExpiringSoon: boolean;
  isExpired: boolean;
}

// Interface for inventory filtering and search
export interface InventoryFilter {
  searchTerm?: string;
  category?: string;
  location?: string;
  isExpiringSoon?: boolean;
  isExpired?: boolean;
  sortBy?: 'ingredientName' | 'quantity' | 'expirationDate' | 'cost' | 'createdDate';
  sortOrder?: 'asc' | 'desc';
}

// Interface for inventory stats
export interface InventoryStats {
  totalItems: number;
  totalValue: number;
  expiringSoon: number; 
  expired: number;
  lowStock: number; 
  categoryBreakdown: { [category: string]: number };
  locationBreakdown: { [location: string]: number };
}
