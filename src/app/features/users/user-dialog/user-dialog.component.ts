import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { UserDialogData } from './user-dialog.data';

@Component({
  selector: 'app-user-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
  ],
  template: `
    <h2 mat-dialog-title>{{ isEditMode ? 'Edit User' : 'Create User' }}</h2>
    <mat-dialog-content>
      <form [formGroup]="userForm">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Email Address</mat-label>
          <input matInput type="email" formControlName="email" />
          @if (userForm.get('email')?.hasError('email')) {
            <mat-error>Please enter a valid email address</mat-error>
          }
          @if (userForm.get('email')?.hasError('required')) {
            <mat-error>Email is required</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>{{ isEditMode ? 'Password (leave blank to keep unchanged)' : 'Password' }}</mat-label>
          <input matInput type="password" formControlName="password" />
          @if (userForm.get('password')?.hasError('minlength')) {
            <mat-error>Password must be at least 6 characters long</mat-error>
          }
          @if (userForm.get('password')?.hasError('required')) {
            <mat-error>Password is required</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Role</mat-label>
          <mat-select formControlName="role">
            <mat-option value="USER">USER</mat-option>
            <mat-option value="ADMIN">ADMIN</mat-option>
          </mat-select>
          @if (userForm.get('role')?.hasError('required')) {
            <mat-error>Role is required</mat-error>
          }
        </mat-form-field>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="onCancel()">Cancel</button>
      <button mat-raised-button color="primary" [disabled]="userForm.invalid" (click)="onSave()">Save</button>
    </mat-dialog-actions>
  `,
  styles: [`
    .full-width {
      width: 100%;
      margin-bottom: 12px;
    }
  `]
})
export class UserDialogComponent {
  private fb = inject(FormBuilder);
  public dialogRef = inject(MatDialogRef<UserDialogComponent>);
  public data = inject<UserDialogData>(MAT_DIALOG_DATA);

  isEditMode = false;
  userForm: FormGroup;

  constructor() {
    this.isEditMode = !!this.data?.user;
    this.userForm = this.fb.group({
      email: [this.data?.user?.email || '', [Validators.required, Validators.email]],
      password: ['', this.isEditMode ? [Validators.minLength(6)] : [Validators.required, Validators.minLength(6)]],
      role: [this.data?.user?.role || 'USER', [Validators.required]],
    });
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  onSave(): void {
    if (this.userForm.invalid) return;
    const val = this.userForm.value;
    if (this.isEditMode && !val.password) {
      delete val.password;
    }
    this.dialogRef.close(val);
  }
}
