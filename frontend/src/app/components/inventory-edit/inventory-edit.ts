/**
 * Inventory Edit Component
 */

import { Component, Input, OnInit, Output, EventEmitter, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { 
  InventoryItem, 
  InventoryUpdate, 
  InventoryUnit, 
  InventoryCategory, 
  InventoryLocation,
  INVENTORY_VALIDATION_CONSTRAINTS,
  getInventoryUnits,
  getInventoryCategories,
  getInventoryLocations
} from '../../models/inventory';
import { InventoryService } from '../../services/inventory.service';

@Component({
  selector: 'app-inventory-edit',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './inventory-edit.html',
  styleUrl: './inventory-edit.css'
})
export class InventoryEditComponent implements OnInit {
  @Input() inventoryItem!: InventoryItem;
  @Output() inventoryUpdated = new EventEmitter<void>();

  // Injected services
  private activeModal = inject(NgbActiveModal, { optional: true });
  private formBuilder = inject(FormBuilder);
  private inventoryService = inject(InventoryService);
  
  // Component state
  protected inventoryForm!: FormGroup;
  protected readonly isLoading = signal(false);
  protected readonly errorMessage = signal('');
  protected readonly successMessage = signal('');
  
  // Form options
  protected readonly units = getInventoryUnits();
  protected readonly categories = getInventoryCategories();
  protected readonly locations = getInventoryLocations();
  
  // Validation constraints
  protected readonly constraints = INVENTORY_VALIDATION_CONSTRAINTS;

  constructor() {
    // Form will be created in ngOnInit
  }
  
  ngOnInit(): void {
    // Create the form first
    this.inventoryForm = this.createForm();
    
    // Wait for the inventoryItem to be set
    if (this.inventoryItem) {
      this.patchFormWithInventoryData();
    } else {
      // If inventoryItem is not set yet, wait a bit and try again
      setTimeout(() => {
        if (this.inventoryItem) {
          this.patchFormWithInventoryData();
        }
      }, 100);
    }
  }
  
  /**
   * Create the reactive form with validation
   */
  private createForm(): FormGroup {
    return this.formBuilder.group({
      inventoryId: ['', Validators.required], // Hidden field for inventory ID
      ingredientName: ['', [
        Validators.required,
        Validators.minLength(this.constraints.ingredientName.minLength),
        Validators.maxLength(this.constraints.ingredientName.maxLength),
        Validators.pattern(this.constraints.ingredientName.pattern)
      ]],
      quantity: [1, [
        Validators.required,
        Validators.min(this.constraints.quantity.min),
        Validators.max(this.constraints.quantity.max)
      ]],
      unit: ['pieces', [Validators.required]],
      category: ['', [Validators.required]],
      purchaseDate: ['', [Validators.required]],
      expirationDate: ['', [Validators.required]],
      location: ['', [Validators.required]],
      cost: [0.01, [
        Validators.required,
        Validators.min(this.constraints.cost.min),
        Validators.max(this.constraints.cost.max)
      ]]
    }, {
      validators: [this.dateValidator.bind(this)]
    });
  }
  
  /**
   * Patch form with existing inventory data
   */
  private patchFormWithInventoryData(): void {
    if (this.inventoryItem) {
      this.inventoryForm.patchValue({
        inventoryId: this.inventoryItem.inventoryId,
        ingredientName: this.inventoryItem.ingredientName,
        quantity: this.inventoryItem.quantity,
        unit: this.inventoryItem.unit,
        category: this.inventoryItem.category,
        purchaseDate: this.formatDateForInput(this.inventoryItem.purchaseDate),
        expirationDate: this.formatDateForInput(this.inventoryItem.expirationDate),
        location: this.inventoryItem.location,
        cost: this.inventoryItem.cost
      });
    }
  }
  
  /**
   * Format date for input field
   */
  private formatDateForInput(date: Date | string): string {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return dateObj.toISOString().split('T')[0];
  }
  
  /**
   * Validator for dates
   */
  private dateValidator(form: FormGroup): { [key: string]: any } | null {
    const purchaseDate = form.get('purchaseDate')?.value;
    const expirationDate = form.get('expirationDate')?.value;
    
    if (purchaseDate && expirationDate) {
      const purchase = new Date(purchaseDate);
      const expiration = new Date(expirationDate);
      const today = new Date();
      
      // Check if purchase date is not in the future
      if (purchase > today) {
        return { futurePurchaseDate: true };
      }
      
      // Check if expiration date is after purchase date
      if (expiration <= purchase) {
        return { invalidDateRange: true };
      }
    }
    
    return null;
  }
  
  /**
   * Get field error message
   */
  protected getFieldError(fieldName: string): string {
    const field = this.inventoryForm.get(fieldName);
    if (!field || !field.errors || !field.touched) {
      return '';
    }
    
    const errors = field.errors;
    
    if (errors['required']) {
      return `${this.getFieldLabel(fieldName)} is required`;
    }
    
    if (errors['minlength']) {
      return `${this.getFieldLabel(fieldName)} must be at least ${errors['minlength'].requiredLength} characters`;
    }
    
    if (errors['maxlength']) {
      return `${this.getFieldLabel(fieldName)} must be no more than ${errors['maxlength'].requiredLength} characters`;
    }
    
    if (errors['min']) {
      return `${this.getFieldLabel(fieldName)} must be at least ${errors['min'].min}`;
    }
    
    if (errors['max']) {
      return `${this.getFieldLabel(fieldName)} must be no more than ${errors['max'].max}`;
    }
    
    if (errors['pattern']) {
      return `${this.getFieldLabel(fieldName)} contains invalid characters`;
    }
    
    return '';
  }
  
  /**
   * Get form-level error messages
   */
  protected getFormErrors(): string[] {
    const errors: string[] = [];
    const formErrors = this.inventoryForm.errors;
    
    if (formErrors) {
      if (formErrors['futurePurchaseDate']) {
        errors.push('Purchase date cannot be in the future');
      }
      
      if (formErrors['invalidDateRange']) {
        errors.push('Expiration date must be after purchase date');
      }
    }
    
    return errors;
  }
  
  /**
   * Get field label for error messages
   */
  private getFieldLabel(fieldName: string): string {
    const labels: { [key: string]: string } = {
      ingredientName: 'Ingredient name',
      quantity: 'Quantity',
      unit: 'Unit',
      category: 'Category',
      purchaseDate: 'Purchase date',
      expirationDate: 'Expiration date',
      location: 'Location',
      cost: 'Cost'
    };
    
    return labels[fieldName] || fieldName;
  }
  
  /**
   * Handle form submission
   */
  protected onSubmit(): void {
    if (this.inventoryForm.valid) {
      this.isLoading.set(true);
      this.errorMessage.set('');
      this.successMessage.set('');
      
      const formData = this.inventoryForm.value;
      
      // Convert date strings to Date objects
      const inventoryData: InventoryUpdate = {
        inventoryId: formData.inventoryId,
        ingredientName: formData.ingredientName.trim(),
        quantity: parseFloat(formData.quantity),
        unit: formData.unit,
        category: formData.category,
        purchaseDate: new Date(formData.purchaseDate),
        expirationDate: new Date(formData.expirationDate),
        location: formData.location,
        cost: parseFloat(formData.cost)
      };
      
      this.inventoryService.updateInventoryItem(inventoryData.inventoryId, inventoryData).subscribe({
        next: (response) => {
          this.isLoading.set(false);
          if (response.success) {
            this.successMessage.set(response.message);
            this.inventoryUpdated.emit(); // Notify the parent component
            setTimeout(() => this.activeModal?.close('updated'), 1000); // Close modal after 1 second
          } else {
            this.errorMessage.set(response.message);
          }
        },
        error: (error) => {
          this.isLoading.set(false);
          this.errorMessage.set('Failed to update inventory item. Please try again.');
          console.error('Error updating inventory item:', error);
        }
      });
    } else {
      this.errorMessage.set('Please correct the form errors.');
      this.inventoryForm.markAllAsTouched();
    }
  }
  
  /**
   * Close the modal
   */
  protected close(): void {
    this.activeModal?.dismiss('cancel');
  }
  
  /**
   * Format currency for display
   */
  protected formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  }
  
  /**
   * Get minimum date for purchase date (today)
   */
  protected getMinPurchaseDate(): string {
    return new Date().toISOString().split('T')[0];
  }
  
  /**
   * Get minimum date for expiration date (tomorrow)
   */
  protected getMinExpirationDate(): string {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  }
  
  /**
   * Update expiration date when purchase date changes
   */
  protected onPurchaseDateChange(): void {
    const purchaseDate = this.inventoryForm.get('purchaseDate')?.value;
    if (purchaseDate) {
      const purchase = new Date(purchaseDate);
      const expiration = new Date(purchase);
      expiration.setDate(expiration.getDate() + 7); // Default to 7 days later
      
      this.inventoryForm.patchValue({
        expirationDate: expiration.toISOString().split('T')[0]
      });
    }
  }
}
