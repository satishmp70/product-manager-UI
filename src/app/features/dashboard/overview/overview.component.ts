import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProductService } from '../../../core/services/product.service';
import { CategoryService } from '../../../core/services/category.service';
import { UserService } from '../../../core/services/user.service';
import { AuthService } from '../../../core/services/auth.service';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';

@Component({
  selector: 'app-overview',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatIconModule, MatTableModule],
  template: `
    <div class="overview-content">
      <h1 class="page-title">Dashboard Overview</h1>

      <div class="stats-grid">
        <mat-card class="stat-card products-stat">
          <mat-card-header>
            <div mat-card-avatar class="stat-icon-container">
              <mat-icon>shopping_bag</mat-icon>
            </div>
            <mat-card-title>Products</mat-card-title>
            <mat-card-subtitle>Active inventory items</mat-card-subtitle>
          </mat-card-header>
          <mat-card-content>
            <p class="stat-value">{{ productCount() }}</p>
          </mat-card-content>
        </mat-card>

        <mat-card class="stat-card categories-stat">
          <mat-card-header>
            <div mat-card-avatar class="stat-icon-container">
              <mat-icon>category</mat-icon>
            </div>
            <mat-card-title>Categories</mat-card-title>
            <mat-card-subtitle>Product classifications</mat-card-subtitle>
          </mat-card-header>
          <mat-card-content>
            <p class="stat-value">{{ categoryCount() }}</p>
          </mat-card-content>
        </mat-card>

        @if (authService.isAdmin) {
          <mat-card class="stat-card users-stat">
            <mat-card-header>
              <div mat-card-avatar class="stat-icon-container">
                <mat-icon>people</mat-icon>
              </div>
              <mat-card-title>Users</mat-card-title>
              <mat-card-subtitle>Registered employees</mat-card-subtitle>
            </mat-card-header>
            <mat-card-content>
              <p class="stat-value">{{ userCount() }}</p>
            </mat-card-content>
          </mat-card>
        }
      </div>

      <div class="recent-section">
        <mat-card class="recent-card">
          <mat-card-header>
            <mat-card-title>Recently Added Products</mat-card-title>
            <mat-card-subtitle>Latest entries in the system</mat-card-subtitle>
          </mat-card-header>
          <mat-card-content class="table-container">
            <table mat-table [dataSource]="recentProducts()">
              <ng-container matColumnDef="name">
                <th mat-header-cell *matHeaderCellDef>Name</th>
                <td mat-cell *matCellDef="let element">{{ element.name }}</td>
              </ng-container>

              <ng-container matColumnDef="price">
                <th mat-header-cell *matHeaderCellDef>Price</th>
                <td mat-cell *matCellDef="let element">{{ element.price | currency: 'INR' }}</td>
              </ng-container>

              <ng-container matColumnDef="category">
                <th mat-header-cell *matHeaderCellDef>Category</th>
                <td mat-cell *matCellDef="let element">{{ element.category?.name || 'N/A' }}</td>
              </ng-container>

              <ng-container matColumnDef="createdAt">
                <th mat-header-cell *matHeaderCellDef>Created Date</th>
                <td mat-cell *matCellDef="let element">{{ element.createdAt | date: 'medium' }}</td>
              </ng-container>

              <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
              <tr mat-row *matRowDef="let row; columns: displayedColumns"></tr>
            </table>

            @if (recentProducts().length === 0) {
              <div class="no-records">
                <mat-icon>info</mat-icon>
                <span>No products found. Start by creating categories and products!</span>
              </div>
            }
          </mat-card-content>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .overview-content {
      padding: 8px;
    }

    .page-title {
      font-size: 28px;
      font-weight: 700;
      color: #2c3e50;
      margin-bottom: 24px;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 24px;
      margin-bottom: 32px;
    }

    .stat-card {
      border-radius: 12px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
      border: 1px solid rgba(0, 0, 0, 0.05);
      transition: transform 0.2s ease, box-shadow 0.2s ease;
      background: white;
    }

    .stat-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
    }

    .stat-icon-container {
      display: flex;
      justify-content: center;
      align-items: center;
      width: 48px;
      height: 48px;
      border-radius: 50px;
      color: white;
    }

    .products-stat .stat-icon-container {
      background-color: #3f51b5;
    }

    .categories-stat .stat-icon-container {
      background-color: #00bcd4;
    }

    .users-stat .stat-icon-container {
      background-color: #ff9800;
    }

    .stat-value {
      font-size: 36px;
      font-weight: 700;
      color: #2c3e50;
      margin: 16px 0 0 0;
      text-align: right;
    }

    .recent-section {
      margin-top: 24px;
    }

    .recent-card {
      border-radius: 12px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
    }

    .table-container {
      margin-top: 16px;
      overflow-x: auto;
    }

    table {
      width: 100%;
    }

    .no-records {
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 32px;
      color: #7f8c8d;
      gap: 8px;
    }

    /* Dark Mode styling overrides in layouts */
    :host-context(.dark-mode) {
      .page-title {
        color: white;
      }
      .stat-card, .recent-card {
        background-color: #1a1a24;
        border-color: #2d2d3a;
        color: white;
      }
      .stat-value {
        color: #e0e0e0;
      }
      th {
        color: #b0bec5;
      }
      td {
        color: #ffffff;
      }
    }
  `]
})
export class OverviewComponent implements OnInit {
  private productService = inject(ProductService);
  private categoryService = inject(CategoryService);
  private userService = inject(UserService);
  authService = inject(AuthService);

  productCount = signal<number>(0);
  categoryCount = signal<number>(0);
  userCount = signal<number>(0);
  recentProducts = signal<any[]>([]);

  displayedColumns: string[] = ['name', 'price', 'category', 'createdAt'];

  ngOnInit(): void {
    this.loadStats();
  }

  loadStats(): void {
    // Products count & recent list
    this.productService.getProducts({ page: 1, limit: 5 }).subscribe({
      next: (res) => {
        this.productCount.set(res.total);
        this.recentProducts.set(res.data);
      },
    });

    // Categories count
    this.categoryService.getCategories({ page: 1, limit: 1 }).subscribe({
      next: (res) => this.categoryCount.set(res.total),
    });

    // Users count (Only for Admin)
    if (this.authService.isAdmin) {
      this.userService.getUsers({ page: 1, limit: 1 }).subscribe({
        next: (res) => this.userCount.set(res.total),
      });
    }
  }
}
