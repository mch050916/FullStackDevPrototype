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
  private readonly API_BASE_URL = 'http://118.139.70.153:8080';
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
    
    // Get current user ID
    const currentUserId = this.authService.getCurrentUserId();
    
    if (!currentUserId) {
      this.isLoading.set(false);
      this.errorMessage.set('User not authenticated');
      // Use test data even when not authenticated for development
      const testInventory = this.getTestInventory();
      this.inventorySubject.next(testInventory);
      return;
    }
    
    // Make API call to get inventory items
    this.http.get<InventoryItem[]>(`${this.API_BASE_URL}/api/inventory-${this.STUDENT_ID}?userId=${currentUserId}`)
      .pipe(
        catchError(error => {
          console.error('Error loading inventory:', error);
          this.errorMessage.set('Failed to load inventory items');
          // Fallback to test data if API fails
          const testInventory = this.getTestInventory();
          this.inventorySubject.next(testInventory);
          this.isLoading.set(false);
          return of([]);
        })
      )
      .subscribe(inventoryItems => {
        const testInventory = this.getTestInventory();
        
        if (inventoryItems.length === 0) {
          // If database is empty, show test data
          this.inventorySubject.next(testInventory);
        } else {
          // If database has items, combine test data with database data
          // Remove duplicates based on inventoryId
          const combinedInventory = [...testInventory];
          inventoryItems.forEach(dbItem => {
            if (!combinedInventory.find(testItem => testItem.inventoryId === dbItem.inventoryId)) {
              // Convert string dates to Date objects for API data
              const processedItem = {
                ...dbItem,
                purchaseDate: new Date(dbItem.purchaseDate),
                expirationDate: new Date(dbItem.expirationDate)
              };
              combinedInventory.push(processedItem);
            }
          });
          this.inventorySubject.next(combinedInventory);
        }
        this.isLoading.set(false);
        this.errorMessage.set('');
      });
  }
  
  /**
   * Get all inventory items
   */
  getInventory(): Observable<InventoryItem[]> {
    // Load inventory from API if not already loaded
    if (this.inventorySubject.value.length === 0) {
      this.loadInventory();
    }
    
    return this.inventory;
  }
  
  /**
   * Refresh inventory from API
   */
  refreshInventory(): void {
    this.loadInventory();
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
    
    // Make API call to create inventory item
    const requestBody = {
      ...inventoryData,
      userId: currentUserId
    };
    
    return this.http.post<InventoryResponse>(`${this.API_BASE_URL}/api/add-inventory-${this.STUDENT_ID}`, requestBody)
      .pipe(
        map(response => {
          this.isLoading.set(false);
          this.errorMessage.set('');
          // Reload inventory after successful creation
          this.loadInventory();
          return response;
        }),
        catchError(error => {
          this.isLoading.set(false);
          this.errorMessage.set('Failed to create inventory item');
          console.error('Error creating inventory item:', error);
          return of({
            success: false,
            message: 'Failed to create inventory item'
          });
        })
      );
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
    this.errorMessage.set('');
    
    const currentUserId = this.authService.getCurrentUserId();
    if (!currentUserId) {
      this.isLoading.set(false);
      this.errorMessage.set('User not authenticated');
      return of({
        success: false,
        message: 'User not authenticated'
      });
    }
    
    // Make API call to delete inventory item
    const requestBody = { inventoryId, userId: currentUserId };
    
    return this.http.post<InventoryResponse>(`${this.API_BASE_URL}/api/delete-inventory-${this.STUDENT_ID}`, requestBody)
      .pipe(
        map(response => {
          this.isLoading.set(false);
          this.errorMessage.set('');
          // Reload inventory after successful deletion
          this.loadInventory();
          return response;
        }),
        catchError(error => {
          this.isLoading.set(false);
          this.errorMessage.set('Failed to delete inventory item');
          console.error('Error deleting inventory item:', error);
          return of({
            success: false,
            message: 'Failed to delete inventory item'
          });
        })
      );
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
