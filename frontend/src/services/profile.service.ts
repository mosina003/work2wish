import apiService from './api.service';
import { User, ApiResponse } from '../types';

interface EmployeeProfileData {
  bio?: string;
  location?: {
    address?: string;
    city?: string;
    state?: string;
    pincode?: string;
  };
  experience?: number;
  hourlyRate?: number;
  availability?: 'available' | 'busy' | 'open_to_offers';
  languages?: string[];
  education?: {
    degree?: string;
    institute?: string;
    year?: number;
  };
}

interface EmployerProfileData {
  companyName?: string;
  description?: string;
  location?: {
    address?: string;
    city?: string;
    state?: string;
    pincode?: string;
  };
  industry?: string;
  companySize?: string;
  website?: string;
  gstNumber?: string;
  panNumber?: string;
}

interface SkillData {
  name: string;
  category: string;
  experienceYears: number;
  proficiencyLevel: 'beginner' | 'intermediate' | 'expert' | 'master';
  certifications?: string[];
}

interface PortfolioData {
  title: string;
  description: string;
  category: string;
  images?: string[];
  completedDate?: string;
  client?: string;
  location?: string;
}

interface BankDetailsData {
  accountHolderName: string;
  accountNumber: string;
  ifscCode: string;
  bankName: string;
  branchName: string;
  accountType: 'savings' | 'current';
  upiId?: string;
}

class ProfileService {
  // Employee Profile
  async getEmployeeProfile(): Promise<ApiResponse<any>> {
    const response = await apiService.get('/employee/me/profile');
    return response;
  }

  async updateEmployeeProfile(data: EmployeeProfileData): Promise<ApiResponse<any>> {
    const response = await apiService.put('/employee/me/profile', data);
    return response;
  }

  async getEmployeeById(id: string): Promise<ApiResponse<any>> {
    const response = await apiService.get(`/employee/${id}`);
    return response;
  }

  // Skills Management
  async addSkill(data: SkillData): Promise<ApiResponse<any>> {
    const response = await apiService.post('/employee/me/skills', data);
    return response;
  }

  async updateSkill(skillId: string, data: Partial<SkillData>): Promise<ApiResponse<any>> {
    const response = await apiService.put(`/employee/me/skills/${skillId}`, data);
    return response;
  }

  async deleteSkill(skillId: string): Promise<ApiResponse<void>> {
    const response = await apiService.delete(`/employee/me/skills/${skillId}`);
    return response;
  }

  // Portfolio Management
  async addPortfolio(data: PortfolioData): Promise<ApiResponse<any>> {
    const response = await apiService.post('/employee/me/portfolio', data);
    return response;
  }

  async updatePortfolio(portfolioId: string, data: Partial<PortfolioData>): Promise<ApiResponse<any>> {
    const response = await apiService.put(`/employee/me/portfolio/${portfolioId}`, data);
    return response;
  }

  async deletePortfolio(portfolioId: string): Promise<ApiResponse<void>> {
    const response = await apiService.delete(`/employee/me/portfolio/${portfolioId}`);
    return response;
  }

  // Bank Details
  async updateBankDetails(data: BankDetailsData): Promise<ApiResponse<any>> {
    const response = await apiService.put('/employee/me/bank', data);
    return response;
  }

  // Employer Profile
  async getEmployerProfile(): Promise<ApiResponse<any>> {
    const response = await apiService.get('/employer/me/profile');
    return response;
  }

  async updateEmployerProfile(data: EmployerProfileData): Promise<ApiResponse<any>> {
    const response = await apiService.put('/employer/me/profile', data);
    return response;
  }

  async getEmployerById(id: string): Promise<ApiResponse<any>> {
    const response = await apiService.get(`/employer/${id}`);
    return response;
  }

  // Employer Documents
  async uploadDocument(data: { type: string; url: string; documentNumber?: string }): Promise<ApiResponse<any>> {
    const response = await apiService.post('/employer/me/documents', data);
    return response;
  }

  // Dashboard Stats
  async getEmployerDashboard(): Promise<ApiResponse<any>> {
    const response = await apiService.get('/employer/me/dashboard');
    return response;
  }

  // Search
  async searchEmployees(params: any): Promise<ApiResponse<any[]>> {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        queryParams.append(key, value.toString());
      }
    });
    const response = await apiService.get(`/employee/search?${queryParams.toString()}`);
    return response;
  }

  async searchEmployers(params: any): Promise<ApiResponse<any[]>> {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        queryParams.append(key, value.toString());
      }
    });
    const response = await apiService.get(`/employer/search?${queryParams.toString()}`);
    return response;
  }
}

export default new ProfileService();
