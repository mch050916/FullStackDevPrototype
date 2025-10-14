/**
 * Inventory List Component
 */

import { Component, OnInit, inject, signal, computed, ViewChild, TemplateRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { 
  InventoryItem, 
  InventorySearch, 
  InventoryStats,
  formatCurrency,
  formatDate,
  getDaysUntilExpiration,
  getInventoryCategories,
  getInventoryLocations
} from '../../models/inventory';
import { InventoryService } from '../../services/inventory.service';
import { InventoryEditComponent } from '../inventory-edit/inventory-edit';

@Component({
  selector: 'app-inventory-list',
  standalone: true,
  imports: [CommonModule, FormsModule, InventoryEditComponent],
  templateUrl: './inventory-list.html',
  styleUrl: './inventory-list.css'
})
export class InventoryListComponent implements OnInit {
  
  private router = inject(Router);
  private modalService = inject(NgbModal);
  private inventoryService = inject(InventoryService);
  
  // Component state
  protected readonly inventory = signal<InventoryItem[]>([]);
  protected readonly filteredInventory = signal<InventoryItem[]>([]);
  protected readonly stats = signal<InventoryStats | null>(null);
  protected readonly isLoading = signal(false);
  protected readonly errorMessage = signal('');
  
  // Search and filters
  protected readonly searchTerm = signal('');
  protected readonly selectedCategory = signal<string>('');
  protected readonly selectedLocation = signal<string>('');
  protected readonly showExpired = signal(false);
  protected readonly showExpiringSoon = signal(false);
  protected readonly showLowStock = signal(false);
  
  // UI state
  protected readonly sortField = signal<string>('ingredientName');
  protected readonly sortDirection = signal<'asc' | 'desc'>('asc');
  protected readonly currentPage = signal(1);
  protected readonly itemsPerPage = signal(10);
  
  // Template references for modals
  @ViewChild('deleteConfirmationTemplate', { static: true }) deleteConfirmationTemplate!: TemplateRef<any>;
  @ViewChild('editModalTemplate', { static: true }) editModalTemplate!: TemplateRef<any>;
  
  // Current item being edited/deleted
  protected currentEditItem: InventoryItem | null = null;
  protected currentDeleteItem: InventoryItem | null = null;
  
  // Computed properties
  protected readonly totalPages = computed(() => {
    return Math.ceil(this.filteredInventory().length / this.itemsPerPage());
  });
  
  protected readonly paginatedInventory = computed(() => {
    const startIndex = (this.currentPage() - 1) * this.itemsPerPage();
    const endIndex = startIndex + this.itemsPerPage();
    return this.filteredInventory().slice(startIndex, endIndex);
  });
  
  // Dropdown options
  protected readonly categories = getInventoryCategories();
  protected readonly locations = getInventoryLocations();
  
  ngOnInit(): void {
    this.loadInventory();
    this.loadStats();
  }
  
  /**
   * Load inventory items
   */
  private loadInventory(): void {
    this.inventoryService.getInventory().subscribe({
      next: (inventory) => {
        this.inventory.set(inventory);
        this.applyFilters();
      },
      error: (error) => {
        this.errorMessage.set('Failed to load inventory items');
        console.error('Error loading inventory:', error);
      }
    });
  }
  
  /**
   * Load inventory statistics
   */
  private loadStats(): void {
    this.inventoryService.getInventoryStats().subscribe({
      next: (stats) => {
        this.stats.set(stats);
      },
      error: (error) => {
        console.error('Error loading inventory stats:', error);
      }
    });
  }
  
  /**
   * Apply search and filter criteria
   */
  protected applyFilters(): void {
    let filtered = [...this.inventory()];
    
    // Search term filter
    if (this.searchTerm().trim()) {
      const searchTerm = this.searchTerm().toLowerCase();
      filtered = filtered.filter(item => 
        item.ingredientName.toLowerCase().includes(searchTerm) ||
        item.category.toLowerCase().includes(searchTerm) ||
        item.location.toLowerCase().includes(searchTerm)
      );
    }
    
    // Category filter
    if (this.selectedCategory()) {
      filtered = filtered.filter(item => item.category === this.selectedCategory());
    }
    
    // Location filter
    if (this.selectedLocation()) {
      filtered = filtered.filter(item => item.location === this.selectedLocation());
    }
    
    // Status filters
    if (this.showExpired()) {
      filtered = filtered.filter(item => item.isExpired);
    }
    
    if (this.showExpiringSoon()) {
      filtered = filtered.filter(item => item.isExpiringSoon);
    }
    
    if (this.showLowStock()) {
      filtered = filtered.filter(item => item.isLowStock);
    }
    
    // Apply sorting
    filtered = this.sortInventory(filtered);
    
    this.filteredInventory.set(filtered);
    this.currentPage.set(1); // Reset to first page
  }
  
  /**
   * Sort inventory items
   */
  private sortInventory(inventory: InventoryItem[]): InventoryItem[] {
    return [...inventory].sort((a, b) => {
      let aValue: any = a[this.sortField() as keyof InventoryItem];
      let bValue: any = b[this.sortField() as keyof InventoryItem];
      
      // Handle date sorting
      if (aValue instanceof Date) {
        aValue = aValue.getTime();
        bValue = bValue.getTime();
      }
      
      // Handle string sorting
      if (typeof aValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }
      
      if (aValue < bValue) {
        return this.sortDirection() === 'asc' ? -1 : 1;
      }
      if (aValue > bValue) {
        return this.sortDirection() === 'asc' ? 1 : -1;
      }
      return 0;
    });
  }
  
  /**
   * Change sort field and direction
   */
  protected sortBy(field: string): void {
    if (this.sortField() === field) {
      this.sortDirection.set(this.sortDirection() === 'asc' ? 'desc' : 'asc');
    } else {
      this.sortField.set(field);
      this.sortDirection.set('asc');
    }
    this.applyFilters();
  }
  
  /**
   * Clear all filters
   */
  protected clearFilters(): void {
    this.searchTerm.set('');
    this.selectedCategory.set('');
    this.selectedLocation.set('');
    this.showExpired.set(false);
    this.showExpiringSoon.set(false);
    this.showLowStock.set(false);
    this.applyFilters();
  }
  
  /**
   * Navigate to dashboard
   */
  protected goToDashboard(): void {
    this.router.navigate(['/dashboard']);
  }
  
  /**
   * Navigate to add inventory page
   */
  protected addInventory(): void {
    this.router.navigate(['/inventory/add']);
  }
  
  /**
   * Open edit modal
   */
  protected openEditModal(inventoryItem: InventoryItem): void {
    this.currentEditItem = inventoryItem;
    const modalRef = this.modalService.open(this.editModalTemplate, {
      size: 'lg',
      ariaLabelledBy: 'modal-basic-title'
    });
    
    modalRef.result.then((result) => {
      if (result === 'updated') {
        // If the inventory item was updated, refresh the list
        this.loadInventory();
        this.loadStats();
      }
    }).catch((error) => {
      console.log('Edit modal dismissed:', error);
    });
  }
  
  /**
   * Open delete confirmation modal
   */
  protected openDeleteModal(inventoryItem: InventoryItem): void {
    this.currentDeleteItem = inventoryItem;
    
    const modalRef = this.modalService.open(this.deleteConfirmationTemplate, {
      ariaLabelledBy: 'modal-basic-title',
      backdrop: 'static',
      keyboard: false
    });
    
    modalRef.result.then((result) => {
      if (result === 'delete' && this.currentDeleteItem) {
        this.deleteInventoryItem(this.currentDeleteItem);
      }
      this.currentDeleteItem = null;
    }).catch((error) => {
      console.log('Delete modal dismissed:', error);
      this.currentDeleteItem = null;
    });
  }
  
  /**
   * Delete inventory item
   */
  private deleteInventoryItem(inventoryItem: InventoryItem): void {
    this.inventoryService.deleteInventoryItem(inventoryItem.inventoryId).subscribe({
      next: (response) => {
        if (response.success) {
          this.loadInventory();
          this.loadStats();
        } else {
          this.errorMessage.set(response.message);
        }
      },
      error: (error) => {
        this.errorMessage.set('Failed to delete inventory item');
        console.error('Error deleting inventory item:', error);
      }
    });
  }
  
  /**
   * Change page
   */
  protected changePage(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
    }
  }
  
  /**
   * Get pagination pages array
   */
  protected getPaginationPages(): number[] {
    const totalPages = this.totalPages();
    const currentPage = this.currentPage();
    const pages: number[] = [];
    
    // Show up to 5 pages around current page
    const startPage = Math.max(1, currentPage - 2);
    const endPage = Math.min(totalPages, currentPage + 2);
    
    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    
    return pages;
  }
  
  /**
   * Get status badge class for inventory item
   */
  protected getStatusBadgeClass(item: InventoryItem): string {
    if (item.isExpired) {
      return 'badge bg-danger';
    } else if (item.isExpiringSoon) {
      return 'badge bg-warning';
    } else if (item.isLowStock) {
      return 'badge bg-info';
    }
    return 'badge bg-success';
  }
  
  /**
   * Get status text for inventory item
   */
  protected getStatusText(item: InventoryItem): string {
    if (item.isExpired) {
      return 'Expired';
    } else if (item.isExpiringSoon) {
      return 'Expiring Soon';
    } else if (item.isLowStock) {
      return 'Low Stock';
    }
    return 'Good';
  }
  
  /**
   * Format currency for display
   */
  protected formatCurrency = formatCurrency;
  
  /**
   * Format date for display
   */
  protected formatDate = formatDate;
  
  /**
   * Get days until expiration
   */
  protected getDaysUntilExpiration = getDaysUntilExpiration;
}
