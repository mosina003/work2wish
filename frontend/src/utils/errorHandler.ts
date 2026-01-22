import { ApiError } from '../types';

export const getErrorMessage = (error: unknown): string => {
  if (typeof error === 'string') {
    return error;
  }
  
  if (error && typeof error === 'object') {
    const apiError = error as ApiError;
    
    if (apiError.message) {
      return apiError.message;
    }
    
    if (apiError.errors && apiError.errors.length > 0) {
      return apiError.errors.map(err => err.message).join(', ');
    }
  }
  
  return 'An unexpected error occurred';
};

export const handleApiError = (error: unknown): string => {
  console.error('API Error:', error);
  return getErrorMessage(error);
};
