/**
 * Inventory Service
 * Handles API communication for inventory management
 */

import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of, map, catchError } from 'rxjs';
import { 
  InventoryItem, 
  InventoryCreation, 
  InventoryUpdate, 
  InventoryResponse, 
  InventorySearch,
  InventoryStats,
  INVENTORY_VALIDATION_CONSTRAINTS,
  isExpired,
  isExpiringSoon,
  isLowStock
} from '../models/inventory';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class InventoryService {
  private readonly http = inject(HttpClient);
  private readonly authService = inject(AuthService);
  
  // API
  private readonly API_BASE_URL = 'http://localhost:8080';
  private readonly STUDENT_ID = '33413126';
  
  // State management
  private readonly inventorySubject = new BehaviorSubject<InventoryItem[]>([]);
  public readonly inventory = this.inventorySubject.asObservable();
  
  // Loading and error states
  protected readonly isLoading = signal(false);
  protected readonly errorMessage = signal('');
  
  constructor() {
    this.loadInventory();
  }
  
  /**
   * Load inventory items from API / test data
   */
  loadInventory(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');
    
    // Using test data for now
    const testInventory = this.getTestInventory();
    this.inventorySubject.next(testInventory);
    this.isLoading.set(false);
  }
  
  /**
   * Get all inventory items
   */
  getInventory(): Observable<InventoryItem[]> {
    return this.inventory;
  }
  
  /**
   * Get inventory item by ID
   */
  getInventoryById(inventoryId: string): Observable<InventoryItem | null> {
    const currentInventory = this.inventorySubject.value;
    const item = currentInventory.find(item => item.inventoryId === inventoryId);
    return of(item || null);
  }
  
  /**
   * Create new inventory item
   */
  createInventoryItem(inventoryData: InventoryCreation): Observable<InventoryResponse> {
    this.isLoading.set(true);
    this.errorMessage.set('');
    
    // Validation
    const validation = this.validateInventory(inventoryData);
    if (!validation.isValid) {
      this.isLoading.set(false);
      this.errorMessage.set('Validation failed: ' + validation.errors.join(', '));
      return of({
        success: false,
        message: 'Validation failed: ' + validation.errors.join(', ')
      });
    }
    
    // Generate new inventory ID
    const currentInventory = this.inventorySubject.value;
    const nextId = currentInventory.length + 1;
    const newInventoryId = `I-${nextId.toString().padStart(5, '0')}`;
    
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
    
    // Create new inventory item
    const newInventoryItem: InventoryItem = {
      inventoryId: newInventoryId,
      userId: currentUserId,
      ...inventoryData,
      createdDate: new Date(),
      updatedAt: new Date(),
      isExpired: isExpired(inventoryData.expirationDate),
      isExpiringSoon: isExpiringSoon(inventoryData.expirationDate),
      isLowStock: isLowStock(inventoryData.quantity)
    };
    
    // Add to inventory list
    this.inventorySubject.next([...currentInventory, newInventoryItem]);
    
    this.isLoading.set(false);
    this.errorMessage.set('');
    
    return of({
      success: true,
      message: 'Inventory item created successfully!',
      inventory: newInventoryItem
    });
  }
  
  /**
   * Update inventory item
   */
  updateInventoryItem(inventoryId: string, inventoryData: InventoryUpdate): Observable<InventoryResponse> {
    this.isLoading.set(true);
    this.errorMessage.set('');
    
    const currentInventory = this.inventorySubject.value;
    const itemIndex = currentInventory.findIndex(item => item.inventoryId === inventoryId);
    
    if (itemIndex === -1) {
      this.isLoading.set(false);
      this.errorMessage.set('Inventory item not found');
      return of({
        success: false,
        message: 'Inventory item not found'
      });
    }
    
    // Validatation
    const validation = this.validateInventory(inventoryData);
    if (!validation.isValid) {
      this.isLoading.set(false);
      this.errorMessage.set('Validation failed: ' + validation.errors.join(', '));
      return of({
        success: false,
        message: 'Validation failed: ' + validation.errors.join(', ')
      });
    }
    
    // Update the item
    const updatedItem: InventoryItem = {
      ...currentInventory[itemIndex],
      ...inventoryData,
      updatedAt: new Date(),
      isExpired: inventoryData.expirationDate ? isExpired(inventoryData.expirationDate) : currentInventory[itemIndex].isExpired,
      isExpiringSoon: inventoryData.expirationDate ? isExpiringSoon(inventoryData.expirationDate) : currentInventory[itemIndex].isExpiringSoon,
      isLowStock: inventoryData.quantity ? isLowStock(inventoryData.quantity) : currentInventory[itemIndex].isLowStock
    };
    
    // Update inventory list
    const updatedInventory = [...currentInventory];
    updatedInventory[itemIndex] = updatedItem;
    this.inventorySubject.next(updatedInventory);
    
    this.isLoading.set(false);
    this.errorMessage.set('');
    
    return of({
      success: true,
      message: 'Inventory item updated successfully!',
      inventory: updatedItem
    });
  }
  
  /**
   * Delete inventory item
   */
  deleteInventoryItem(inventoryId: string): Observable<InventoryResponse> {
    this.isLoading.set(true);
    
    const currentInventory = this.inventorySubject.value;
    const itemIndex = currentInventory.findIndex(item => item.inventoryId === inventoryId);
    
    if (itemIndex === -1) {
      this.isLoading.set(false);
      this.errorMessage.set('Inventory item not found');
      return of({
        success: false,
        message: 'Inventory item not found'
      });
    }
    
    // Remove item from list
    const updatedInventory = currentInventory.filter(item => item.inventoryId !== inventoryId);
    this.inventorySubject.next(updatedInventory);
    
    this.isLoading.set(false);
    this.errorMessage.set('');
    
    return of({
      success: true,
      message: 'Inventory item deleted successfully!'
    });
  }
  
  /**
   * Search inventory items
   */
  searchInventory(searchCriteria: InventorySearch): Observable<InventoryItem[]> {
    const currentInventory = this.inventorySubject.value;
    let filteredInventory = [...currentInventory];
    
    // Search filters
    if (searchCriteria.searchTerm) {
      const searchTerm = searchCriteria.searchTerm.toLowerCase();
      filteredInventory = filteredInventory.filter(item => 
        item.ingredientName.toLowerCase().includes(searchTerm)
      );
    }
    
    if (searchCriteria.category) {
      filteredInventory = filteredInventory.filter(item => 
        item.category === searchCriteria.category
      );
    }
    
    if (searchCriteria.location) {
      filteredInventory = filteredInventory.filter(item => 
        item.location === searchCriteria.location
      );
    }
    
    if (searchCriteria.isExpired !== undefined) {
      filteredInventory = filteredInventory.filter(item => 
        item.isExpired === searchCriteria.isExpired
      );
    }
    
    if (searchCriteria.isExpiringSoon !== undefined) {
      filteredInventory = filteredInventory.filter(item => 
        item.isExpiringSoon === searchCriteria.isExpiringSoon
      );
    }
    
    if (searchCriteria.isLowStock !== undefined) {
      filteredInventory = filteredInventory.filter(item => 
        item.isLowStock === searchCriteria.isLowStock
      );
    }
    
    return of(filteredInventory);
  }
  
  /**
   * Get inventory statistics
   */
  getInventoryStats(): Observable<InventoryStats> {
    const currentInventory = this.inventorySubject.value;
    
    const stats: InventoryStats = {
      totalItems: currentInventory.length,
      expiredItems: currentInventory.filter(item => item.isExpired).length,
      expiringSoonItems: currentInventory.filter(item => item.isExpiringSoon).length,
      lowStockItems: currentInventory.filter(item => item.isLowStock).length,
      totalValue: currentInventory.reduce((sum, item) => sum + item.cost, 0),
      categoryBreakdown: {}
    };
    
    // Calculate category breakdown
    currentInventory.forEach(item => {
      stats.categoryBreakdown[item.category] = (stats.categoryBreakdown[item.category] || 0) + 1;
    });
    
    return of(stats);
  }
  
  /**
   * Validate inventory data
   */
  private validateInventory(data: InventoryCreation | InventoryUpdate): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];
    const constraints = INVENTORY_VALIDATION_CONSTRAINTS;
    
    // Validate ingredient name
    if (data.ingredientName !== undefined) {
      if (!data.ingredientName || data.ingredientName.trim().length < constraints.ingredientName.minLength) {
        errors.push(`Ingredient name must be at least ${constraints.ingredientName.minLength} characters`);
      }
      if (data.ingredientName.length > constraints.ingredientName.maxLength) {
        errors.push(`Ingredient name must be no more than ${constraints.ingredientName.maxLength} characters`);
      }
      if (!constraints.ingredientName.pattern.test(data.ingredientName)) {
        errors.push('Ingredient name can only contain letters, spaces, and hyphens');
      }
    }
    
    // Validate quantity
    if (data.quantity !== undefined) {
      if (data.quantity < constraints.quantity.min || data.quantity > constraints.quantity.max) {
        errors.push(`Quantity must be between ${constraints.quantity.min} and ${constraints.quantity.max}`);
      }
    }
    
    // Validate cost
    if (data.cost !== undefined) {
      if (data.cost < constraints.cost.min || data.cost > constraints.cost.max) {
        errors.push(`Cost must be between $${constraints.cost.min} and $${constraints.cost.max}`);
      }
    }
    
    // Validate dates
    if (data.purchaseDate && data.expirationDate) {
      if (data.expirationDate <= data.purchaseDate) {
        errors.push('Expiration date must be after purchase date');
      }
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }
  
  /**
   * Get test inventory data
   */
  private getTestInventory(): InventoryItem[] {
    const currentUserId = this.authService.getCurrentUserId() || 'U-34846';
    const today = new Date();
    
    return [
      {
        inventoryId: 'I-00001',
        userId: currentUserId,
        ingredientName: 'Fresh Tomatoes',
        quantity: 2.5,
        unit: 'kg',
        category: 'Vegetables',
        purchaseDate: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
        expirationDate: new Date(today.getTime() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
        location: 'Fridge',
        cost: 4.50,
        createdDate: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000),
        isExpired: false,
        isExpiringSoon: true,
        isLowStock: false
      },
      {
        inventoryId: 'I-00002',
        userId: currentUserId,
        ingredientName: 'Chicken Breast',
        quantity: 1.2,
        unit: 'kg',
        category: 'Meat',
        purchaseDate: new Date(today.getTime() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
        expirationDate: new Date(today.getTime() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
        location: 'Fridge',
        cost: 12.99,
        createdDate: new Date(today.getTime() - 1 * 24 * 60 * 60 * 1000),
        isExpired: false,
        isExpiringSoon: true,
        isLowStock: true
      },
      {
        inventoryId: 'I-00003',
        userId: currentUserId,
        ingredientName: 'Milk',
        quantity: 1,
        unit: 'liters',
        category: 'Dairy',
        purchaseDate: new Date(today.getTime() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
        expirationDate: new Date(today.getTime() - 1 * 24 * 60 * 60 * 1000), // 1 day ago (expired)
        location: 'Fridge',
        cost: 3.25,
        createdDate: new Date(today.getTime() - 3 * 24 * 60 * 60 * 1000),
        isExpired: true,
        isExpiringSoon: false,
        isLowStock: false
      },
      {
        inventoryId: 'I-00004',
        userId: currentUserId,
        ingredientName: 'Rice',
        quantity: 5,
        unit: 'kg',
        category: 'Grains',
        purchaseDate: new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
        expirationDate: new Date(today.getTime() + 300 * 24 * 60 * 60 * 1000), // 300 days from now
        location: 'Pantry',
        cost: 8.99,
        createdDate: new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000),
        isExpired: false,
        isExpiringSoon: false,
        isLowStock: false
      },
      {
        inventoryId: 'I-00005',
        userId: currentUserId,
        ingredientName: 'Olive Oil',
        quantity: 0.5,
        unit: 'liters',
        category: 'Spices',
        purchaseDate: new Date(today.getTime() - 15 * 24 * 60 * 60 * 1000), // 15 days ago
        expirationDate: new Date(today.getTime() + 365 * 24 * 60 * 60 * 1000), // 1 year from now
        location: 'Cupboard',
        cost: 6.75,
        createdDate: new Date(today.getTime() - 15 * 24 * 60 * 60 * 1000),
        isExpired: false,
        isExpiringSoon: false,
        isLowStock: true
      }
    ];
  }
}
