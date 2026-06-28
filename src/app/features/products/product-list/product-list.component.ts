import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../../core/services/product.service';
import { CategoryService } from '../../../core/services/category.service';
import { AuthService } from '../../../core/services/auth.service';
import { Product, Category } from '../../../core/models';
import { environment } from '../../../../environments/environment';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { ProductDialogComponent } from '../product-dialog/product-dialog.component';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatTableModule,
    MatSortModule,
    MatPaginatorModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatDialogModule,
    MatSnackBarModule,
  ],
  template: `
    <div class="product-list-container">
      <div class="header-actions">
        <h1>Products</h1>
        @if (authService.isAdmin) {
          <button mat-raised-button color="primary" (click)="openCreateDialog()">
            <mat-icon>add</mat-icon>
            Create Product
          </button>
        }
      </div>

      <mat-card class="filter-card">
        <mat-card-content class="filter-form">
          <mat-form-field appearance="outline" class="filter-field">
            <mat-label>Search Name or Category</mat-label>
            <input matInput [(ngModel)]="searchQuery" (ngModelChange)="onFilterChange()" placeholder="Search products..." />
            <mat-icon matSuffix>search</mat-icon>
          </mat-form-field>

          <mat-form-field appearance="outline" class="filter-field">
            <mat-label>Category</mat-label>
            <mat-select [(ngModel)]="selectedCategoryId" (selectionChange)="onFilterChange()">
              <mat-option value="">All Categories</mat-option>
              @for (cat of categories(); track cat.id) {
                <mat-option [value]="cat.id">{{ cat.name }}</mat-option>
              }
            </mat-select>
          </mat-form-field>

          <div class="range-fields filter-field">
            <mat-form-field appearance="outline" class="half-width">
              <mat-label>Min Price</mat-label>
              <input matInput type="number" [(ngModel)]="minPrice" (ngModelChange)="onFilterChange()" placeholder="0" />
            </mat-form-field>
            <mat-form-field appearance="outline" class="half-width">
              <mat-label>Max Price</mat-label>
              <input matInput type="number" [(ngModel)]="maxPrice" (ngModelChange)="onFilterChange()" placeholder="Max" />
            </mat-form-field>
          </div>

          <div class="date-fields filter-field">
            <mat-form-field appearance="outline" class="half-width">
              <mat-label>Start Date</mat-label>
              <input matInput type="date" [(ngModel)]="startDate" (ngModelChange)="onFilterChange()" />
            </mat-form-field>
            <mat-form-field appearance="outline" class="half-width">
              <mat-label>End Date</mat-label>
              <input matInput type="date" [(ngModel)]="endDate" (ngModelChange)="onFilterChange()" />
            </mat-form-field>
          </div>
        </mat-card-content>
      </mat-card>

      <mat-card class="table-card">
        <mat-card-content class="table-container">
          <table mat-table [dataSource]="products()" matSort (matSortChange)="onSortChange($event)">
            
            <ng-container matColumnDef="image">
              <th mat-header-cell *matHeaderCellDef>Image</th>
              <td mat-cell *matCellDef="let element">
                @if (element.image) {
                  <img [src]="getImageUrl(element.image)" class="product-thumb" alt="Product Image" />
                } @else {
                  <div class="no-image-thumb">
                    <mat-icon>image</mat-icon>
                  </div>
                }
              </td>
            </ng-container>

            <ng-container matColumnDef="uniqueId">
              <th mat-header-cell *matHeaderCellDef>SKU / ID</th>
              <td mat-cell *matCellDef="let element">{{ formatUniqueId(element.uniqueId, 'PROD') }}</td>
            </ng-container>

            <ng-container matColumnDef="name">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Name</th>
              <td mat-cell *matCellDef="let element">{{ element.name }}</td>
            </ng-container>

            <ng-container matColumnDef="price">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Price</th>
              <td mat-cell *matCellDef="let element">{{ element.price | currency: 'INR' }}</td>
            </ng-container>

            <ng-container matColumnDef="category">
              <th mat-header-cell *matHeaderCellDef>Category</th>
              <td mat-cell *matCellDef="let element">{{ element.category?.name || 'N/A' }}</td>
            </ng-container>

            <ng-container matColumnDef="createdAt">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Created Date</th>
              <td mat-cell *matCellDef="let element">{{ element.createdAt | date: 'mediumDate' }}</td>
            </ng-container>

            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef class="actions-header">Actions</th>
              <td mat-cell *matCellDef="let element" class="actions-cell">
                @if (authService.isAdmin) {
                  <button mat-icon-button color="accent" (click)="openEditDialog(element)">
                    <mat-icon>edit</mat-icon>
                  </button>
                  <button mat-icon-button color="warn" (click)="deleteProduct(element)">
                    <mat-icon>delete</mat-icon>
                  </button>
                } @else {
                  <span class="muted-text">Read Only</span>
                }
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns"></tr>
          </table>

          @if (products().length === 0) {
            <div class="no-records">
              <mat-icon>info</mat-icon>
              <span>No products match the filter criteria.</span>
            </div>
          }

          <mat-paginator
            [length]="totalCount()"
            [pageSize]="pageSize()"
            [pageSizeOptions]="[5, 10, 20, 50]"
            (page)="onPageChange($event)">
          </mat-paginator>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .product-list-container {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .header-actions {
      display: flex;
      justify-content: space-between;
      align-items: center;
      h1 {
        margin: 0;
        font-size: 28px;
        font-weight: 700;
        color: #2c3e50;
      }
    }

    .filter-card {
      border-radius: 12px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.05);
    }

    .filter-form {
      display: flex;
      gap: 16px;
      flex-wrap: wrap;
      padding: 16px 0 0 0 !important;
    }

    .filter-field {
      flex: 1 1 220px;
    }

    .range-fields, .date-fields {
      display: flex;
      gap: 8px;
    }

    .half-width {
      width: 50%;
    }

    .table-card {
      border-radius: 12px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.05);
    }

    .table-container {
      overflow-x: auto;
    }

    table {
      width: 100%;
    }

    .product-thumb {
      width: 40px;
      height: 40px;
      object-fit: cover;
      border-radius: 6px;
      border: 1px solid #e9ecef;
    }

    .no-image-thumb {
      width: 40px;
      height: 40px;
      background-color: #e9ecef;
      color: #adb5bd;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 6px;
      mat-icon {
        font-size: 20px;
        width: 20px;
        height: 20px;
      }
    }

    .actions-header, .actions-cell {
      text-align: right;
    }

    .no-records {
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 32px;
      color: #7f8c8d;
      gap: 8px;
    }

    .muted-text {
      font-size: 12px;
      color: #95a5a6;
    }

    :host-context(.dark-mode) {
      .header-actions h1 {
        color: white;
      }
      .filter-card, .table-card {
        background-color: #1a1a24;
        border-color: #2d2d3a;
        color: white;
      }
      th {
        color: #b0bec5;
      }
      td {
        color: white;
      }
      .no-image-thumb {
        background-color: #2d2d3a;
        color: #7f8c8d;
      }
    }
  `]
})
export class ProductListComponent implements OnInit {
  private productService = inject(ProductService);
  private categoryService = inject(CategoryService);
  authService = inject(AuthService);
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);

  products = signal<Product[]>([]);
  categories = signal<Category[]>([]);
  totalCount = signal<number>(0);
  pageSize = signal<number>(20);
  pageIndex = signal<number>(0);

  searchQuery = '';
  selectedCategoryId = '';
  minPrice?: number;
  maxPrice?: number;
  startDate = '';
  endDate = '';

  sortBy = 'createdAt';
  sortOrder: 'asc' | 'desc' = 'desc';
  private readonly apiBaseUrl = environment.apiUrl.replace(/\/api\/v\d+$/, '');

  displayedColumns: string[] = [
    'image',
    'uniqueId',
    'name',
    'price',
    'category',
    'createdAt',
    'actions',
  ];

  ngOnInit(): void {
    this.loadCategories();
    this.loadProducts();
  }

  loadCategories(): void {
    this.categoryService.getCategories({ page: 1, limit: 1000 }).subscribe({
      next: (res) => this.categories.set(res.data),
    });
  }

  loadProducts(): void {
    this.productService
      .getProducts({
        page: this.pageIndex() + 1,
        limit: this.pageSize(),
        search: this.searchQuery || undefined,
        sortBy: this.sortBy,
        sortOrder: this.sortOrder,
        categoryId: this.selectedCategoryId || undefined,
        minPrice: this.minPrice !== null && this.minPrice !== undefined ? this.minPrice : undefined,
        maxPrice: this.maxPrice !== null && this.maxPrice !== undefined ? this.maxPrice : undefined,
        startDate: this.startDate || undefined,
        endDate: this.endDate || undefined,
      })
      .subscribe({
        next: (res) => {
          this.products.set(res.data);
          this.totalCount.set(res.total);
        },
      });
  }

  onFilterChange(): void {
    this.pageIndex.set(0);
    this.loadProducts();
  }

  onPageChange(event: PageEvent): void {
    this.pageIndex.set(event.pageIndex);
    this.pageSize.set(event.pageSize);
    this.loadProducts();
  }

  onSortChange(sort: Sort): void {
    if (!sort.active || !sort.direction) {
      this.sortBy = 'createdAt';
      this.sortOrder = 'desc';
    } else {
      this.sortBy = sort.active;
      this.sortOrder = sort.direction as 'asc' | 'desc';
    }
    this.pageIndex.set(0);
    this.loadProducts();
  }

  openCreateDialog(): void {
    const dialogRef = this.dialog.open(ProductDialogComponent, {
      width: '450px',
    });

    dialogRef.afterClosed().subscribe((formData) => {
      if (formData) {
        this.productService.createProduct(formData).subscribe({
          next: () => {
            this.snackBar.open('Product created successfully', 'Close', { duration: 3000 });
            this.loadProducts();
          },
          error: (err) => {
            this.snackBar.open(err.error?.message || 'Error creating product', 'Close', { duration: 4000 });
          },
        });
      }
    });
  }

  openEditDialog(product: Product): void {
    const dialogRef = this.dialog.open(ProductDialogComponent, {
      width: '450px',
      data: { product },
    });

    dialogRef.afterClosed().subscribe((formData) => {
      if (formData) {
        this.productService.updateProduct(product.id, formData).subscribe({
          next: () => {
            this.snackBar.open('Product updated successfully', 'Close', { duration: 3000 });
            this.loadProducts();
          },
          error: (err) => {
            this.snackBar.open(err.error?.message || 'Error updating product', 'Close', { duration: 4000 });
          },
        });
      }
    });
  }

  deleteProduct(product: Product): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '350px',
      data: {
        title: 'Delete Product',
        message: `Are you sure you want to delete product "${product.name}"? This will soft delete it.`,
      },
    });

    dialogRef.afterClosed().subscribe((confirmed) => {
      if (confirmed) {
        this.productService.deleteProduct(product.id).subscribe({
          next: () => {
            this.snackBar.open('Product deleted successfully', 'Close', { duration: 3000 });
            this.loadProducts();
          },
          error: (err) => {
            this.snackBar.open(err.error?.message || 'Error deleting product', 'Close', { duration: 4000 });
          },
        });
      }
    });
  }

  formatUniqueId(id: string, prefix: string = 'PROD'): string {
    if (!id) return '';
    const parts = id.split('-');
    return `${prefix}-${parts[0].toUpperCase()}`;
  }

  getImageUrl(imagePath: string): string {
    return `${this.apiBaseUrl}${imagePath}`;
  }
}
