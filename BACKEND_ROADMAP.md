# Work2Wish Backend Development Roadmap

## Tech Stack
- **Runtime:** Node.js (v18+)
- **Framework:** Express.js
- **Database:** MongoDB Atlas (Free Tier)
- **Authentication:** JWT Auth (Primary) → Firebase Auth (Phase 2)
- **Real-time:** Socket.io (Phase 3)

---

## PHASE 1: Foundation & Setup (Week 1-2)

### 1.1 Project Initialization
- [ ] Initialize Node.js project with npm/yarn
- [ ] Setup project structure
- [ ] Install core dependencies
- [ ] Configure environment variables (.env)
- [ ] Setup ESLint & Prettier
- [ ] Create .gitignore
- [ ] Initialize Git repository

**Project Structure:**
```
backend/
├── src/
│   ├── config/
│   │   ├── database.js
│   │   ├── env.js
│   │   └── constants.js
│   ├── models/
│   ├── controllers/
│   ├── routes/
│   ├── middlewares/
│   ├── utils/
│   ├── services/
│   └── validators/
├── tests/
├── uploads/
├── logs/
├── .env
├── .env.example
├── package.json
└── server.js
```

**Dependencies to Install:**
```bash
npm init -y
npm install express mongoose dotenv cors helmet morgan bcryptjs jsonwebtoken express-validator
npm install --save-dev nodemon eslint prettier
```

### 1.2 Database Setup
- [ ] Create MongoDB Atlas account
- [ ] Setup cluster (Free M0)
- [ ] Configure network access (IP whitelist)
- [ ] Create database user
- [ ] Get connection string
- [ ] Test database connection

### 1.3 Basic Express Server
- [ ] Create Express app
- [ ] Setup middleware (body-parser, cors, helmet)
- [ ] Create health check endpoint
- [ ] Setup error handling middleware
- [ ] Configure logging (Morgan)
- [ ] Test server running

---

## PHASE 2: Database Design & Models (Week 2-3)

### 2.1 Core Collections Schema

**User Model** (Base for both Employee & Employer)
```javascript
{
  userType: "employee" | "employer",
  email: String (unique, required),
  phone: String (unique, required),
  password: String (hashed),
  isVerified: Boolean,
  isActive: Boolean,
  profile: {
    firstName, lastName, avatar, dateOfBirth, gender, address
  },
  location: {
    type: "Point",
    coordinates: [longitude, latitude]
  },
  createdAt, updatedAt
}
```

**Employee Profile Model**
```javascript
{
  userId: ObjectId (ref: User),
  skills: [{ name, level, yearsOfExperience }],
  categories: [String], // Industries
  bio: String,
  hourlyRate: Number,
  availability: {
    days: [String],
    timeSlots: [{ start, end }]
  },
  documents: [{
    type: "id" | "certificate" | "license",
    url, verificationStatus
  }],
  workHistory: [{
    jobId, rating, review, earnings
  }],
  rating: { average, count },
  completedJobs: Number,
  portfolio: [{ title, description, images, projectUrl }],
  bankDetails: { accountNumber, ifsc, upiId }
}
```

**Employer Profile Model**
```javascript
{
  userId: ObjectId (ref: User),
  companyName: String,
  companyType: String,
  gstNumber: String,
  verificationStatus: "pending" | "verified" | "rejected",
  description: String,
  website: String,
  companySize: String,
  industry: [String],
  documents: [{ type, url, verificationStatus }],
  rating: { average, count },
  totalJobsPosted: Number,
  activeJobs: Number
}
```

**Job Model**
```javascript
{
  employerId: ObjectId (ref: User),
  title: String,
  description: String,
  category: String,
  skills: [String],
  location: {
    address, city, state, pincode,
    coordinates: { type: "Point", coordinates: [] }
  },
  jobType: "onsite" | "remote" | "hybrid",
  duration: { value, unit: "hours" | "days" | "weeks" },
  budget: {
    type: "fixed" | "hourly",
    amount: Number,
    currency: "INR"
  },
  urgency: "immediate" | "within_week" | "flexible",
  workSchedule: {
    startDate, endDate,
    timeSlots: [{ day, start, end }]
  },
  requiredEmployees: Number,
  status: "draft" | "active" | "in_progress" | "completed" | "cancelled",
  applicants: [{ employeeId, appliedAt, status }],
  assignedTo: [ObjectId],
  requirements: String,
  attachments: [String],
  createdAt, updatedAt
}
```

**Application Model**
```javascript
{
  jobId: ObjectId (ref: Job),
  employeeId: ObjectId (ref: User),
  coverLetter: String,
  proposedRate: Number,
  availability: { startDate, endDate },
  status: "pending" | "shortlisted" | "accepted" | "rejected",
  appliedAt, respondedAt
}
```

**Contract Model**
```javascript
{
  jobId: ObjectId,
  employerId: ObjectId,
  employeeId: ObjectId,
  terms: {
    startDate, endDate,
    workingHours, rate, totalAmount
  },
  milestones: [{
    title, description, amount, status, dueDate
  }],
  status: "active" | "completed" | "cancelled" | "disputed",
  signedAt: { employer: Date, employee: Date },
  contractDocument: String
}
```

**Work Log Model**
```javascript
{
  contractId: ObjectId,
  employeeId: ObjectId,
  jobId: ObjectId,
  entries: [{
    date, checkIn, checkOut,
    location: { type: "Point", coordinates: [] },
    hoursWorked, description,
    photos: [String],
    approvedBy: ObjectId,
    approvedAt: Date
  }],
  totalHours: Number,
  status: "pending" | "approved" | "disputed"
}
```

**Payment Model**
```javascript
{
  contractId: ObjectId,
  fromUser: ObjectId,
  toUser: ObjectId,
  amount: Number,
  paymentMethod: "razorpay" | "stripe" | "wallet",
  transactionId: String,
  status: "pending" | "completed" | "failed" | "refunded",
  type: "milestone" | "full" | "advance",
  platformFee: Number,
  gatewayCharges: Number,
  netAmount: Number,
  createdAt, completedAt
}
```

**Review & Rating Model**
```javascript
{
  jobId: ObjectId,
  reviewedBy: ObjectId, // Employer or Employee
  reviewedUser: ObjectId,
  contractId: ObjectId,
  rating: {
    overall: Number (1-5),
    punctuality: Number,
    quality: Number,
    communication: Number,
    professionalism: Number
  },
  review: String,
  photos: [String],
  response: { text, respondedAt },
  isVerified: Boolean,
  createdAt
}
```

**Notification Model**
```javascript
{
  userId: ObjectId,
  type: "job_alert" | "application" | "payment" | "message" | "review",
  title: String,
  message: String,
  data: Object, // Additional context
  isRead: Boolean,
  readAt: Date,
  createdAt
}
```

**Chat/Message Model** (For Socket.io later)
```javascript
{
  conversationId: String,
  participants: [ObjectId],
  messages: [{
    senderId, message, type: "text" | "image" | "file",
    attachment: String, sentAt, readBy: [{ userId, readAt }]
  }],
  lastMessage: { text, sentAt },
  createdAt, updatedAt
}
```

### 2.2 Tasks
- [ ] Create all Mongoose schemas
- [ ] Add indexes (email, phone, location, skills)
- [ ] Add validation rules
- [ ] Create schema methods and statics
- [ ] Setup timestamps and soft delete
- [ ] Test model creation and queries

---

## PHASE 3: Authentication System (Week 3-4)

### 3.1 JWT Authentication
- [ ] Implement user registration (Employee & Employer)
- [ ] Password hashing with bcrypt
- [ ] Email/Phone validation
- [ ] Generate JWT tokens (access + refresh)
- [ ] Login endpoint
- [ ] Logout endpoint
- [ ] JWT middleware for protected routes
- [ ] Token refresh mechanism
- [ ] Password reset flow (OTP via email/SMS)
- [ ] Email verification flow

### 3.2 Endpoints to Create
```
POST   /api/auth/register/employee
POST   /api/auth/register/employer
POST   /api/auth/login
POST   /api/auth/logout
POST   /api/auth/refresh-token
POST   /api/auth/forgot-password
POST   /api/auth/reset-password
POST   /api/auth/verify-email
POST   /api/auth/verify-phone
GET    /api/auth/me
```

### 3.3 Middleware
- [ ] `authMiddleware.js` - Verify JWT token
- [ ] `roleMiddleware.js` - Check user role (employee/employer)
- [ ] `validationMiddleware.js` - Request validation

---

## PHASE 4: Core API Development (Week 4-7)

### 4.1 User Profile Management

**Employee Profile Endpoints:**
```
GET    /api/employee/profile/:id
PUT    /api/employee/profile
POST   /api/employee/skills
PUT    /api/employee/skills/:skillId
DELETE /api/employee/skills/:skillId
POST   /api/employee/portfolio
PUT    /api/employee/portfolio/:id
DELETE /api/employee/portfolio/:id
POST   /api/employee/documents
PUT    /api/employee/availability
GET    /api/employee/dashboard
```

**Employer Profile Endpoints:**
```
GET    /api/employer/profile/:id
PUT    /api/employer/profile
POST   /api/employer/company-verification
POST   /api/employer/documents
GET    /api/employer/dashboard
```

### 4.2 Job Management System

**Job Endpoints:**
```
POST   /api/jobs                    # Create job
GET    /api/jobs                    # List all jobs (with filters)
GET    /api/jobs/:id                # Get job details
PUT    /api/jobs/:id                # Update job
DELETE /api/jobs/:id                # Delete job
GET    /api/jobs/search             # Advanced search
GET    /api/jobs/nearby             # Geolocation-based search
GET    /api/employer/jobs           # My posted jobs
GET    /api/employee/jobs/applied   # Jobs I applied to
```

**Features to Implement:**
- [ ] Job CRUD operations
- [ ] Search with filters (category, location, budget, skills)
- [ ] Geolocation-based job matching (MongoDB geospatial queries)
- [ ] Pagination and sorting
- [ ] Job status management
- [ ] Job expiry handling

### 4.3 Application System

**Application Endpoints:**
```
POST   /api/applications            # Apply for job
GET    /api/applications/:id        # Get application details
PUT    /api/applications/:id/status # Update status
GET    /api/jobs/:jobId/applications # Get all applications for a job
DELETE /api/applications/:id        # Withdraw application
```

**Features:**
- [ ] Apply for jobs
- [ ] View applications
- [ ] Shortlist/Reject applications
- [ ] Accept applications
- [ ] Application tracking

### 4.4 Matching Algorithm

**Algorithm Endpoints:**
```
GET    /api/matches/jobs           # Get matched jobs for employee
GET    /api/matches/employees      # Get matched employees for job
POST   /api/matches/calculate      # Calculate match score
```

**Features:**
- [ ] Skills matching (weighted scoring)
- [ ] Location proximity (calculate distance)
- [ ] Availability matching
- [ ] Rating-based filtering
- [ ] Experience level matching
- [ ] Budget compatibility

**Algorithm Logic:**
```javascript
matchScore = (
  skillsMatch * 0.35 +
  locationProximity * 0.25 +
  ratingScore * 0.20 +
  experienceMatch * 0.10 +
  availabilityMatch * 0.10
)
```

---

## PHASE 5: Work Management (Week 7-9)

### 5.1 Contract Management

**Contract Endpoints:**
```
POST   /api/contracts              # Create contract
GET    /api/contracts/:id          # Get contract details
PUT    /api/contracts/:id          # Update contract
POST   /api/contracts/:id/sign     # Sign contract
GET    /api/contracts/active       # Get active contracts
POST   /api/contracts/:id/milestones # Add milestone
PUT    /api/contracts/:id/milestones/:milestoneId # Update milestone
```

### 5.2 Work Log & Tracking

**Work Log Endpoints:**
```
POST   /api/worklogs               # Create work log entry
GET    /api/worklogs/contract/:id  # Get logs for contract
POST   /api/worklogs/:id/checkin   # Check-in with location
POST   /api/worklogs/:id/checkout  # Check-out
PUT    /api/worklogs/:id/approve   # Approve work log
POST   /api/worklogs/:id/photos    # Upload work photos
GET    /api/worklogs/summary       # Get work summary
```

**Features:**
- [ ] Time tracking
- [ ] GPS location verification
- [ ] Photo documentation
- [ ] Approval workflow
- [ ] Hours calculation

### 5.3 Payment System Integration

**Payment Endpoints:**
```
POST   /api/payments/initiate      # Initiate payment
POST   /api/payments/verify        # Verify payment
GET    /api/payments/:id           # Payment details
GET    /api/payments/history       # Payment history
POST   /api/payments/refund        # Refund payment
GET    /api/wallet                 # Wallet balance
POST   /api/wallet/withdraw        # Withdraw to bank
```

**Integration Steps:**
- [ ] Setup Razorpay/Stripe account
- [ ] Implement payment gateway integration
- [ ] Escrow/Hold payment logic
- [ ] Release payment on completion
- [ ] Calculate platform fees
- [ ] Generate payment invoices
- [ ] Wallet system
- [ ] Payout system

---

## PHASE 6: Reviews & Ratings (Week 9-10)

### 6.1 Review System

**Review Endpoints:**
```
POST   /api/reviews                # Submit review
GET    /api/reviews/user/:id       # Get user reviews
GET    /api/reviews/job/:id        # Get job reviews
PUT    /api/reviews/:id/response   # Respond to review
DELETE /api/reviews/:id            # Delete review (admin)
POST   /api/reviews/:id/report     # Report review
```

**Features:**
- [ ] Multi-factor rating system
- [ ] Photo reviews
- [ ] Response to reviews
- [ ] Rating calculation and caching
- [ ] Review verification (completed jobs only)

---

## PHASE 7: Notifications & Communication (Week 10-11)

### 7.1 Notification System

**Notification Endpoints:**
```
GET    /api/notifications          # Get all notifications
PUT    /api/notifications/:id/read # Mark as read
PUT    /api/notifications/read-all # Mark all as read
DELETE /api/notifications/:id      # Delete notification
POST   /api/notifications/preferences # Update preferences
```

**Types of Notifications:**
- [ ] Job alerts (new jobs matching skills)
- [ ] Application status updates
- [ ] Payment notifications
- [ ] New message alerts
- [ ] Review notifications
- [ ] Work log approvals

**Implementation:**
- [ ] In-app notifications
- [ ] Email notifications (NodeMailer)
- [ ] SMS notifications (Twilio/MSG91)
- [ ] Push notifications (Firebase Cloud Messaging - later)

### 7.2 Email Service
- [ ] Setup NodeMailer with SMTP
- [ ] Create email templates
- [ ] Welcome email
- [ ] Job alert emails
- [ ] Payment confirmation emails
- [ ] Password reset emails

---

## PHASE 8: Search & Filters (Week 11-12)

### 8.1 Advanced Search

**Search Endpoints:**
```
GET    /api/search/jobs            # Search jobs
GET    /api/search/employees       # Search employees
GET    /api/search/employers       # Search employers
GET    /api/search/suggestions     # Auto-suggestions
```

**Filters:**
- [ ] Category/Industry
- [ ] Skills
- [ ] Location (radius-based)
- [ ] Budget range
- [ ] Job type
- [ ] Rating
- [ ] Experience level
- [ ] Availability
- [ ] Urgency

**Implementation:**
- [ ] MongoDB text indexes
- [ ] Geospatial queries
- [ ] Aggregation pipelines
- [ ] Full-text search
- [ ] Autocomplete

---

## PHASE 9: Admin Panel Backend (Week 12-13)

### 9.1 Admin Endpoints

```
GET    /api/admin/dashboard        # Statistics
GET    /api/admin/users            # List users
PUT    /api/admin/users/:id/verify # Verify user
PUT    /api/admin/users/:id/block  # Block/Unblock user
GET    /api/admin/jobs             # All jobs
GET    /api/admin/payments         # All payments
GET    /api/admin/disputes         # All disputes
PUT    /api/admin/disputes/:id     # Resolve dispute
GET    /api/admin/reports          # Generate reports
```

**Features:**
- [ ] User management
- [ ] Job management
- [ ] Payment oversight
- [ ] Dispute resolution
- [ ] Analytics dashboard
- [ ] Content moderation
- [ ] System settings

---

## PHASE 10: Socket.io Integration (Week 13-14)

### 10.1 Real-time Features

**Chat System:**
- [ ] Setup Socket.io server
- [ ] Create chat rooms
- [ ] Send/receive messages
- [ ] Message history
- [ ] Typing indicators
- [ ] Read receipts
- [ ] File sharing

**Real-time Updates:**
- [ ] Job application notifications
- [ ] Payment status updates
- [ ] Live job status updates
- [ ] Online/offline status

**Socket Events:**
```javascript
// Client → Server
- connection
- join_room
- send_message
- typing
- read_message
- disconnect

// Server → Client
- new_message
- user_typing
- message_delivered
- message_read
- notification
- job_update
```

---

## PHASE 11: Security & Optimization (Week 14-15)

### 11.1 Security Implementation

- [ ] Rate limiting (express-rate-limit)
- [ ] Input sanitization
- [ ] SQL injection prevention (Mongoose handles)
- [ ] XSS protection (helmet)
- [ ] CORS configuration
- [ ] API key authentication for mobile app
- [ ] File upload security
- [ ] Password policies
- [ ] Session management
- [ ] Two-factor authentication (optional)

### 11.2 Performance Optimization

- [ ] Database indexing
- [ ] Query optimization
- [ ] Response caching (Redis - later)
- [ ] Pagination for large datasets
- [ ] Image compression
- [ ] CDN for static assets
- [ ] Database connection pooling
- [ ] Load testing

### 11.3 Error Handling & Logging

- [ ] Centralized error handling
- [ ] Error logging (Winston)
- [ ] API response standardization
- [ ] Error codes and messages
- [ ] Debug logging

---

## PHASE 12: Testing (Week 15-16)

### 12.1 Testing Setup

- [ ] Install testing frameworks (Jest, Supertest)
- [ ] Setup test database
- [ ] Create test fixtures

### 12.2 Write Tests

- [ ] Unit tests for utilities
- [ ] Integration tests for APIs
- [ ] Authentication tests
- [ ] CRUD operation tests
- [ ] Validation tests
- [ ] Edge case testing

### 12.3 Test Coverage

```bash
npm install --save-dev jest supertest mongodb-memory-server
```

- [ ] Aim for 80%+ code coverage
- [ ] Test all critical paths
- [ ] Test error scenarios

---

## PHASE 13: Documentation (Week 16-17)

### 13.1 API Documentation

- [ ] Setup Swagger/OpenAPI
- [ ] Document all endpoints
- [ ] Add request/response examples
- [ ] Include authentication details
- [ ] Error code documentation

### 13.2 Code Documentation

- [ ] Add JSDoc comments
- [ ] README.md with setup instructions
- [ ] Architecture documentation
- [ ] Database schema documentation
- [ ] Environment variables documentation

---

## PHASE 14: Deployment (Week 17-18)

### 14.1 Deployment Preparation

- [ ] Environment configuration
- [ ] Build scripts
- [ ] Database migration scripts
- [ ] Seed data scripts
- [ ] PM2 configuration

### 14.2 Hosting Options

**Free/Low-cost Options:**
- [ ] **Backend:** Railway / Render / Heroku
- [ ] **Database:** MongoDB Atlas (Free M0)
- [ ] **File Storage:** Cloudinary (Free tier)
- [ ] **Email:** SendGrid (Free tier)

**Deployment Steps:**
- [ ] Setup production environment
- [ ] Configure environment variables
- [ ] Deploy to hosting platform
- [ ] Setup custom domain
- [ ] Configure SSL certificate
- [ ] Setup monitoring (UptimeRobot)

### 14.3 CI/CD (Optional)

- [ ] Setup GitHub Actions
- [ ] Automated testing on push
- [ ] Automated deployment
- [ ] Rollback strategy

---

## PHASE 15: Firebase Integration (Week 18-19)

### 15.1 Firebase Setup

- [ ] Create Firebase project
- [ ] Setup Firebase Admin SDK
- [ ] Configure Firebase Authentication

### 15.2 Features to Add

- [ ] Social login (Google, Facebook)
- [ ] Phone authentication with OTP
- [ ] Push notifications (FCM)
- [ ] Firebase Storage for files
- [ ] Firebase Analytics

---

## Additional Features (Post-MVP)

### Advanced Features
- [ ] Multi-language support (i18n)
- [ ] SMS notifications (Twilio)
- [ ] WhatsApp notifications
- [ ] Advanced analytics
- [ ] Machine learning recommendations
- [ ] Video calls (WebRTC)
- [ ] Background jobs (Bull Queue)
- [ ] Caching layer (Redis)
- [ ] GraphQL API (optional)
- [ ] Microservices architecture (future)

### Integration Possibilities
- [ ] Payment gateway: Razorpay/PhonePe/Paytm
- [ ] Maps: Google Maps API
- [ ] SMS: MSG91/Twilio
- [ ] Email: SendGrid/AWS SES
- [ ] Storage: AWS S3/Cloudinary
- [ ] KYC: DigiLocker API
- [ ] Background checks: Third-party APIs

---

## Development Guidelines

### Code Quality
- Follow MVC/Clean Architecture pattern
- Use async/await instead of callbacks
- Implement proper error handling
- Write clean, readable code
- Use meaningful variable names
- Add comments for complex logic

### Git Workflow
- Feature branch workflow
- Meaningful commit messages
- Pull request reviews
- Version tagging

### Best Practices
- Keep controllers thin
- Business logic in services
- Validation in middleware
- Secure sensitive data
- Use environment variables
- Never commit secrets
- Regular backups

---

## Timeline Summary

| Phase | Duration | Focus Area |
|-------|----------|------------|
| 1 | Week 1-2 | Foundation & Setup |
| 2 | Week 2-3 | Database Design |
| 3 | Week 3-4 | Authentication |
| 4 | Week 4-7 | Core APIs |
| 5 | Week 7-9 | Work Management |
| 6 | Week 9-10 | Reviews & Ratings |
| 7 | Week 10-11 | Notifications |
| 8 | Week 11-12 | Search & Filters |
| 9 | Week 12-13 | Admin Panel |
| 10 | Week 13-14 | Socket.io |
| 11 | Week 14-15 | Security & Optimization |
| 12 | Week 15-16 | Testing |
| 13 | Week 16-17 | Documentation |
| 14 | Week 17-18 | Deployment |
| 15 | Week 18-19 | Firebase Integration |

**Total Estimated Time:** 18-19 weeks (4.5 months)

---

## Next Steps

1. **Start with Phase 1** - Setup project structure
2. **Create a GitHub repository**
3. **Setup MongoDB Atlas**
4. **Build incrementally** - Test each phase before moving forward
5. **Keep documentation updated**
6. **Regular testing** throughout development

---

## Resources

- **MongoDB Documentation:** https://docs.mongodb.com/
- **Express.js Guide:** https://expressjs.com/
- **JWT Best Practices:** https://jwt.io/
- **Node.js Best Practices:** https://github.com/goldbergyoni/nodebestpractices
- **Socket.io Docs:** https://socket.io/docs/

---

**Ready to start? Let's begin with Phase 1!** 🚀
