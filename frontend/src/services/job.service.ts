import apiService from './api.service';
import { Job, Application, ApiResponse } from '../types';

interface JobFilters {
  category?: string;
  location?: string;
  city?: string;
  state?: string;
  minSalary?: number;
  maxSalary?: number;
  jobType?: string;
  experienceLevel?: string;
  skills?: string[];
  search?: string;
  page?: number;
  limit?: number;
}

interface CreateJobData {
  title: string;
  description: string;
  category: string;
  skills: string[];
  jobType: 'onsite' | 'remote' | 'hybrid';
  duration: {
    value: number;
    unit: 'hours' | 'days' | 'weeks' | 'months';
  };
  budget: {
    type: 'fixed' | 'hourly';
    amount: number;
    currency: string;
    isNegotiable: boolean;
  };
  location: {
    address: string;
    city: string;
    state: string;
    country: string;
    pincode?: string;
    coordinates: {
      type: 'Point';
      coordinates: [number, number];
    };
  };
  urgency: 'immediate' | 'within_week' | 'within_month' | 'flexible';
  workSchedule: {
    startDate: string;
    endDate?: string;
  };
  expiresAt: string;
}

interface ApplyJobData {
  jobId: string;
  coverLetter: string;
  proposedRate?: number;
}

class JobService {
  // Get all jobs with filters
  async getJobs(filters?: JobFilters): Promise<ApiResponse<Job[]>> {
    const params = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          if (Array.isArray(value)) {
            value.forEach(v => params.append(key, v.toString()));
          } else {
            params.append(key, value.toString());
          }
        }
      });
    }
    const response = await apiService.get<Job[]>(`/jobs?${params.toString()}`);
    return response;
  }

  // Get job by ID
  async getJobById(id: string): Promise<ApiResponse<Job>> {
    const response = await apiService.get<Job>(`/jobs/${id}`);
    return response;
  }

  // Create new job (employer only)
  async createJob(data: CreateJobData): Promise<ApiResponse<Job>> {
    const response = await apiService.post<Job>('/jobs', data);
    return response;
  }

  // Update job
  async updateJob(id: string, data: Partial<CreateJobData>): Promise<ApiResponse<Job>> {
    const response = await apiService.put<Job>(`/jobs/${id}`, data);
    return response;
  }

  // Delete job
  async deleteJob(id: string): Promise<ApiResponse<void>> {
    const response = await apiService.delete<void>(`/jobs/${id}`);
    return response;
  }

  // Publish job
  async publishJob(id: string): Promise<ApiResponse<Job>> {
    const response = await apiService.post<Job>(`/jobs/${id}/publish`);
    return response;
  }

  // Close job
  async closeJob(id: string, reason?: string): Promise<ApiResponse<Job>> {
    const response = await apiService.post<Job>(`/jobs/${id}/close`, { reason });
    return response;
  }

  // Get my jobs (employer)
  async getMyJobs(status?: string, page = 1, limit = 10): Promise<ApiResponse<{ jobs: Job[], pagination: any }>> {
    const params = new URLSearchParams();
    if (status) params.append('status', status);
    params.append('page', page.toString());
    params.append('limit', limit.toString());
    const response = await apiService.get<{ jobs: Job[], pagination: any }>(`/jobs/employer/my-jobs?${params.toString()}`);
    return response;
  }

  // Apply to job (employee)
  async applyToJob(data: ApplyJobData): Promise<ApiResponse<Application>> {
    const response = await apiService.post<Application>('/applications', data);
    return response;
  }

  // Get my applications (employee)
  async getMyApplications(status?: string, page = 1, limit = 10): Promise<ApiResponse<Application[]>> {
    const params = new URLSearchParams();
    if (status) params.append('status', status);
    params.append('page', page.toString());
    params.append('limit', limit.toString());
    const response = await apiService.get<Application[]>(`/applications/my/applications?${params.toString()}`);
    return response;
  }

  // Get job applications (employer)
  async getJobApplications(jobId: string, status?: string, page = 1, limit = 10): Promise<ApiResponse<Application[]>> {
    const params = new URLSearchParams();
    if (status) params.append('status', status);
    params.append('page', page.toString());
    params.append('limit', limit.toString());
    const response = await apiService.get<Application[]>(`/applications/job/${jobId}?${params.toString()}`);
    return response;
  }

  // Get matched jobs (AI-powered, employee)
  async getMatchedJobs(): Promise<ApiResponse<Job[]>> {
    const response = await apiService.get<Job[]>('/jobs/matched');
    return response;
  }

  // Search jobs
  async searchJobs(query: string, filters?: JobFilters): Promise<ApiResponse<Job[]>> {
    const params = new URLSearchParams({ search: query });
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && key !== 'search') {
          if (Array.isArray(value)) {
            value.forEach(v => params.append(key, v.toString()));
          } else {
            params.append(key, value.toString());
          }
        }
      });
    }
    const response = await apiService.get<Job[]>(`/jobs/search?${params.toString()}`);
    return response;
  }
}

export default new JobService();
