# Work2Wish Backend API

Backend API for Work2Wish - A Blue Collar Freelancing Platform connecting skilled workers with employers.

## 🚀 Tech Stack

- **Runtime:** Node.js (v18+)
- **Framework:** Express.js
- **Database:** MongoDB Atlas
- **Authentication:** JWT (JSON Web Tokens)
- **Validation:** Express Validator
- **Security:** Helmet, CORS, Rate Limiting
- **Logging:** Winston

## 📋 Prerequisites

- Node.js (v18 or higher)
- MongoDB Atlas account (or local MongoDB)
- npm or yarn

## ⚙️ Installation

1. **Clone the repository:**
```bash
cd backend
```

2. **Install dependencies:**
```bash
npm install
```

3. **Setup environment variables:**
   - Copy `.env.example` to `.env`
   - Update the variables with your configuration

```bash
cp .env.example .env
```

4. **Configure MongoDB:**
   - Create a MongoDB Atlas cluster (free tier)
   - Get your connection string
   - Update `MONGODB_URI` in `.env`

## 🎯 Running the Application

**Development mode (with auto-reload):**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

**Run tests:**
```bash
npm test
```

**Lint code:**
```bash
npm run lint
```

**Format code:**
```bash
npm run format
```

## 📡 API Endpoints

### Base URL
```
http://localhost:5000/api/v1
```

### Available Endpoints

#### Health Check
```http
GET /api/v1/health
```

#### API Info
```http
GET /api/v1/info
```

## 🗂️ Project Structure

```
backend/
├── src/
│   ├── config/
│   │   ├── database.js       # MongoDB connection
│   │   ├── env.js            # Environment variables
│   │   └── constants.js      # Application constants
│   ├── models/               # Mongoose models (to be added)
│   ├── controllers/          # Route controllers (to be added)
│   ├── routes/               # API routes
│   │   └── index.js          # Main router
│   ├── middlewares/          # Custom middleware
│   │   ├── errorHandler.js   # Global error handler
│   │   └── rateLimiter.js    # Rate limiting
│   ├── utils/                # Utility functions
│   │   ├── logger.js         # Winston logger
│   │   ├── ApiResponse.js    # Standard response
│   │   ├── ApiError.js       # Custom error class
│   │   └── asyncHandler.js   # Async error wrapper
│   ├── validators/           # Request validators (to be added)
│   ├── services/             # Business logic (to be added)
│   └── app.js                # Express app configuration
├── logs/                     # Application logs
├── uploads/                  # File uploads
├── tests/                    # Test files (to be added)
├── .env                      # Environment variables
├── .env.example              # Environment template
├── .gitignore                # Git ignore file
├── server.js                 # Server entry point
├── package.json              # Dependencies
└── README.md                 # Documentation
```

## 🔐 Environment Variables

Key environment variables to configure:

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
JWT_EXPIRE=7d
CORS_ORIGIN=http://localhost:3000
```

See `.env.example` for complete list.

## 🛡️ Security Features

- Helmet.js for security headers
- CORS protection
- Rate limiting
- JWT authentication
- Input validation
- Request sanitization
- Error handling
- Logging

## 📝 Code Style

- ESLint for linting
- Prettier for formatting
- Consistent naming conventions
- JSDoc comments for documentation

## 🧪 Testing

Tests will be written using:
- Jest (Testing framework)
- Supertest (HTTP assertions)
- MongoDB Memory Server (Test database)

## 📊 Logging

- Winston for logging
- Daily log rotation
- Separate error logs
- Request logging with Morgan

## 🚦 Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict
- `422` - Validation Error
- `429` - Too Many Requests
- `500` - Internal Server Error

## 📈 Next Steps

Phase 2 will include:
- Database models (User, Job, Application, etc.)
- Authentication system (JWT)
- User registration/login
- Profile management
- And more...

## 🤝 Contributing

Follow the development roadmap in `BACKEND_ROADMAP.md`

## 📄 License

MIT

## 👥 Team

Work2Wish Development Team

---

**Happy Coding! 🎉**
