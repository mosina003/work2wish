# Work2Wish API Testing Guide

## Base URL
```
http://localhost:5000/api/v1
```

## Authentication
All protected endpoints require JWT token in Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

---

## 1. Authentication APIs

### 1.1 Register Employee
```http
POST /auth/register/employee
Content-Type: application/json

{
  "name": "Raj Kumar",
  "email": "raj.kumar@example.com",
  "password": "Password123!",
  "phone": "+919876543210",
  "role": "employee"
}
```

### 1.2 Register Employer
```http
POST /auth/register/employer
Content-Type: application/json

{
  "name": "ABC Construction Ltd",
  "email": "hr@abcconstruction.com",
  "password": "Password123!",
  "phone": "+919876543211",
  "role": "employer"
}
```

### 1.3 Login
```http
POST /auth/login
Content-Type: application/json

{
  "emailOrPhone": "raj.kumar@example.com",
  "password": "Password123!"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "_id": "69721ffd6790d12e2969fd12",
      "userType": "employee",
      "email": "raj.kumar@example.com",
      "phone": "9876543210",
      "profile": {
        "firstName": "Raj",
        "lastName": "Kumar",
        "avatar": null
      },
      "isEmailVerified": false,
      "isPhoneVerified": false,
      "isActive": true,
      "fullName": "Raj Kumar"
    },
    "tokens": {
      "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
    }
  }
}
```

### 1.4 Verify Email
```http
POST /auth/verify-email
Content-Type: application/json

{
  "token": "verification_token_from_email"
}
```

### 1.5 Forgot Password
```http
POST /auth/forgot-password
Content-Type: application/json

{
  "email": "raj.kumar@example.com"
}
```

### 1.6 Reset Password
```http
POST /auth/reset-password
Content-Type: application/json

{
  "token": "reset_token_from_email",
  "password": "NewPassword123!"
}
```

---

## 2. Employee Profile APIs

### 2.1 Get My Profile
```http
GET /employee/me/profile
Authorization: Bearer <employee_token>
```

### 2.2 Update Profile
```http
PUT /employee/me/profile
Authorization: Bearer <employee_token>
Content-Type: application/json

{
  "bio": "Experienced electrician with 5+ years",
  "location": {
    "address": "Sector 15, Noida",
    "city": "Noida",
    "state": "Uttar Pradesh",
    "pincode": "201301",
    "coordinates": [77.3910, 28.5355]
  },
  "experience": 5,
  "hourlyRate": 500,
  "availability": "full-time",
  "languages": ["Hindi", "English"],
  "education": {
    "degree": "ITI",
    "institute": "Government ITI",
    "year": 2018
  }
}
```

### 2.3 Add Skill
```http
POST /employee/me/skills
Authorization: Bearer <employee_token>
Content-Type: application/json

{
  "name": "Electrical Wiring",
  "category": "electrical",
  "experienceYears": 5,
  "proficiencyLevel": "expert",
  "certifications": ["ITI Electrician", "Wireman License"]
}
```

### 2.4 Update Skill
```http
PUT /employee/me/skills/:skillId
Authorization: Bearer <employee_token>
Content-Type: application/json

{
  "proficiencyLevel": "master",
  "experienceYears": 6
}
```

### 2.5 Delete Skill
```http
DELETE /employee/me/skills/:skillId
Authorization: Bearer <employee_token>
```

### 2.6 Add Portfolio Item
```http
POST /employee/me/portfolio
Authorization: Bearer <employee_token>
Content-Type: application/json

{
  "title": "Residential Wiring Project",
  "description": "Complete electrical wiring for 3BHK apartment",
  "category": "electrical",
  "images": ["https://cloudinary.com/image1.jpg"],
  "completedDate": "2025-12-15",
  "client": "Mr. Sharma",
  "location": "Delhi"
}
```

### 2.7 Update Portfolio Item
```http
PUT /employee/me/portfolio/:portfolioId
Authorization: Bearer <employee_token>
Content-Type: application/json

{
  "title": "Updated Title",
  "images": ["https://cloudinary.com/image1.jpg", "https://cloudinary.com/image2.jpg"]
}
```

### 2.8 Delete Portfolio Item
```http
DELETE /employee/me/portfolio/:portfolioId
Authorization: Bearer <employee_token>
```

### 2.9 Update Bank Details
```http
PUT /employee/me/bank
Authorization: Bearer <employee_token>
Content-Type: application/json

{
  "accountHolderName": "Raj Kumar",
  "accountNumber": "1234567890",
  "ifscCode": "SBIN0001234",
  "bankName": "State Bank of India",
  "branchName": "Noida Sector 15",
  "accountType": "savings",
  "upiId": "raj@paytm"
}
```

### 2.10 Search Employees
```http
GET /employee/search?skills=electrical&location=Noida&minRating=4&maxHourlyRate=600
Authorization: Bearer <token>
```

### 2.11 Get Job Matches (AI)
```http
GET /employee/matches
Authorization: Bearer <employee_token>
```

### 2.12 Get Employee Profile (Public)
```http
GET /employee/:employeeId
Authorization: Bearer <token>
```

---

## 3. Employer Profile APIs

### 3.1 Get My Profile
```http
GET /employer/me/profile
Authorization: Bearer <employer_token>
```

### 3.2 Update Profile
```http
PUT /employer/me/profile
Authorization: Bearer <employer_token>
Content-Type: application/json

{
  "companyName": "ABC Construction Ltd",
  "description": "Leading construction company in NCR",
  "location": {
    "address": "Sector 62, Noida",
    "city": "Noida",
    "state": "Uttar Pradesh",
    "pincode": "201309",
    "coordinates": [77.3635, 28.6271]
  },
  "industry": "construction",
  "companySize": "50-200",
  "website": "https://abcconstruction.com",
  "gstNumber": "07AABCU9603R1Z5",
  "panNumber": "AABCU9603R"
}
```

### 3.3 Upload Document
```http
POST /employer/me/documents
Authorization: Bearer <employer_token>
Content-Type: application/json

{
  "type": "gst_certificate",
  "url": "https://cloudinary.com/gst_cert.pdf",
  "documentNumber": "07AABCU9603R1Z5"
}
```

### 3.4 Get Dashboard Stats
```http
GET /employer/me/dashboard
Authorization: Bearer <employer_token>
```

### 3.5 Search Employers
```http
GET /employer/search?industry=construction&location=Noida
Authorization: Bearer <token>
```

### 3.6 Get Employer Profile (Public)
```http
GET /employer/:employerId
Authorization: Bearer <token>
```

---

## 4. Job Management APIs

### 4.1 Create Job
```http
POST /jobs
Authorization: Bearer <employer_token>
Content-Type: application/json

{
  "title": "Electrician Needed for Residential Project",
  "description": "Looking for experienced electrician for complete house wiring",
  "category": "electrical",
  "location": {
    "address": "Sector 50, Noida",
    "city": "Noida",
    "state": "Uttar Pradesh",
    "pincode": "201301",
    "coordinates": [77.3760, 28.5706]
  },
  "jobType": "contract",
  "workMode": "onsite",
  "requiredSkills": ["electrical wiring", "safety protocols"],
  "experienceRequired": 3,
  "budget": {
    "min": 15000,
    "max": 25000,
    "currency": "INR"
  },
  "duration": {
    "value": 15,
    "unit": "days"
  },
  "startDate": "2026-02-01",
  "vacancies": 2,
  "urgency": "medium"
}
```

### 4.2 Get Job Details
```http
GET /jobs/:jobId
Authorization: Bearer <token>
```

### 4.3 Update Job
```http
PUT /jobs/:jobId
Authorization: Bearer <employer_token>
Content-Type: application/json

{
  "title": "Updated Job Title",
  "budget": {
    "min": 20000,
    "max": 30000
  }
}
```

### 4.4 Delete Job
```http
DELETE /jobs/:jobId
Authorization: Bearer <employer_token>
```

### 4.5 Publish Job
```http
POST /jobs/:jobId/publish
Authorization: Bearer <employer_token>
```

### 4.6 Close Job
```http
POST /jobs/:jobId/close
Authorization: Bearer <employer_token>
Content-Type: application/json

{
  "reason": "Position filled"
}
```

### 4.7 Search Jobs
```http
GET /jobs/search?category=electrical&location=Noida&minBudget=15000&maxBudget=30000&jobType=contract
Authorization: Bearer <token>
```

### 4.8 Get My Jobs
```http
GET /jobs/my/jobs?status=open&page=1&limit=10
Authorization: Bearer <employer_token>
```

### 4.9 Get Matched Jobs (AI)
```http
GET /jobs/matched
Authorization: Bearer <employee_token>
```

### 4.10 Get Nearby Jobs
```http
GET /jobs/nearby?latitude=28.5355&longitude=77.3910&radius=10
Authorization: Bearer <employee_token>
```

---

## 5. Application APIs

### 5.1 Apply to Job
```http
POST /applications
Authorization: Bearer <employee_token>
Content-Type: application/json

{
  "jobId": "job_id_here",
  "coverLetter": "I am interested in this position because...",
  "proposedRate": 500,
  "availability": "immediate",
  "estimatedDuration": {
    "value": 12,
    "unit": "days"
  }
}
```

### 5.2 Get Application Details
```http
GET /applications/:applicationId
Authorization: Bearer <token>
```

### 5.3 Update Application Status
```http
PUT /applications/:applicationId/status
Authorization: Bearer <employer_token>
Content-Type: application/json

{
  "status": "shortlisted",
  "notes": "Good candidate, will schedule interview"
}
```

### 5.4 Withdraw Application
```http
DELETE /applications/:applicationId
Authorization: Bearer <employee_token>
```

### 5.5 Get My Applications
```http
GET /applications/my/applications?status=pending&page=1&limit=10
Authorization: Bearer <employee_token>
```

### 5.6 Get Job Applications
```http
GET /applications/job/:jobId?status=pending&page=1&limit=10
Authorization: Bearer <employer_token>
```

### 5.7 Schedule Interview
```http
POST /applications/:applicationId/interview
Authorization: Bearer <employer_token>
Content-Type: application/json

{
  "scheduledAt": "2026-01-25T10:00:00Z",
  "mode": "video",
  "meetingLink": "https://meet.google.com/abc-defg-hij",
  "notes": "Please be available 5 minutes early"
}
```

---

## 6. Health Check

### 6.1 Server Health
```http
GET /health
```

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2026-01-20T21:28:47.000Z",
  "uptime": 120.5,
  "environment": "development"
}
```

---

## Testing Tools

### Using cURL
```bash
# Register
curl -X POST http://localhost:5000/api/v1/auth/register/employee \
  -H "Content-Type: application/json" \
  -d '{"name":"Raj Kumar","email":"raj@example.com","password":"Password123!","phone":"+919876543210"}'

# Login
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"emailOrPhone":"raj@example.com","password":"Password123!"}'

# Get Profile (with token)
curl -X GET http://localhost:5000/api/v1/employee/me/profile \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Using PowerShell
```powershell
# Register
$body = @{
    name = "Raj Kumar"
    email = "raj@example.com"
    password = "Password123!"
    phone = "+919876543210"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:5000/api/v1/auth/register/employee" -Method POST -Body $body -ContentType "application/json"

# Login
$loginBody = @{
    emailOrPhone = "raj@example.com"
    password = "Password123!"
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri "http://localhost:5000/api/v1/auth/login" -Method POST -Body $loginBody -ContentType "application/json"
$token = $response.token

# Get Profile
$headers = @{
    "Authorization" = "Bearer $token"
}

Invoke-RestMethod -Uri "http://localhost:5000/api/v1/employee/me/profile" -Method GET -Headers $headers
```

---

## 6. Contract Management APIs (Phase 5)

### 6.1 Create Contract
```http
POST /contracts
Authorization: Bearer <employer_token>
Content-Type: application/json

{
  "jobId": "job_id_here",
  "employeeId": "employee_id_here",
  "title": "Plumbing Work Contract",
  "description": "Complete plumbing installation for new building",
  "totalAmount": 50000,
  "paymentType": "milestone",
  "startDate": "2026-02-01",
  "endDate": "2026-02-28",
  "milestones": [
    {
      "title": "Phase 1 - Rough Work",
      "description": "Install main pipes",
      "amount": 20000,
      "dueDate": "2026-02-10"
    },
    {
      "title": "Phase 2 - Finishing",
      "description": "Install fixtures",
      "amount": 30000,
      "dueDate": "2026-02-25"
    }
  ],
  "terms": "Payment within 7 days of milestone completion"
}
```

### 6.2 Get My Contracts
```http
GET /contracts/my/contracts?page=1&limit=10
Authorization: Bearer <token>
```

### 6.3 Get Contract Statistics
```http
GET /contracts/statistics
Authorization: Bearer <token>
```

### 6.4 Sign Contract
```http
POST /contracts/:contractId/sign
Authorization: Bearer <token>
Content-Type: application/json

{
  "signature": "Digital signature or agreement text"
}
```

### 6.5 Update Milestone
```http
PUT /contracts/:contractId/milestones/:milestoneId
Authorization: Bearer <employer_token>
Content-Type: application/json

{
  "status": "submitted",
  "notes": "Work completed as per requirements"
}
```

### 6.6 Complete Contract
```http
POST /contracts/:contractId/complete
Authorization: Bearer <employer_token>
Content-Type: application/json

{
  "completionNotes": "All work completed satisfactorily"
}
```

### 6.7 Terminate Contract
```http
POST /contracts/:contractId/terminate
Authorization: Bearer <token>
Content-Type: application/json

{
  "reason": "Mutual agreement to end contract early"
}
```

### 6.8 Raise Dispute
```http
POST /contracts/:contractId/dispute
Authorization: Bearer <token>
Content-Type: application/json

{
  "reason": "Payment not received as agreed",
  "description": "Milestone 1 completed but payment delayed by 15 days"
}
```

---

## 7. Work Log APIs (Phase 5)

### 7.1 Clock In
```http
POST /worklogs/clock-in
Authorization: Bearer <employee_token>
Content-Type: application/json

{
  "contractId": "contract_id_here",
  "location": {
    "type": "Point",
    "coordinates": [77.5946, 12.9716]
  },
  "photos": ["photo_url_1", "photo_url_2"]
}
```

### 7.2 Clock Out
```http
POST /worklogs/clock-out
Authorization: Bearer <employee_token>
Content-Type: application/json

{
  "workLogId": "worklog_id_here",
  "location": {
    "type": "Point",
    "coordinates": [77.5946, 12.9716]
  },
  "workDescription": "Completed installation of main water lines and testing"
}
```

### 7.3 Start Break
```http
POST /worklogs/:workLogId/break/start
Authorization: Bearer <employee_token>
```

### 7.4 End Break
```http
POST /worklogs/:workLogId/break/end
Authorization: Bearer <employee_token>
```

### 7.5 Approve Work Log
```http
POST /worklogs/:workLogId/approve
Authorization: Bearer <employer_token>
Content-Type: application/json

{
  "approvedHours": 8,
  "notes": "Work completed as expected"
}
```

### 7.6 Get My Work Logs
```http
GET /worklogs/my/logs?page=1&limit=10&status=pending
Authorization: Bearer <token>
```

### 7.7 Get Work Log Statistics
```http
GET /worklogs/statistics?startDate=2026-01-01&endDate=2026-01-31
Authorization: Bearer <token>
```

---

## 8. Payment APIs (Phase 5)

### 8.1 Create Payment Order
```http
POST /payments/create-order
Authorization: Bearer <employer_token>
Content-Type: application/json

{
  "contractId": "contract_id_here",
  "amount": 20000,
  "milestoneId": "milestone_id_here",
  "description": "Payment for Phase 1 completion"
}
```

### 8.2 Verify Payment
```http
POST /payments/verify
Authorization: Bearer <employer_token>
Content-Type: application/json

{
  "razorpay_order_id": "order_abc123",
  "razorpay_payment_id": "pay_xyz789",
  "razorpay_signature": "signature_hash"
}
```

### 8.3 Release Payment (From Escrow)
```http
POST /payments/:paymentId/release
Authorization: Bearer <employer_token>
Content-Type: application/json

{
  "releaseNotes": "Work verified and approved"
}
```

### 8.4 Refund Payment
```http
POST /payments/:paymentId/refund
Authorization: Bearer <employer_token>
Content-Type: application/json

{
  "reason": "Contract terminated by mutual agreement",
  "amount": 20000
}
```

### 8.5 Get My Payments
```http
GET /payments/my/payments?page=1&limit=10&status=completed
Authorization: Bearer <token>
```

### 8.6 Get Payment Statistics
```http
GET /payments/statistics?year=2026&month=1
Authorization: Bearer <token>
```

### 8.7 Razorpay Webhook (Public)
```http
POST /payments/webhook
Content-Type: application/json
X-Razorpay-Signature: <signature>

{
  "event": "payment.captured",
  "payload": {
    "payment": {
      "entity": {
        "id": "pay_xyz789",
        "amount": 2000000,
        "status": "captured"
      }
    }
  }
}
```

---

## 9. Review & Rating APIs (Phase 6)

### 9.1 Create Review
```http
POST /reviews
Authorization: Bearer <token>
Content-Type: application/json

{
  "contractId": "contract_id_here",
  "jobId": "job_id_here",
  "reviewedUser": "user_id_to_review",
  "rating": 4.5,
  "comment": "Excellent work quality and professional behavior throughout the project",
  "punctuality": 5,
  "quality": 5,
  "communication": 4,
  "professionalism": 5
}
```

### 9.2 Get My Received Reviews
```http
GET /reviews/my/received?page=1&limit=10
Authorization: Bearer <token>
```

### 9.3 Get My Given Reviews
```http
GET /reviews/my/given?page=1&limit=10
Authorization: Bearer <token>
```

### 9.4 Get User Reviews (Public)
```http
GET /reviews/user/:userId?page=1&limit=10
```

### 9.5 Get Review Statistics (Public)
```http
GET /reviews/statistics/:userId
```

**Response:**
```json
{
  "success": true,
  "data": {
    "totalReviews": 45,
    "averageRating": 4.6,
    "ratingDistribution": {
      "5": 30,
      "4": 10,
      "3": 3,
      "2": 1,
      "1": 1
    },
    "categoryAverages": {
      "punctuality": 4.7,
      "quality": 4.8,
      "communication": 4.5,
      "professionalism": 4.6
    }
  }
}
```

### 9.6 Update Review
```http
PUT /reviews/:reviewId
Authorization: Bearer <token>
Content-Type: application/json

{
  "rating": 5,
  "comment": "Updated: Outstanding work and exceeded expectations",
  "quality": 5
}
```

### 9.7 Delete Review
```http
DELETE /reviews/:reviewId
Authorization: Bearer <token>
```

### 9.8 Reply to Review
```http
POST /reviews/:reviewId/reply
Authorization: Bearer <token>
Content-Type: application/json

{
  "reply": "Thank you for the positive feedback! It was a pleasure working with you."
}
```

### 9.9 Report Review
```http
POST /reviews/:reviewId/report
Authorization: Bearer <token>
Content-Type: application/json

{
  "reason": "inappropriate_language"
}
```

**Valid Report Reasons:**
- `inappropriate_language`
- `false_information`
- `spam`
- `harassment`
- `discrimination`
- `other`

---

## 10. Notification APIs (Phase 7)

### 10.1 Get My Notifications
```http
GET /notifications?page=1&limit=20&type=payment&isRead=false
Authorization: Bearer <token>
```

**Query Parameters:**
- `page` - Page number (default: 1)
- `limit` - Items per page (1-100, default: 20)
- `type` - Filter by type: contract, payment, application, review, dispute, message, system
- `isRead` - Filter by read status: true/false
- `priority` - Filter by priority: low, medium, high, urgent

**Response:**
```json
{
  "success": true,
  "data": {
    "notifications": [
      {
        "_id": "notification_id",
        "recipient": "user_id",
        "type": "payment",
        "title": "Payment Received",
        "message": "Payment of ₹20000 has been received for Contract Title",
        "isRead": false,
        "priority": "high",
        "actionUrl": "/payments/payment_id",
        "createdAt": "2026-01-20T10:30:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 45,
      "pages": 3
    },
    "unreadCount": 12
  }
}
```

### 10.2 Get Single Notification
```http
GET /notifications/:notificationId
Authorization: Bearer <token>
```
*Note: Auto-marks notification as read when retrieved*

### 10.3 Mark Notification as Read
```http
PATCH /notifications/:notificationId/read
Authorization: Bearer <token>
```

### 10.4 Mark Notification as Unread
```http
PATCH /notifications/:notificationId/unread
Authorization: Bearer <token>
```

### 10.5 Mark All as Read
```http
PATCH /notifications/mark-all-read
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "message": "12 notifications marked as read",
  "data": {
    "modifiedCount": 12
  }
}
```

### 10.6 Delete Notification
```http
DELETE /notifications/:notificationId
Authorization: Bearer <token>
```

### 10.7 Delete All Read Notifications
```http
DELETE /notifications/delete-read
Authorization: Bearer <token>
```

### 10.8 Delete All Notifications
```http
DELETE /notifications/delete-all
Authorization: Bearer <token>
```

### 10.9 Get Notification Preferences
```http
GET /notifications/preferences
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "inApp": {
      "contract": true,
      "payment": true,
      "application": true,
      "review": true,
      "dispute": true,
      "message": true
    },
    "push": {
      "contract": true,
      "payment": false,
      "application": true,
      "review": false,
      "dispute": true,
      "message": true
    }
  }
}
```

### 10.10 Update Notification Preferences
```http
PUT /notifications/preferences
Authorization: Bearer <token>
Content-Type: application/json

{
  "inApp": {
    "contract": true,
    "payment": true,
    "application": false,
    "review": true
  },
  "push": {
    "payment": false,
    "dispute": true
  }
}
```

### 10.11 Get Notification Statistics
```http
GET /notifications/statistics
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "totalNotifications": 150,
    "unreadNotifications": 12,
    "readPercentage": "92.00",
    "typeDistribution": {
      "contract": 45,
      "payment": 38,
      "application": 30,
      "review": 20,
      "dispute": 10,
      "message": 7
    },
    "priorityDistribution": {
      "high": 50,
      "medium": 70,
      "low": 25,
      "urgent": 5
    },
    "last7DaysActivity": {
      "2026-01-14": 8,
      "2026-01-15": 12,
      "2026-01-16": 5,
      "2026-01-17": 15,
      "2026-01-18": 10,
      "2026-01-19": 8,
      "2026-01-20": 6
    }
  }
}
```

---

## 11. Search & Filter APIs (Phase 8)

### 11.1 Search Jobs (Public)
```http
GET /search/jobs?q=plumber&city=bangalore&minSalary=20000&maxSalary=50000&jobType=full-time&page=1&limit=20&sortBy=salary
```

**Query Parameters:**
- `q` - Search query (2-200 chars)
- `city`, `state` - Location filters
- `lat`, `lng`, `radius` - Geospatial search (radius in km)
- `minSalary`, `maxSalary` - Salary range
- `jobType` - full-time, part-time, contract, freelance, temporary
- `experienceLevel` - entry, intermediate, expert
- `skills` - Comma-separated skills or array
- `workHours` - flexible, fixed
- `postedWithin` - Days (1-365)
- `verified` - true/false (verified employers only)
- `sortBy` - relevance, date, salary
- `page`, `limit` - Pagination (limit 1-100)

**Response:**
```json
{
  "success": true,
  "data": {
    "jobs": [...],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 45,
      "pages": 3
    },
    "filters": {
      "q": "plumber",
      "location": {"city": "bangalore"},
      "salary": {"min": 20000, "max": 50000}
    }
  }
}
```

### 11.2 Search Employees (Employers Only)
```http
GET /search/employees?skills=welding,fabrication&city=mumbai&minRating=4&availability=available&sortBy=rating
Authorization: Bearer <employer_token>
```

**Query Parameters:**
- `q` - Search query
- `skills` - Comma-separated or array
- `city`, `state` - Location filters
- `lat`, `lng`, `radius` - Geospatial search
- `availability` - available, busy, open_to_offers
- `minRating` - 0-5
- `minRate`, `maxRate` - Hourly rate range
- `minExperience` - Years (0-50)
- `languages` - Comma-separated
- `verified` - true/false
- `sortBy` - relevance, rating, experience, rate

### 11.3 Search Employers (Public)
```http
GET /search/employers?q=construction&industry=Construction&city=bangalore&verified=true&sortBy=rating
```

**Query Parameters:**
- `q` - Search query (company name, description)
- `industry` - Industry name
- `city`, `state` - Location filters
- `verified` - true/false
- `minRating` - 0-5
- `sortBy` - relevance, rating, jobs

### 11.4 Get Job Recommendations (Employees Only)
```http
GET /search/recommendations/jobs?limit=10
Authorization: Bearer <employee_token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "recommendations": [...],
    "matchCriteria": {
      "skills": ["welding", "fabrication"],
      "category": "Manufacturing & Fabrication",
      "location": "mumbai"
    }
  }
}
```

### 11.5 Get Employee Recommendations for Job (Employers Only)
```http
GET /search/recommendations/employees/:jobId?limit=10
Authorization: Bearer <employer_token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "job": {
      "_id": "job_id",
      "title": "Welding Specialist",
      "skillsRequired": ["welding", "fabrication"]
    },
    "recommendations": [
      {
        "userId": {...},
        "skills": [...],
        "matchScore": 85,
        "matchedSkills": ["welding", "fabrication"]
      }
    ]
  }
}
```

### 11.6 Get Similar Jobs (Public)
```http
GET /search/similar/jobs/:jobId?limit=5
```

### 11.7 Save Search
```http
POST /search/saved
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Plumbers in Bangalore",
  "searchType": "jobs",
  "filters": {
    "q": "plumber",
    "city": "bangalore",
    "minSalary": 20000
  },
  "notifyOnMatch": true
}
```

### 11.8 Get Saved Searches
```http
GET /search/saved
Authorization: Bearer <token>
```

### 11.9 Delete Saved Search
```http
DELETE /search/saved/:searchId
Authorization: Bearer <token>
```

---

## 12. Testing with cURL

### Phase 5 - Contracts Example
```bash
# Create contract (Employer)
curl -X POST http://localhost:5000/api/v1/contracts \
  -H "Authorization: Bearer $EMPLOYER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "jobId": "...",
    "employeeId": "...",
    "title": "Construction Work",
    "totalAmount": 50000,
    "paymentType": "milestone"
  }'

# Clock in (Employee)
curl -X POST http://localhost:5000/api/v1/worklogs/clock-in \
  -H "Authorization: Bearer $EMPLOYEE_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "contractId": "...",
    "location": {"type": "Point", "coordinates": [77.5946, 12.9716]}
  }'
```

### Phase 6 - Reviews Example
```bash
# Create review
curl -X POST http://localhost:5000/api/v1/reviews \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "contractId": "...",
    "jobId": "...",
    "reviewedUser": "...",
    "rating": 5,
    "comment": "Excellent work and professional attitude"
  }'

# Get user reviews (Public)
curl http://localhost:5000/api/v1/reviews/user/USER_ID

# Get review statistics (Public)
curl http://localhost:5000/api/v1/reviews/statistics/USER_ID
```

### Phase 7 - Notifications Example
```bash
# Get my notifications
curl -X GET "http://localhost:5000/api/v1/notifications?page=1&limit=20" \
  -H "Authorization: Bearer $TOKEN"

# Mark all as read
curl -X PATCH http://localhost:5000/api/v1/notifications/mark-all-read \
  -H "Authorization: Bearer $TOKEN"

# Get notification preferences
curl http://localhost:5000/api/v1/notifications/preferences \
  -H "Authorization: Bearer $TOKEN"

# Update preferences
curl -X PUT http://localhost:5000/api/v1/notifications/preferences \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "inApp": {
      "payment": true,
      "contract": true,
      "application": false
    }
  }'

# Get notification statistics
curl http://localhost:5000/api/v1/notifications/statistics \
  -H "Authorization: Bearer $TOKEN"
```

### Phase 8 - Search & Filters Example
```bash
# Search jobs with filters (Public)
curl "http://localhost:5000/api/v1/search/jobs?q=plumber&city=bangalore&minSalary=20000&maxSalary=50000&jobType=full-time&sortBy=salary"

# Search jobs with geospatial radius
curl "http://localhost:5000/api/v1/search/jobs?lat=12.9716&lng=77.5946&radius=10&limit=10"

# Search employees (Employer only)
curl "http://localhost:5000/api/v1/search/employees?skills=welding,fabrication&city=mumbai&minRating=4&availability=available" \
  -H "Authorization: Bearer $EMPLOYER_TOKEN"

# Search employers (Public)
curl "http://localhost:5000/api/v1/search/employers?q=construction&industry=Construction&verified=true"

# Get job recommendations (Employee only)
curl http://localhost:5000/api/v1/search/recommendations/jobs?limit=10 \
  -H "Authorization: Bearer $EMPLOYEE_TOKEN"

# Get employee recommendations for job (Employer only)
curl http://localhost:5000/api/v1/search/recommendations/employees/JOB_ID \
  -H "Authorization: Bearer $EMPLOYER_TOKEN"

# Get similar jobs (Public)
curl http://localhost:5000/api/v1/search/similar/jobs/JOB_ID

# Save search
curl -X POST http://localhost:5000/api/v1/search/saved \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Plumbers in Bangalore",
    "searchType": "jobs",
    "filters": {
      "q": "plumber",
      "city": "bangalore",
      "minSalary": 20000
    },
    "notifyOnMatch": true
  }'

# Get saved searches
curl http://localhost:5000/api/v1/search/saved \
  -H "Authorization: Bearer $TOKEN"
```

---

## 12. Testing with PowerShell

### Phase 5 Example
```powershell
# Create contract
$contractBody = @{
    jobId = "job_id_here"
    employeeId = "employee_id_here"
    title = "Plumbing Work"
    totalAmount = 50000
    paymentType = "milestone"
} | ConvertTo-Json

$headers = @{ "Authorization" = "Bearer $token" }

Invoke-RestMethod -Uri "http://localhost:5000/api/v1/contracts" `
  -Method POST -Body $contractBody -ContentType "application/json" -Headers $headers

# Get work logs
Invoke-RestMethod -Uri "http://localhost:5000/api/v1/worklogs/my/logs" `
  -Method GET -Headers $headers
```

### Phase 6 Example
```powershell
# Create review
$reviewBody = @{
    contractId = "contract_id_here"
    jobId = "job_id_here"
    reviewedUser = "user_id_here"
    rating = 4.5
    comment = "Great work quality and professionalism"
    punctuality = 5
    quality = 5
    communication = 4
    professionalism = 5
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:5000/api/v1/reviews" `
  -Method POST -Body $reviewBody -ContentType "application/json" -Headers $headers
```

### Phase 7 Example
```powershell
# Get my notifications
Invoke-RestMethod -Uri "http://localhost:5000/api/v1/notifications?page=1&limit=20" `
  -Method GET -Headers $headers

# Mark all as read
Invoke-RestMethod -Uri "http://localhost:5000/api/v1/notifications/mark-all-read" `
  -Method PATCH -Headers $headers

# Update notification preferences
$prefBody = @{
    inApp = @{
        contract = $true
        payment = $true
        application = $false
    }
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:5000/api/v1/notifications/preferences" `
  -Method PUT -Body $prefBody -ContentType "application/json" -Headers $headers
```

---

## Using Postman
1. Import this guide as a collection
2. Set up environment variable: `base_url = http://localhost:5000/api/v1`
3. Set up environment variable: `token` (update after login)
4. Use `{{base_url}}` and `{{token}}` in requests

---

## Common Response Codes

- `200 OK` - Success
- `201 Created` - Resource created successfully
- `400 Bad Request` - Validation error
- `401 Unauthorized` - Missing or invalid token
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Resource not found
- `409 Conflict` - Duplicate resource
- `500 Internal Server Error` - Server error

---

## Error Response Format
```json
{
  "success": false,
  "message": "Error description",
  "errors": [
    {
      "field": "email",
      "message": "Email is required"
    }
  ]
}
```
