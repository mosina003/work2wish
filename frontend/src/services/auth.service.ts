import apiService from './api.service';
import { 
  AuthResponse, 
  LoginCredentials, 
  RegisterEmployeeData, 
  RegisterEmployerData,
  User,
  ApiResponse
} from '../types';

class AuthService {
  // Register employee
  async registerEmployee(data: RegisterEmployeeData): Promise<ApiResponse<{ user: User; tokens: { accessToken: string; refreshToken: string } }>> {
    const response = await apiService.post<{ user: User; tokens: { accessToken: string; refreshToken: string } }>('/auth/register/employee', data);
    return response;
  }

  // Register employer
  async registerEmployer(data: RegisterEmployerData): Promise<ApiResponse<{ user: User; tokens: { accessToken: string; refreshToken: string } }>> {
    const response = await apiService.post<{ user: User; tokens: { accessToken: string; refreshToken: string } }>('/auth/register/employer', data);
    return response;
  }

  // Login
  async login(credentials: LoginCredentials): Promise<ApiResponse<{ user: User; tokens: { accessToken: string; refreshToken: string } }>> {
    const response = await apiService.post<{ user: User; tokens: { accessToken: string; refreshToken: string } }>('/auth/login', credentials);
    return response;
  }

  // Logout
  async logout(): Promise<void> {
    await apiService.post('/auth/logout');
  }

  // Get current user
  async getCurrentUser(): Promise<User> {
    const response = await apiService.get<User>('/auth/me');
    return response.data!;
  }

  // Forgot password
  async forgotPassword(email: string): Promise<void> {
    await apiService.post('/auth/forgot-password', { email });
  }

  // Reset password
  async resetPassword(token: string, password: string): Promise<void> {
    await apiService.post('/auth/reset-password', { token, password });
  }

  // Verify email
  async verifyEmail(token: string): Promise<void> {
    await apiService.post('/auth/verify-email', { token });
  }

  // Send phone OTP
  async sendPhoneOTP(): Promise<void> {
    await apiService.post('/auth/send-phone-otp');
  }

  // Verify phone
  async verifyPhone(otp: string): Promise<void> {
    await apiService.post('/auth/verify-phone', { otp });
  }

  // Refresh token
  async refreshToken(refreshToken: string): Promise<{ token: string; refreshToken: string }> {
    const response = await apiService.post<{ token: string; refreshToken: string }>(
      '/auth/refresh-token',
      { refreshToken }
    );
    return response.data!;
  }
}

export default new AuthService();
