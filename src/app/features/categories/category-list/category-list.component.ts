import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CategoryService } from '../../../core/services/category.service';
import { AuthService } from '../../../core/services/auth.service';
import { Category } from '../../../core/models';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { CategoryDialogComponent } from '../category-dialog/category-dialog.component';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-category-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatTableModule,
    MatPaginatorModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatDialogModule,
    MatSnackBarModule,
  ],
  template: `
    <div class="category-list-container">
      <div class="header-actions">
        <h1>Categories</h1>
        @if (authService.isAdmin) {
          <button mat-raised-button color="primary" (click)="openCreateDialog()">
            <mat-icon>add</mat-icon>
            Create Category
          </button>
        }
      </div>

      <mat-card class="filter-card">
        <mat-card-content class="filter-form">
          <mat-form-field appearance="outline" class="filter-field">
            <mat-label>Search Categories</mat-label>
            <input matInput [(ngModel)]="searchQuery" (ngModelChange)="onFilterChange()" placeholder="Search by name..." />
            <mat-icon matSuffix>search</mat-icon>
          </mat-form-field>
        </mat-card-content>
      </mat-card>

      <mat-card class="table-card">
        <mat-card-content class="table-container">
          <table mat-table [dataSource]="categories()">
            <ng-container matColumnDef="uniqueId">
              <th mat-header-cell *matHeaderCellDef>Unique ID</th>
              <td mat-cell *matCellDef="let element">{{ formatUniqueId(element.uniqueId, 'CAT') }}</td>
            </ng-container>

            <ng-container matColumnDef="name">
              <th mat-header-cell *matHeaderCellDef>Name</th>
              <td mat-cell *matCellDef="let element">{{ element.name }}</td>
            </ng-container>

            <ng-container matColumnDef="createdAt">
              <th mat-header-cell *matHeaderCellDef>Created Date</th>
              <td mat-cell *matCellDef="let element">{{ element.createdAt | date: 'mediumDate' }}</td>
            </ng-container>

            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef class="actions-header">Actions</th>
              <td mat-cell *matCellDef="let element" class="actions-cell">
                @if (authService.isAdmin) {
                  <button mat-icon-button color="accent" (click)="openEditDialog(element)">
                    <mat-icon>edit</mat-icon>
                  </button>
                  <button mat-icon-button color="warn" (click)="deleteCategory(element)">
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

          @if (categories().length === 0) {
            <div class="no-records">
              <mat-icon>info</mat-icon>
              <span>No categories found.</span>
            </div>
          }

          <mat-paginator
            [length]="totalCount()"
            [pageSize]="pageSize()"
            [pageSizeOptions]="[5, 10, 20]"
            (page)="onPageChange($event)">
          </mat-paginator>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .category-list-container {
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
      padding: 16px 0 0 0 !important;
    }

    .filter-field {
      flex: 1 1 300px;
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
    }
  `]
})
export class CategoryListComponent implements OnInit {
  private categoryService = inject(CategoryService);
  authService = inject(AuthService);
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);

  categories = signal<Category[]>([]);
  totalCount = signal<number>(0);
  pageSize = signal<number>(10);
  pageIndex = signal<number>(0);

  searchQuery = '';

  displayedColumns: string[] = ['uniqueId', 'name', 'createdAt', 'actions'];

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.categoryService
      .getCategories({
        page: this.pageIndex() + 1,
        limit: this.pageSize(),
        search: this.searchQuery || undefined,
      })
      .subscribe({
        next: (res) => {
          this.categories.set(res.data);
          this.totalCount.set(res.total);
        },
      });
  }

  onFilterChange(): void {
    this.pageIndex.set(0);
    this.loadCategories();
  }

  onPageChange(event: PageEvent): void {
    this.pageIndex.set(event.pageIndex);
    this.pageSize.set(event.pageSize);
    this.loadCategories();
  }

  openCreateDialog(): void {
    const dialogRef = this.dialog.open(CategoryDialogComponent, {
      width: '400px',
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.categoryService.createCategory(result.name).subscribe({
          next: () => {
            this.snackBar.open('Category created successfully', 'Close', { duration: 3000 });
            this.loadCategories();
          },
          error: (err) => {
            this.snackBar.open(err.error?.message || 'Error creating category', 'Close', { duration: 4000 });
          },
        });
      }
    });
  }

  openEditDialog(category: Category): void {
    const dialogRef = this.dialog.open(CategoryDialogComponent, {
      width: '400px',
      data: { category },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.categoryService.updateCategory(category.id, result.name).subscribe({
          next: () => {
            this.snackBar.open('Category updated successfully', 'Close', { duration: 3000 });
            this.loadCategories();
          },
          error: (err) => {
            this.snackBar.open(err.error?.message || 'Error updating category', 'Close', { duration: 4000 });
          },
        });
      }
    });
  }

  deleteCategory(category: Category): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '350px',
      data: {
        title: 'Delete Category',
        message: `Are you sure you want to delete category "${category.name}"? This will soft delete it.`,
      },
    });

    dialogRef.afterClosed().subscribe((confirmed) => {
      if (confirmed) {
        this.categoryService.deleteCategory(category.id).subscribe({
          next: () => {
            this.snackBar.open('Category deleted successfully', 'Close', { duration: 3000 });
            this.loadCategories();
          },
          error: (err) => {
            this.snackBar.open(err.error?.message || 'Error deleting category', 'Close', { duration: 4000 });
          },
        });
      }
    });
  }

  formatUniqueId(id: string, prefix: string = 'CAT'): string {
    if (!id) return '';
    const parts = id.split('-');
    return `${prefix}-${parts[0].toUpperCase()}`;
  }
}
