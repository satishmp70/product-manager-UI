import { Component, OnDestroy, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BulkUploadService } from '../../core/services/bulk-upload.service';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTableModule } from '@angular/material/table';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { Subscription, interval, switchMap, takeWhile } from 'rxjs';

interface BulkUploadError {
  row: number;
  name?: string;
  error: string;
}

@Component({
  selector: 'app-bulk-upload',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    MatTableModule,
    MatSnackBarModule,
  ],
  template: `
    <div class="bulk-upload-container">
      <h1>Bulk Upload Products</h1>

      <div class="upload-grid">
        <mat-card class="upload-card">
          <mat-card-header>
            <mat-card-title>Upload Data File</mat-card-title>
            <mat-card-subtitle>Supported formats: CSV, Excel (.xlsx)</mat-card-subtitle>
          </mat-card-header>

          <mat-card-content class="upload-content">
            <div class="dropzone" (click)="fileInput.click()">
              <mat-icon class="upload-icon">cloud_upload</mat-icon>
              @if (selectedFile()) {
                <p class="file-info">{{ selectedFile()?.name }} ({{ (selectedFile()?.size || 0) / 1024 | number: '1.0-1' }} KB)</p>
              } @else {
                <p>Click or Drag file here to upload</p>
              }
              <input #fileInput type="file" style="display: none" (change)="onFileSelected($event)" accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" />
            </div>

            <button mat-raised-button color="primary" class="upload-btn" [disabled]="!selectedFile() || isUploading()" (click)="upload()">
              <mat-icon>play_arrow</mat-icon>
              Start Upload
            </button>
          </mat-card-content>
        </mat-card>

        @if (jobId()) {
          <mat-card class="status-card">
            <mat-card-header>
              <mat-card-title>Upload Job Progress</mat-card-title>
              <mat-card-subtitle>Job ID: {{ jobId() }}</mat-card-subtitle>
            </mat-card-header>
            <mat-card-content class="status-content">
              <div class="status-badge" [class.completed]="status() === 'COMPLETED'" [class.processing]="status() === 'PROCESSING'" [class.failed]="status() === 'FAILED'">
                {{ status() }}
              </div>

              <div class="progress-section">
                <mat-progress-bar mode="determinate" [value]="progressPercentage()"></mat-progress-bar>
                <div class="progress-stats">
                  <span>Processed: {{ totalProcessed() }}</span>
                  <span class="success-text">Success: {{ totalSuccess() }}</span>
                  <span class="failed-text">Failed: {{ totalFailed() }}</span>
                </div>
              </div>

              @if (errors().length > 0) {
                <div class="errors-section">
                  <h3>Import Error Report ({{ errors().length }} errors)</h3>
                  <div class="errors-table-container">
                    <table mat-table [dataSource]="errors()">
                      <ng-container matColumnDef="row">
                        <th mat-header-cell *matHeaderCellDef>Row</th>
                        <td mat-cell *matCellDef="let element">{{ element.row }}</td>
                      </ng-container>

                      <ng-container matColumnDef="name">
                        <th mat-header-cell *matHeaderCellDef>Product</th>
                        <td mat-cell *matCellDef="let element">{{ element.name || 'N/A' }}</td>
                      </ng-container>

                      <ng-container matColumnDef="error">
                        <th mat-header-cell *matHeaderCellDef>Error Message</th>
                        <td mat-cell *matCellDef="let element" class="error-text">{{ element.error }}</td>
                      </ng-container>

                      <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
                      <tr mat-row *matRowDef="let row; columns: displayedColumns"></tr>
                    </table>
                  </div>
                </div>
              }
            </mat-card-content>
          </mat-card>
        }
      </div>
    </div>
  `,
  styles: [`
    .bulk-upload-container {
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

    .upload-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(360px, 1fr));
      gap: 24px;
    }

    .upload-card, .status-card {
      border-radius: 12px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.05);
    }

    .upload-content {
      display: flex;
      flex-direction: column;
      gap: 20px;
      padding: 16px 0 0 0 !important;
    }

    .dropzone {
      border: 2px dashed #bdc3c7;
      border-radius: 8px;
      padding: 40px 20px;
      text-align: center;
      cursor: pointer;
      background-color: #fafbfc;
      transition: background-color 0.2s ease, border-color 0.2s ease;
    }

    .dropzone:hover {
      background-color: #f1f2f6;
      border-color: #3f51b5;
    }

    .upload-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      color: #95a5a6;
      margin-bottom: 8px;
    }

    .file-info {
      font-weight: 600;
      color: #2c3e50;
    }

    .upload-btn {
      align-self: flex-end;
      height: 44px;
    }

    .status-badge {
      display: inline-block;
      padding: 6px 14px;
      border-radius: 4px;
      font-weight: 700;
      font-size: 13px;
      margin-bottom: 16px;
    }

    .completed {
      background-color: #d4edda;
      color: #155724;
    }

    .processing {
      background-color: #fff3cd;
      color: #856404;
    }

    .failed {
      background-color: #f8d7da;
      color: #721c24;
    }

    .progress-section {
      margin-bottom: 24px;
    }

    .progress-stats {
      display: flex;
      justify-content: space-between;
      margin-top: 8px;
      font-weight: 600;
      font-size: 14px;
    }

    .success-text {
      color: #2e7d32;
    }

    .failed-text {
      color: #c62828;
    }

    .errors-section {
      margin-top: 16px;
      h3 {
        margin: 0 0 12px 0;
        color: #c62828;
        font-weight: 600;
      }
    }

    .errors-table-container {
      max-height: 300px;
      overflow-y: auto;
      border: 1px solid #e9ecef;
      border-radius: 6px;
    }

    table {
      width: 100%;
    }

    .error-text {
      color: #c62828;
    }

    :host-context(.dark-mode) {
      .bulk-upload-container h1 {
        color: white;
      }
      .upload-card, .status-card {
        background-color: #1a1a24;
        border-color: #2d2d3a;
        color: white;
      }
      .dropzone {
        background-color: #121218;
        border-color: #2d2d3a;
        color: #b0bec5;
      }
      .file-info {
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
export class BulkUploadComponent implements OnDestroy {
  private bulkService = inject(BulkUploadService);
  private snackBar = inject(MatSnackBar);

  selectedFile = signal<File | null>(null);
  isUploading = signal<boolean>(false);
  
  jobId = signal<string | null>(null);
  status = signal<string>('PENDING');
  totalProcessed = signal<number>(0);
  totalSuccess = signal<number>(0);
  totalFailed = signal<number>(0);
  errors = signal<BulkUploadError[]>([]);

  displayedColumns: string[] = ['row', 'name', 'error'];
  private pollingSub?: Subscription;

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) {
      this.selectedFile.set(file);
    }
  }

  upload(): void {
    const file = this.selectedFile();
    if (!file) return;

    this.isUploading.set(true);
    this.bulkService.uploadBulk(file).subscribe({
      next: (res) => {
        this.isUploading.set(false);
        this.selectedFile.set(null);
        if (res.success && res.data) {
          this.jobId.set(res.data.jobId);
          this.snackBar.open('Import job queued successfully', 'Close', { duration: 3000 });
          this.startPolling(res.data.jobId);
        }
      },
      error: (err) => {
        this.isUploading.set(false);
        this.snackBar.open(err.error?.message || 'Error triggering import', 'Close', { duration: 4000 });
      }
    });
  }

  startPolling(jobId: string): void {
    if (this.pollingSub) {
      this.pollingSub.unsubscribe();
    }

    this.pollingSub = interval(1500)
      .pipe(
        switchMap(() => this.bulkService.getJobStatus(jobId)),
        takeWhile((res) => res.data?.status === 'PROCESSING', true)
      )
      .subscribe({
        next: (res) => {
          if (res.success && res.data) {
            const data = res.data;
            this.status.set(data.status);
            this.totalProcessed.set(data.totalProcessed);
            this.totalSuccess.set(data.totalSuccess);
            this.totalFailed.set(data.totalFailed);
            this.errors.set(data.errors);
          }
        },
        error: (err) => {
          this.status.set('FAILED');
          this.snackBar.open('Error querying import status', 'Close', { duration: 4000 });
        }
      });
  }

  progressPercentage(): number {
    const processed = this.totalProcessed();
    const success = this.totalSuccess();
    const failed = this.totalFailed();
    
    // In our simplified background job, totalRecords is not pre-calculated because it is streamed!
    // So we calculate percent based on current finished vs sum. Let's make it 100 if completed, else intermediate.
    if (this.status() === 'COMPLETED') return 100;
    if (this.status() === 'FAILED') return 100;
    
    // Just a placeholder determinant
    return Math.min(((success + failed) / Math.max(1, processed)) * 95, 95);
  }

  ngOnDestroy(): void {
    if (this.pollingSub) {
      this.pollingSub.unsubscribe();
    }
  }
}
