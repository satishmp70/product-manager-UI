import { Component, Inject, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { CategoryService } from '../../../core/services/category.service';
import { Product, Category } from '../../../core/models';

export interface ProductDialogData {
  product?: Product;
}

@Component({
  selector: 'app-product-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
  ],
  template: `
    <h2 mat-dialog-title>{{ isEditMode ? 'Edit Product' : 'Create Product' }}</h2>
    <mat-dialog-content>
      <form [formGroup]="productForm">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Product Name</mat-label>
          <input matInput formControlName="name" placeholder="e.g. Laptop, Keyboard..." />
          @if (productForm.get('name')?.hasError('required')) {
            <mat-error>Name is required</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Price</mat-label>
          <input matInput type="number" formControlName="price" placeholder="0.00" />
          @if (productForm.get('price')?.hasError('required')) {
            <mat-error>Price is required</mat-error>
          }
          @if (productForm.get('price')?.hasError('min')) {
            <mat-error>Price must be greater than or equal to 0</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Category</mat-label>
          <mat-select formControlName="categoryId">
            @for (cat of categories; track cat.id) {
              <mat-option [value]="cat.id">{{ cat.name }}</mat-option>
            }
          </mat-select>
          @if (productForm.get('categoryId')?.hasError('required')) {
            <mat-error>Category is required</mat-error>
          }
        </mat-form-field>

        <div class="image-upload-section">
          <button type="button" mat-stroked-button (click)="fileInput.click()">
            <mat-icon>cloud_upload</mat-icon>
            {{ selectedFile ? 'Change Image' : 'Upload Image' }}
          </button>
          <input #fileInput type="file" style="display: none" (change)="onFileSelected($event)" accept="image/*" />
          @if (selectedFile) {
            <span class="file-name">{{ selectedFile.name }}</span>
          } @else if (existingImage) {
            <span class="file-name">Existing Image: {{ existingImage }}</span>
          }
        </div>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="onCancel()">Cancel</button>
      <button mat-raised-button color="primary" [disabled]="productForm.invalid" (click)="onSave()">Save</button>
    </mat-dialog-actions>
  `,
  styles: [`
    .full-width {
      width: 100%;
      margin-bottom: 12px;
    }

    .image-upload-section {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-top: 8px;
      margin-bottom: 16px;
    }

    .file-name {
      font-size: 13px;
      color: #7f8c8d;
      max-width: 200px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  `]
})
export class ProductDialogComponent implements OnInit {
  private fb = inject(FormBuilder);
  private categoryService = inject(CategoryService);
  public dialogRef = inject(MatDialogRef<ProductDialogComponent>);
  public data = inject<ProductDialogData>(MAT_DIALOG_DATA);

  isEditMode = false;
  productForm: FormGroup;
  categories: Category[] = [];
  selectedFile: File | null = null;

  constructor() {
    this.isEditMode = !!this.data?.product;
    this.productForm = this.fb.group({
      name: [this.data?.product?.name || '', [Validators.required]],
      price: [this.data?.product?.price || '', [Validators.required, Validators.min(0)]],
      categoryId: [this.data?.product?.categoryId || '', [Validators.required]],
    });
  }

  get existingImage(): string | null {
    return this.data.product?.image || null;
  }

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    // Load all categories for select dropdown
    this.categoryService.getCategories({ page: 1, limit: 1000 }).subscribe({
      next: (res) => {
        this.categories = res.data;
      },
    });
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
    }
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  onSave(): void {
    if (this.productForm.invalid) return;

    const val = this.productForm.value;
    const formData = new FormData();
    formData.append('name', val.name);
    formData.append('price', val.price);
    formData.append('categoryId', val.categoryId);
    
    if (this.selectedFile) {
      formData.append('image', this.selectedFile);
    }

    this.dialogRef.close(formData);
  }
}
