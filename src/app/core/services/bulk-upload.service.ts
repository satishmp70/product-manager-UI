import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse } from '../models';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class BulkUploadService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/bulk-upload`;

  uploadBulk(file: File): Observable<ApiResponse<{ jobId: string }>> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<ApiResponse<{ jobId: string }>>(this.apiUrl, formData);
  }

  getJobStatus(jobId: string): Observable<ApiResponse<any>> {
    return this.http.get<ApiResponse<any>>(`${this.apiUrl}/status/${jobId}`);
  }
}
