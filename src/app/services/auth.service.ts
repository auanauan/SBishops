import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { User, LoginDto, CreateUserDto, AuthResponse, UserProfile } from '../models';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly apiUrl = 'https://api.escuelajs.co/api/v1/auth';
  private readonly usersUrl = 'https://api.escuelajs.co/api/v1/users';

  private currentUserSubject = new BehaviorSubject<UserProfile | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(
    private http: HttpClient,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    // Check if user is already logged in
    this.checkAuthStatus();
  }

  // Login user
  login(credentials: LoginDto): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, credentials)
      .pipe(
        tap(response => {
          this.setTokens(response.access_token, response.refresh_token);
          this.getUserProfile().subscribe();
        })
      );
  }

  // Register new user
  register(userData: CreateUserDto): Observable<User> {
    return this.http.post<User>(`${this.usersUrl}`, userData);
  }

  // Logout user
  logout(): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
    }
    this.currentUserSubject.next(null);
  }

  // Get user profile
  getUserProfile(): Observable<UserProfile> {
    return this.http.get<UserProfile>(`${this.apiUrl}/profile`)
      .pipe(
        tap(user => this.currentUserSubject.next(user))
      );
  }

  // Check if user is authenticated
  isAuthenticated(): boolean {
    if (isPlatformBrowser(this.platformId)) {
      return !!localStorage.getItem('access_token');
    }
    return false;
  }

  // Get access token
  getAccessToken(): string | null {
    if (isPlatformBrowser(this.platformId)) {
      return localStorage.getItem('access_token');
    }
    return null;
  }

  // Refresh token
  refreshToken(): Observable<AuthResponse> {
    if (isPlatformBrowser(this.platformId)) {
      const refreshToken = localStorage.getItem('refresh_token');
      return this.http.post<AuthResponse>(`${this.apiUrl}/refresh-token`, {
        refreshToken
      }).pipe(
        tap(response => {
          this.setTokens(response.access_token, response.refresh_token);
        })
      );
    }
    throw new Error('Cannot refresh token on server side');
  }

  // Private methods
  private setTokens(accessToken: string, refreshToken: string): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('access_token', accessToken);
      localStorage.setItem('refresh_token', refreshToken);
    }
  }

  private checkAuthStatus(): void {
    if (this.isAuthenticated()) {
      this.getUserProfile().subscribe({
        error: () => {
          // If profile fetch fails, logout user
          this.logout();
        }
      });
    }
  }
}
