import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap, catchError, of, throwError } from 'rxjs';
import { ApiResponse, User } from '../models';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private apiUrl = `${environment.apiUrl}/auth`;

  // Signal for reactive authentication state
  currentUser = signal<User | null>(null);

  constructor() {
    this.loadUserFromStorage();
  }

  get token(): string | null {
    return localStorage.getItem('accessToken');
  }

  get refreshTokenValue(): string | null {
    return localStorage.getItem('refreshToken');
  }

  get isAdmin(): boolean {
    return this.currentUser()?.role === 'ADMIN';
  }

  get isAuthenticated(): boolean {
    return !!this.token;
  }

  register(email: string, password: string): Observable<ApiResponse<Omit<User, 'password'>>> {
    return this.http.post<ApiResponse<Omit<User, 'password'>>>(`${this.apiUrl}/register`, { email, password });
  }

  login(email: string, password: string): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/login`, { email, password }).pipe(
      tap((res) => {
        if (res.success && res.data) {
          localStorage.setItem('accessToken', res.data.accessToken);
          localStorage.setItem('refreshToken', res.data.refreshToken);
          this.currentUser.set(res.data.user);
        }
      })
    );
  }

  refreshToken(): Observable<ApiResponse<any>> {
    const token = this.refreshTokenValue;
    if (!token) return throwError(() => new Error('No refresh token available'));

    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/refresh`, { refreshToken: token }).pipe(
      tap((res) => {
        if (res.success && res.data) {
          localStorage.setItem('accessToken', res.data.accessToken);
          localStorage.setItem('refreshToken', res.data.refreshToken);
          this.currentUser.set(res.data.user);
        }
      }),
      catchError((err) => {
        this.logout();
        return throwError(() => err);
      })
    );
  }

  logout(): void {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    this.currentUser.set(null);
    this.router.navigate(['/login']);
  }

  private loadUserFromStorage(): void {
    const token = this.token;
    if (token) {
      try {
        // Decode payload from JWT token to populate current user info
        const payloadBase64 = token.split('.')[1];
        const payloadJson = atob(payloadBase64);
        const payload = JSON.parse(payloadJson);
        this.currentUser.set({
          id: payload.sub,
          email: payload.email,
          role: payload.role,
          createdAt: '',
          updatedAt: '',
        });
      } catch (e) {
        this.logout();
      }
    }
  }
}
