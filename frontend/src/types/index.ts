export interface User {
  _id: string;
  email: string;
  userType: 'employee' | 'employer' | 'admin';
  profile: {
    firstName: string;
    lastName: string;
    avatar?: string;
    phone?: string;
  };
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  isActive: boolean;
  averageRating?: number;
  totalReviews?: number;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    user: User;
    tokens: {
      accessToken: string;
      refreshToken: string;
    };
  };
}

export interface LoginCredentials {
  emailOrPhone: string;
  password: string;
}

export interface RegisterEmployeeData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone: string;
  skills: string;
  experience: string;
}

export interface RegisterEmployerData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone: string;
  companyName: string;
  companySize: string;
  industry: string;
}

export interface ApiError {
  success: false;
  message: string;
  errors?: Array<{
    field: string;
    message: string;
  }>;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  pagination?: {
    currentPage: number;
    totalPages: number;
    total: number;
    hasNextPage: boolean;
  };
}

export interface Job {
  _id: string;
  title: string;
  description: string;
  employer: {
    _id: string;
    profile: {
      firstName: string;
      lastName: string;
      avatar?: string;
    };
    companyName?: string;
  };
  category: string;
  skills: string[];
  experienceLevel: 'entry' | 'intermediate' | 'expert';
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
  urgency: 'immediate' | 'within_week' | 'within_month' | 'flexible';
  location: {
    address: string;
    city: string;
    state: string;
    country: string;
    zipCode?: string;
    coordinates?: {
      type: 'Point';
      coordinates: [number, number];
    };
  };
  workSchedule?: {
    startDate: string;
    endDate?: string;
  };
  expiresAt: string;
  status: 'draft' | 'active' | 'closed' | 'cancelled';
  totalApplications?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Application {
  _id: string;
  job: Job;
  employee: User;
  coverLetter: string;
  proposedRate?: number;
  status: 'pending' | 'reviewed' | 'shortlisted' | 'accepted' | 'rejected' | 'withdrawn';
  createdAt: string;
  updatedAt: string;
}

export interface Contract {
  _id: string;
  contractNumber: string;
  job: Job;
  employee: User;
  employer: User;
  terms: string;
  agreedRate: number;
  paymentTerms: string;
  startDate: string;
  endDate?: string;
  status: 'pending' | 'active' | 'completed' | 'cancelled' | 'disputed';
  signatures: {
    employee?: {
      signedAt: string;
    };
    employer?: {
      signedAt: string;
    };
  };
  createdAt: string;
  updatedAt: string;
}

export interface Payment {
  _id: string;
  contract: Contract;
  paidBy: User;
  amount: number;
  platformFee: number;
  gst: number;
  totalAmount: number;
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'refunded';
  paymentMethod?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Notification {
  _id: string;
  type: 'contract' | 'payment' | 'application' | 'review' | 'dispute' | 'message';
  title: string;
  message: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  isRead: boolean;
  link?: string;
  createdAt: string;
}

export interface Conversation {
  _id: string;
  participants: User[];
  lastMessage?: {
    content: string;
    sender: string;
    createdAt: string;
  };
  unreadCount: number;
  isArchived: boolean;
  isMuted: boolean;
  lastMessageAt: string;
  createdAt: string;
}

export interface Message {
  _id: string;
  conversation: string;
  sender: User;
  recipient: User;
  content: string;
  messageType: 'text' | 'image' | 'file' | 'system';
  isRead: boolean;
  isDelivered: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Review {
  _id: string;
  reviewer: User;
  reviewedUser: User;
  contract: string;
  rating: number;
  categoryRatings: {
    quality: number;
    communication: number;
    professionalism: number;
    timeliness: number;
  };
  comment: string;
  reply?: {
    comment: string;
    createdAt: string;
  };
  isHidden: boolean;
  createdAt: string;
  updatedAt: string;
}
