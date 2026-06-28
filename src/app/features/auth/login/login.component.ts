import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
  ],
  template: `
    <div class="login-container">
      <mat-card class="login-card">
        <div class="logo-area">
          <mat-icon class="app-logo">inventory_2</mat-icon>
          <h2>{{ isRegisterMode() ? 'Create an Account' : 'Welcome Back' }}</h2>
          <p class="subtitle">{{ isRegisterMode() ? 'Sign up for Product Manager' : 'Login to manage products and reports' }}</p>
        </div>

        <mat-card-content>
          <form [formGroup]="authForm" (ngSubmit)="onSubmit()">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Email Address</mat-label>
              <input matInput type="email" formControlName="email" placeholder="name@company.com" autocomplete="email" />
              <mat-icon matSuffix>email</mat-icon>
              @if (authForm.get('email')?.hasError('email')) {
                <mat-error>Please enter a valid email address</mat-error>
              }
              @if (authForm.get('email')?.hasError('required')) {
                <mat-error>Email is required</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Password</mat-label>
              <input matInput [type]="hidePassword() ? 'password' : 'text'" formControlName="password" autocomplete="current-password" />
              <button type="button" mat-icon-button matSuffix (click)="hidePassword.set(!hidePassword())" [attr.aria-label]="'Hide password'" [attr.aria-pressed]="hidePassword()">
                <mat-icon>{{ hidePassword() ? 'visibility_off' : 'visibility' }}</mat-icon>
              </button>
              @if (authForm.get('password')?.hasError('minlength')) {
                <mat-error>Password must be at least 6 characters long</mat-error>
              }
              @if (authForm.get('password')?.hasError('required')) {
                <mat-error>Password is required</mat-error>
              }
            </mat-form-field>

            <button mat-raised-button color="primary" class="submit-btn" type="submit" [disabled]="authForm.invalid || isLoading()">
              @if (isLoading()) {
                <mat-spinner diameter="20" class="spinner"></mat-spinner>
              } @else {
                {{ isRegisterMode() ? 'Register' : 'Login' }}
              }
            </button>
          </form>
        </mat-card-content>

        <mat-card-actions class="toggle-mode">
          <button mat-button (click)="toggleMode()">
            {{ isRegisterMode() ? 'Already have an account? Sign In' : "Don't have an account? Sign Up" }}
          </button>
        </mat-card-actions>
      </mat-card>
    </div>
  `,
  styles: [`
    .login-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%);
      padding: 20px;
    }

    .login-card {
      width: 100%;
      max-width: 440px;
      padding: 32px 24px;
      border-radius: 16px;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.25);
      background: rgba(255, 255, 255, 0.95);
      backdrop-filter: blur(10px);
    }

    .logo-area {
      text-align: center;
      margin-bottom: 32px;
    }

    .app-logo {
      font-size: 48px;
      height: 48px;
      width: 48px;
      color: #1e3c72;
      margin-bottom: 12px;
    }

    h2 {
      margin: 0;
      font-weight: 700;
      color: #2c3e50;
      font-size: 24px;
    }

    .subtitle {
      margin: 4px 0 0 0;
      color: #7f8c8d;
      font-size: 14px;
    }

    .full-width {
      width: 100%;
      margin-bottom: 16px;
    }

    .submit-btn {
      width: 100%;
      padding: 12px;
      font-size: 16px;
      font-weight: 600;
      height: 48px;
      border-radius: 8px;
      margin-top: 8px;
      display: flex;
      justify-content: center;
      align-items: center;
    }

    .spinner {
      margin: 0 auto;
    }

    .toggle-mode {
      justify-content: center;
      margin-top: 16px;
    }
  `]
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private snackBar = inject(MatSnackBar);

  isRegisterMode = signal<boolean>(false);
  hidePassword = signal<boolean>(true);
  isLoading = signal<boolean>(false);

  authForm: FormGroup = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  toggleMode(): void {
    this.isRegisterMode.set(!this.isRegisterMode());
    this.authForm.reset();
  }

  onSubmit(): void {
    if (this.authForm.invalid) return;

    const { email, password } = this.authForm.value;
    this.isLoading.set(true);

    if (this.isRegisterMode()) {
      this.authService.register(email, password).subscribe({
        next: (res) => {
          this.isLoading.set(false);
          if (res.success) {
            this.snackBar.open('Registration successful! Please login.', 'Close', { duration: 4000 });
            this.isRegisterMode.set(false);
            this.authForm.reset();
          }
        },
        error: (err) => {
          this.isLoading.set(false);
          const errorMsg = err.error?.message || 'Registration failed';
          this.snackBar.open(errorMsg, 'Close', { duration: 4000 });
        }
      });
    } else {
      this.authService.login(email, password).subscribe({
        next: (res) => {
          this.isLoading.set(false);
          if (res.success) {
            this.snackBar.open('Welcome back!', 'Close', { duration: 2000 });
            this.router.navigate(['/dashboard']);
          }
        },
        error: (err) => {
          this.isLoading.set(false);
          const errorMsg = err.error?.message || 'Login failed. Check your credentials.';
          this.snackBar.open(errorMsg, 'Close', { duration: 4000 });
        }
      });
    }
  }
}
