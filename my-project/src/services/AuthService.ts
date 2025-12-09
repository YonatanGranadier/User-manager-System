import { EventEmitter } from './EventEmitter';

export interface AuthState {
  isAuthenticated: boolean;
  username: string | null;
}

export class AuthService {
  private static instance: AuthService;
  private authState: AuthState = {
    isAuthenticated: false,
    username: null,
  };
  private readonly STORAGE_KEY = 'auth_session';
  public authChanged = new EventEmitter<AuthState>();

  private constructor() {
    this.loadAuthFromStorage();
  }

  static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService();
    }
    return AuthService.instance;
  }

  private loadAuthFromStorage(): void {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (stored) {
        this.authState = JSON.parse(stored);
      }
    } catch (error) {
      console.error('Error loading auth state:', error);
    }
  }

  private saveAuthToStorage(): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.authState));
      this.authChanged.emit({ ...this.authState });
    } catch (error) {
      console.error('Error saving auth state:', error);
    }
  }

  login(username: string, password: string): boolean {
    // Simple validation - in production, this would call a backend API
    if (username && password && username.length >= 3 && password.length >= 3) {
      this.authState = {
        isAuthenticated: true,
        username: username,
      };
      this.saveAuthToStorage();
      return true;
    }
    return false;
  }

  logout(): void {
    this.authState = {
      isAuthenticated: false,
      username: null,
    };
    localStorage.removeItem(this.STORAGE_KEY);
    this.authChanged.emit({ ...this.authState });
  }

  getAuthState(): AuthState {
    return { ...this.authState };
  }

  isAuthenticated(): boolean {
    return this.authState.isAuthenticated;
  }

  getUsername(): string | null {
    return this.authState.username;
  }
}
