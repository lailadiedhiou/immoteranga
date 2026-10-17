import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, of, throwError } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { LoginRequest, RegisterRequest, AuthResponse } from '../../shared/models/auth.model';
import { Utilisateur } from '../../shared/models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly AUTH_URL = `${environment.apiUrl}/auth`;
  private currentUser: AuthResponse | null = null;
  private authStateSubject = new BehaviorSubject<boolean>(false);
  authState$ = this.authStateSubject.asObservable();

  constructor(private http: HttpClient) {
    this.loadUserFromStorage();
  }

  login(request: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.AUTH_URL}/connexion`, request).pipe(
      tap((response: AuthResponse) => {
        this.storeAuthData(response);
      }),
      catchError(this.handleError)
    );
  }

  register(request: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.AUTH_URL}/inscription`, request).pipe(
      tap((response: AuthResponse) => {
        this.storeAuthData(response);
      }),
      catchError(this.handleError)
    );
  }

  getCurrentUser(): Observable<Utilisateur> {
    return this.http.get<Utilisateur>(`${this.AUTH_URL}/me`).pipe(
      catchError(this.handleError)
    );
  }

  getToken(): string | null {
    if (this.currentUser?.token) {
      return this.currentUser.token;
    }
    return localStorage.getItem(environment.jwtKey);
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  getRole(): string | null {
    if (this.currentUser?.role) {
      return this.currentUser.role;
    }
    const token = this.getToken();
    if (!token) {
      return null;
    }
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.role || payload.sub || null;
    } catch {
      return null;
    }
  }

  getUserId(): number | null {
    if (this.currentUser?.userId) {
      return this.currentUser.userId;
    }
    const token = this.getToken();
    if (!token) {
      return null;
    }
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.userId || payload.id || null;
    } catch {
      return null;
    }
  }

  logout(): void {
    this.currentUser = null;
    localStorage.removeItem(environment.jwtKey);
    this.authStateSubject.next(false);
  }

  private storeAuthData(response: AuthResponse): void {
    this.currentUser = response;
    localStorage.setItem(environment.jwtKey, response.token);
    this.authStateSubject.next(true);
  }

  private loadUserFromStorage(): void {
    const token = localStorage.getItem(environment.jwtKey);
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        this.currentUser = {
          token,
          type: 'Bearer',
          userId: payload.userId || payload.id || 0,
          email: payload.email || payload.sub || '',
          role: payload.role || '',
          prenom: payload.prenom || '',
          nom: payload.nom || ''
        };
        this.authStateSubject.next(true);
      } catch {
        localStorage.removeItem(environment.jwtKey);
      }
    }
  }

  private handleError(error: any): Observable<never> {
    let errorMessage = 'Une erreur inattendue s\'est produite.';
    if (error.error?.message) {
      errorMessage = error.error.message;
    } else if (error.status === 0) {
      errorMessage = 'Impossible de se connecter au serveur. Vérifiez votre connexion.';
    } else if (error.status === 401) {
      errorMessage = 'Email ou mot de passe incorrect.';
    } else if (error.status === 409) {
      errorMessage = 'Cet email est déjà utilisé.';
    } else if (error.status === 400) {
      errorMessage = 'Données invalides. Veuillez vérifier vos informations.';
    }
    console.error('Auth error:', error);
    return throwError(() => new Error(errorMessage));
  }
}