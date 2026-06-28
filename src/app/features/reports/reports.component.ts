import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ReportsService } from '../../core/services/reports.service';
import { CategoryService } from '../../core/services/category.service';
import { Category } from '../../core/models';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    MatSnackBarModule,
  ],
  template: `
    <div class="reports-container">
      <h1>Report Generator</h1>

      <mat-card class="filter-card">
        <mat-card-header>
          <mat-card-title>Select Report Filters</mat-card-title>
          <mat-card-subtitle>Configure filters before exporting data</mat-card-subtitle>
        </mat-card-header>

        <mat-card-content class="filter-content">
          <div class="filter-form">
            <mat-form-field appearance="outline" class="filter-field">
              <mat-label>Search Name or SKU</mat-label>
              <input matInput [(ngModel)]="searchQuery" placeholder="Search..." />
            </mat-form-field>

            <mat-form-field appearance="outline" class="filter-field">
              <mat-label>Category</mat-label>
              <mat-select [(ngModel)]="selectedCategoryId">
                <mat-option value="">All Categories</mat-option>
                @for (cat of categories(); track cat.id) {
                  <mat-option [value]="cat.id">{{ cat.name }}</mat-option>
                }
              </mat-select>
            </mat-form-field>

            <div class="range-fields filter-field">
              <mat-form-field appearance="outline" class="half-width">
                <mat-label>Min Price</mat-label>
                <input matInput type="number" [(ngModel)]="minPrice" placeholder="0" />
              </mat-form-field>
              <mat-form-field appearance="outline" class="half-width">
                <mat-label>Max Price</mat-label>
                <input matInput type="number" [(ngModel)]="maxPrice" placeholder="Max" />
              </mat-form-field>
            </div>

            <div class="date-fields filter-field">
              <mat-form-field appearance="outline" class="half-width">
                <mat-label>Start Date</mat-label>
                <input matInput type="date" [(ngModel)]="startDate" />
              </mat-form-field>
              <mat-form-field appearance="outline" class="half-width">
                <mat-label>End Date</mat-label>
                <input matInput type="date" [(ngModel)]="endDate" />
              </mat-form-field>
            </div>
          </div>

          @if (isDownloading()) {
            <div class="download-progress">
              <p>Generating report... Please wait.</p>
              <mat-progress-bar mode="indeterminate"></mat-progress-bar>
            </div>
          }

          <div class="export-actions">
            <button mat-raised-button color="primary" [disabled]="isDownloading()" (click)="downloadXlsx()">
              <mat-icon>insert_drive_file</mat-icon>
              Export Excel (XLSX)
            </button>
            <button mat-raised-button color="accent" [disabled]="isDownloading()" (click)="downloadCsv()">
              <mat-icon>description</mat-icon>
              Export CSV
            </button>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .reports-container {
      display: flex;
      flex-direction: column;
      gap: 16px;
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
      max-width: 800px;
    }

    .filter-content {
      padding: 16px 0 0 0 !important;
    }

    .filter-form {
      display: flex;
      flex-direction: column;
      gap: 8px;
      margin-bottom: 24px;
    }

    .filter-field {
      width: 100%;
    }

    .range-fields, .date-fields {
      display: flex;
      gap: 12px;
    }

    .half-width {
      width: 50%;
    }

    .download-progress {
      margin-bottom: 20px;
      p {
        margin: 0 0 8px 0;
        font-size: 13px;
        color: #7f8c8d;
      }
    }

    .export-actions {
      display: flex;
      gap: 16px;
      button {
        height: 48px;
        font-weight: 600;
      }
    }

    :host-context(.dark-mode) {
      .reports-container h1 {
        color: white;
      }
      .filter-card {
        background-color: #1a1a24;
        border-color: #2d2d3a;
        color: white;
      }
    }
  `]
})
export class ReportsComponent implements OnInit {
  private reportsService = inject(ReportsService);
  private categoryService = inject(CategoryService);
  private snackBar = inject(MatSnackBar);

  categories = signal<Category[]>([]);
  isDownloading = signal<boolean>(false);

  searchQuery = '';
  selectedCategoryId = '';
  minPrice?: number;
  maxPrice?: number;
  startDate = '';
  endDate = '';

  ngOnInit(): void {
    this.categoryService.getCategories({ page: 1, limit: 1000 }).subscribe({
      next: (res) => this.categories.set(res.data),
    });
  }

  getFilters() {
    return {
      search: this.searchQuery || undefined,
      categoryId: this.selectedCategoryId || undefined,
      minPrice: this.minPrice !== null && this.minPrice !== undefined ? this.minPrice : undefined,
      maxPrice: this.maxPrice !== null && this.maxPrice !== undefined ? this.maxPrice : undefined,
      startDate: this.startDate || undefined,
      endDate: this.endDate || undefined,
    };
  }

  downloadCsv(): void {
    this.isDownloading.set(true);
    this.reportsService.downloadCsv(this.getFilters())
      .then(() => {
        this.isDownloading.set(false);
        this.snackBar.open('✅ CSV Report downloaded successfully', 'Close', { duration: 3000 });
      })
      .catch((err) => {
        this.isDownloading.set(false);
        console.error('CSV download error:', err);
        this.snackBar.open('❌ Failed to generate CSV report: ' + (err?.message || 'Unknown error'), 'Close', { duration: 5000 });
      });
  }

  downloadXlsx(): void {
    this.isDownloading.set(true);
    this.reportsService.downloadXlsx(this.getFilters())
      .then(() => {
        this.isDownloading.set(false);
        this.snackBar.open('✅ Excel Report downloaded successfully', 'Close', { duration: 3000 });
      })
      .catch((err) => {
        this.isDownloading.set(false);
        console.error('XLSX download error:', err);
        this.snackBar.open('❌ Failed to generate Excel report: ' + (err?.message || 'Unknown error'), 'Close', { duration: 5000 });
      });
  }
}

