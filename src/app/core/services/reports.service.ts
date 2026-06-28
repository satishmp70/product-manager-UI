import { Injectable, inject } from '@angular/core';
import { HttpParams } from '@angular/common/http';
import { AuthService } from './auth.service';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class ReportsService {
  private authService = inject(AuthService);
  private apiUrl = `${environment.apiUrl}/reports`;

  private buildParams(filters: {
    search?: string;
    categoryId?: string;
    minPrice?: number;
    maxPrice?: number;
    startDate?: string;
    endDate?: string;
  }): string {
    let httpParams = new HttpParams();
    if (filters.search) httpParams = httpParams.set('search', filters.search);
    if (filters.categoryId) httpParams = httpParams.set('categoryId', filters.categoryId);
    if (filters.minPrice !== undefined && filters.minPrice !== null)
      httpParams = httpParams.set('minPrice', filters.minPrice.toString());
    if (filters.maxPrice !== undefined && filters.maxPrice !== null)
      httpParams = httpParams.set('maxPrice', filters.maxPrice.toString());
    if (filters.startDate) httpParams = httpParams.set('startDate', filters.startDate);
    if (filters.endDate) httpParams = httpParams.set('endDate', filters.endDate);
    return httpParams.toString();
  }

  /**
   * Use native fetch() instead of Angular HttpClient for file downloads.
   * This guarantees the blob has the right MIME type and the anchor
   * download attribute is respected by the browser.
   */
  private async fetchAndDownload(
    endpoint: string,
    filename: string,
    mimeType: string,
    filters: any
  ): Promise<void> {
    const params = this.buildParams(filters);
    const url = `${this.apiUrl}/${endpoint}${params ? '?' + params : ''}`;
    const token = this.authService.token;

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': token ? `Bearer ${token}` : '',
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Report generation failed (${response.status}): ${errorText}`);
    }

    const responseType = response.headers.get('content-type') || '';
    if (!responseType.toLowerCase().includes(mimeType.split(';')[0].toLowerCase())) {
      const errorText = await response.text();
      throw new Error(`Server returned an invalid report file: ${errorText || responseType}`);
    }

    const blob = await response.blob();
    const serverFilename = this.getFilename(response.headers.get('content-disposition'));
    const downloadFilename = serverFilename || filename;

    // Reconstruct blob with explicit MIME type
    let finalBlob: Blob;
    if (downloadFilename.endsWith('.csv')) {
      // Prepend UTF-8 BOM so Excel opens without garbled characters
      const bom = new Uint8Array([0xEF, 0xBB, 0xBF]);
      finalBlob = new Blob([bom, blob], { type: 'text/csv;charset=utf-8;' });
    } else {
      finalBlob = new Blob([blob], { type: mimeType });
    }

    // Trigger download with correct filename
    const objectUrl = URL.createObjectURL(finalBlob);
    const a = document.createElement('a');
    a.style.display = 'none';
    a.href = objectUrl;
    a.download = downloadFilename;
    document.body.appendChild(a);
    a.click();

    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(objectUrl);
    }, 300);
  }

  private getFilename(contentDisposition: string | null): string | null {
    const match = contentDisposition?.match(/filename="?([^"]+)"?/i);
    return match?.[1] || null;
  }

  async downloadCsv(filters: any): Promise<void> {
    return this.fetchAndDownload(
      'csv',
      'products_report.csv',
      'text/csv;charset=utf-8;',
      filters
    );
  }

  async downloadXlsx(filters: any): Promise<void> {
    return this.fetchAndDownload(
      'xlsx',
      'products_report.xlsx',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      filters
    );
  }
}
