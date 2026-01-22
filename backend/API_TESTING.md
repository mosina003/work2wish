# Authentication API Testing Guide

## Base URL
```
http://localhost:5000/api/v1
```

## Available Endpoints

### 1. Register Employee
```http
POST /api/v1/auth/register/employee
Content-Type: application/json

{
  "email": "employee@example.com",
  "phone": "9876543210",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Employee registered successfully",
  "data": {
    "user": { ...userDetails },
    "tokens": {
      "accessToken": "eyJhbGc...",
      "refreshToken": "eyJhbGc..."
    }
  }
}
```

---

### 2. Register Employer
```http
POST /api/v1/auth/register/employer
Content-Type: application/json

{
  "email": "employer@example.com",
  "phone": "9876543211",
  "password": "password123",
  "firstName": "Jane",
  "lastName": "Smith",
  "companyName": "Tech Solutions Pvt Ltd"
}
```

---

### 3. Login
```http
POST /api/v1/auth/login
Content-Type: application/json

{
  "emailOrPhone": "employee@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": { ...userDetails },
    "tokens": {
      "accessToken": "eyJhbGc...",
      "refreshToken": "eyJhbGc..."
    }
  }
}
```

---

### 4. Get Current User (Protected)
```http
GET /api/v1/auth/me
Authorization: Bearer YOUR_ACCESS_TOKEN
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": { ...userDetails },
    "profile": { ...profileDetails }
  }
}
```

---

### 5. Refresh Token
```http
POST /api/v1/auth/refresh-token
Content-Type: application/json

{
  "refreshToken": "eyJhbGc..."
}
```

---

### 6. Logout (Protected)
```http
POST /api/v1/auth/logout
Authorization: Bearer YOUR_ACCESS_TOKEN
```

---

### 7. Forgot Password
```http
POST /api/v1/auth/forgot-password
Content-Type: application/json

{
  "email": "employee@example.com"
}
```

---

### 8. Reset Password
```http
POST /api/v1/auth/reset-password
Content-Type: application/json

{
  "token": "RESET_TOKEN_FROM_EMAIL",
  "newPassword": "newpassword123"
}
```

---

### 9. Verify Email
```http
POST /api/v1/auth/verify-email
Content-Type: application/json

{
  "token": "VERIFICATION_TOKEN_FROM_EMAIL"
}
```

---

### 10. Send Phone OTP (Protected)
```http
POST /api/v1/auth/send-phone-otp
Authorization: Bearer YOUR_ACCESS_TOKEN
```

---

### 11. Verify Phone (Protected)
```http
POST /api/v1/auth/verify-phone
Authorization: Bearer YOUR_ACCESS_TOKEN
Content-Type: application/json

{
  "otp": "123456"
}
```

---

## Testing with cURL

### Register Employee
```bash
curl -X POST http://localhost:5000/api/v1/auth/register/employee \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "phone": "9876543210",
    "password": "password123",
    "firstName": "John",
    "lastName": "Doe"
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "emailOrPhone": "john@example.com",
    "password": "password123"
  }'
```

### Get Current User
```bash
curl -X GET http://localhost:5000/api/v1/auth/me \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

---

## Testing with PowerShell

### Register Employee
```powershell
$body = @{
    email = "john@example.com"
    phone = "9876543210"
    password = "password123"
    firstName = "John"
    lastName = "Doe"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:5000/api/v1/auth/register/employee" `
    -Method Post `
    -ContentType "application/json" `
    -Body $body
```

### Login
```powershell
$body = @{
    emailOrPhone = "john@example.com"
    password = "password123"
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri "http://localhost:5000/api/v1/auth/login" `
    -Method Post `
    -ContentType "application/json" `
    -Body $body

$token = $response.data.tokens.accessToken
Write-Host "Access Token: $token"
```

### Get Current User
```powershell
$headers = @{
    Authorization = "Bearer $token"
}

Invoke-RestMethod -Uri "http://localhost:5000/api/v1/auth/me" `
    -Method Get `
    -Headers $headers
```

---

## Common Error Responses

### 400 Bad Request - Validation Error
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "Please provide a valid email"
    }
  ]
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "message": "Invalid or expired token"
}
```

### 403 Forbidden
```json
{
  "success": false,
  "message": "Account has been deactivated"
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "User not found"
}
```

### 500 Internal Server Error
```json
{
  "success": false,
  "message": "Registration failed",
  "error": "Error details"
}
```

---

## Notes

- **Access tokens** expire in 7 days (configurable in .env)
- **Refresh tokens** expire in 30 days (configurable in .env)
- **OTPs** expire in 10 minutes
- All protected routes require `Authorization: Bearer TOKEN` header
- Verification and reset tokens are currently logged to console (implement email/SMS later)


---

# Phase 4: Core APIs Documentation

See full documentation at: [API_TESTING_PHASE4.md](API_TESTING_PHASE4.md)
