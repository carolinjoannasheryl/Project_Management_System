import { HttpClient } from '@angular/common/http';
import { Injectable, computed, signal } from '@angular/core';
import { tap } from 'rxjs';
import { API_BASE_URL } from '../api/api.config';
import { AuthUser, LoginResponse, RegisterResponse } from './auth.models';

const tokenKey = 'pm_token';
const userKey = 'pm_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly tokenSignal = signal<string | null>(localStorage.getItem(tokenKey));
  private readonly userSignal = signal<AuthUser | null>(this.readStoredUser());

  readonly token = this.tokenSignal.asReadonly();
  readonly user = this.userSignal.asReadonly();
  readonly isLoggedIn = computed(() => Boolean(this.tokenSignal()));

  constructor(private readonly http: HttpClient) {}

  login(email: string, password: string) {
    return this.http
      .post<LoginResponse>(`${API_BASE_URL}/auth/login`, { email, password })
      .pipe(tap((response) => this.setSession(response.token, response.user)));
  }

  register(name: string, email: string, password: string) {
    return this.http.post<RegisterResponse>(`${API_BASE_URL}/auth/register`, {
      name,
      email,
      password,
    });
  }

  logout() {
    localStorage.removeItem(tokenKey);
    localStorage.removeItem(userKey);
    this.tokenSignal.set(null);
    this.userSignal.set(null);
  }

  private setSession(token: string, user: AuthUser) {
    localStorage.setItem(tokenKey, token);
    localStorage.setItem(userKey, JSON.stringify(user));
    this.tokenSignal.set(token);
    this.userSignal.set(user);
  }

  private readStoredUser() {
    const storedUser = localStorage.getItem(userKey);

    if (!storedUser) {
      return null;
    }

    try {
      return JSON.parse(storedUser) as AuthUser;
    } catch {
      localStorage.removeItem(userKey);
      return null;
    }
  }
}
