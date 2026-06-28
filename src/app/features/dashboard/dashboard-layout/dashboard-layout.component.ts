import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatListModule } from '@angular/material/list';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';

@Component({
  selector: 'app-dashboard-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatSidenavModule,
    MatToolbarModule,
    MatListModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
  ],
  template: `
    <div class="app-container" [class.dark-mode]="isDarkMode()">
      <mat-toolbar color="primary" class="main-header">
        <button mat-icon-button (click)="sidenav.toggle()">
          <mat-icon>menu</mat-icon>
        </button>
        <mat-icon class="header-logo">inventory_2</mat-icon>
        <span class="app-title">Product Manager</span>

        <span class="spacer"></span>

        <button mat-icon-button (click)="toggleDarkMode()">
          <mat-icon>{{ isDarkMode() ? 'light_mode' : 'dark_mode' }}</mat-icon>
        </button>

        <button mat-button [matMenuTriggerFor]="userMenu" class="user-menu-btn">
          <mat-icon>account_circle</mat-icon>
          <span class="user-email">{{ authService.currentUser()?.email }}</span>
        </button>
        <mat-menu #userMenu="matMenu" xPosition="before">
          <div class="user-info-pane">
            <p class="role-badge" [class.admin-badge]="authService.isAdmin">
              {{ authService.currentUser()?.role }}
            </p>
          </div>
          <hr />
          <button mat-menu-item (click)="logout()">
            <mat-icon>logout</mat-icon>
            <span>Logout</span>
          </button>
        </mat-menu>
      </mat-toolbar>

      <mat-sidenav-container class="sidenav-container">
        <mat-sidenav #sidenav mode="side" opened class="app-sidebar">
          <mat-nav-list>
            <a mat-list-item routerLink="/dashboard" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">
              <mat-icon matListItemIcon>dashboard</mat-icon>
              <span matListItemTitle>Overview</span>
            </a>
            
            <a mat-list-item routerLink="/dashboard/products" routerLinkActive="active">
              <mat-icon matListItemIcon>shopping_bag</mat-icon>
              <span matListItemTitle>Products</span>
            </a>

            <a mat-list-item routerLink="/dashboard/categories" routerLinkActive="active">
              <mat-icon matListItemIcon>category</mat-icon>
              <span matListItemTitle>Categories</span>
            </a>

            <!-- Admin Only Navigation Links -->
            @if (authService.isAdmin) {
              <a mat-list-item routerLink="/dashboard/users" routerLinkActive="active">
                <mat-icon matListItemIcon>people</mat-icon>
                <span matListItemTitle>Users</span>
              </a>

              <a mat-list-item routerLink="/dashboard/bulk-upload" routerLinkActive="active">
                <mat-icon matListItemIcon>cloud_upload</mat-icon>
                <span matListItemTitle>Bulk Upload</span>
              </a>

              <a mat-list-item routerLink="/dashboard/reports" routerLinkActive="active">
                <mat-icon matListItemIcon>analytics</mat-icon>
                <span matListItemTitle>Reports</span>
              </a>
            }
          </mat-nav-list>
        </mat-sidenav>

        <mat-sidenav-content class="content-pane">
          <div class="container-fluid">
            <router-outlet></router-outlet>
          </div>
        </mat-sidenav-content>
      </mat-sidenav-container>
    </div>
  `,
  styles: [`
    .app-container {
      display: flex;
      flex-direction: column;
      height: 100vh;
      width: 100vw;
      overflow: hidden;
      font-family: 'Inter', sans-serif;
    }

    .main-header {
      z-index: 2;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.15);
      background: linear-gradient(90deg, #1e3c72 0%, #2a5298 100%);
      color: white;
      height: 64px;
      display: flex;
      align-items: center;
    }

    .header-logo {
      margin-left: 12px;
      margin-right: 8px;
    }

    .app-title {
      font-weight: 600;
      font-size: 18px;
      letter-spacing: 0.5px;
    }

    .spacer {
      flex: 1 1 auto;
    }

    .user-menu-btn {
      display: flex;
      align-items: center;
      color: white;
      font-weight: 500;
    }

    .user-email {
      margin-left: 8px;
      max-width: 150px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .sidenav-container {
      flex: 1;
      height: calc(100% - 64px);
    }

    .app-sidebar {
      width: 240px;
      background-color: #f8f9fa;
      border-right: 1px solid #e9ecef;
      box-shadow: 2px 0 5px rgba(0,0,0,0.02);
    }

    .content-pane {
      background-color: #f1f3f6;
      padding: 24px;
      overflow-y: auto;
    }

    /* Active nav item */
    .active {
      background-color: #e9ecef !important;
      color: #1e3c72 !important;
      font-weight: 600;
      border-left: 4px solid #1e3c72;
    }

    .user-info-pane {
      padding: 16px;
      text-align: center;
    }

    .role-badge {
      display: inline-block;
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 600;
      background-color: #e2e3e5;
      color: #383d41;
      margin: 0;
    }

    .admin-badge {
      background-color: #cce5ff;
      color: #004085;
    }

    hr {
      border: 0;
      border-top: 1px solid #e9ecef;
      margin: 0;
    }

    /* Dark Mode styling */
    .dark-mode {
      .app-sidebar {
        background-color: #1a1a24;
        border-right: 1px solid #2d2d3a;
        color: #e0e0e0;
      }
      .active {
        background-color: #2d2d3a !important;
        color: #64b5f6 !important;
        border-left-color: #64b5f6;
      }
      .content-pane {
        background-color: #121218;
        color: #ffffff;
      }
    }
  `]
})
export class DashboardLayoutComponent {
  authService = inject(AuthService);
  isDarkMode = signal<boolean>(false);

  constructor() {
    // Restore saved preference
    const saved = localStorage.getItem('darkMode');
    if (saved === 'true') {
      this.isDarkMode.set(true);
      document.body.classList.add('dark-mode');
    }
  }

  toggleDarkMode(): void {
    const next = !this.isDarkMode();
    this.isDarkMode.set(next);
    // Apply to body so Material overlays (dialogs, menus, snackbars) also get dark styling
    if (next) {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
    localStorage.setItem('darkMode', String(next));
  }

  logout(): void {
    this.authService.logout();
  }
}
