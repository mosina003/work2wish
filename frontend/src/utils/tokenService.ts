import { TOKEN_KEY, REFRESH_TOKEN_KEY, USER_KEY } from '../config/constants';
import { User } from '../types';

class TokenService {
  // Get access token
  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  // Set access token
  setToken(token: string): void {
    localStorage.setItem(TOKEN_KEY, token);
  }

  // Remove access token
  removeToken(): void {
    localStorage.removeItem(TOKEN_KEY);
  }

  // Get refresh token
  getRefreshToken(): string | null {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  }

  // Set refresh token
  setRefreshToken(token: string): void {
    localStorage.setItem(REFRESH_TOKEN_KEY, token);
  }

  // Remove refresh token
  removeRefreshToken(): void {
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  }

  // Get user from localStorage
  getUser(): User | null {
    const userStr = localStorage.getItem(USER_KEY);
    if (userStr) {
      try {
        return JSON.parse(userStr);
      } catch {
        return null;
      }
    }
    return null;
  }

  // Set user to localStorage
  setUser(user: User): void {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }

  // Remove user from localStorage
  removeUser(): void {
    localStorage.removeItem(USER_KEY);
  }

  // Clear all auth data
  clearAuth(): void {
    this.removeToken();
    this.removeRefreshToken();
    this.removeUser();
  }

  // Check if user is authenticated
  isAuthenticated(): boolean {
    return !!this.getToken();
  }
}

export default new TokenService();
