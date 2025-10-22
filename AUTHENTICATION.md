# Authentication System Documentation

## Overview
Complete JWT-based authentication system for GoldFinance application with user registration and login for both customers and staff.

## Backend API Endpoints

### Authentication Routes
Base URL: `http://localhost:5000/api/auth`

#### 1. Register New User
```
POST /api/auth/register
Content-Type: application/json

Body:
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+91 9876543210",
  "password": "password123",
  "role": "customer" // or "staff"
}

Response (201):
{
  "message": "Registration successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "email": "john@example.com",
    "name": "John Doe",
    "role": "customer",
    "phone": "+91 9876543210",
    "kycStatus": "pending",
    "createdAt": "2025-09-30T12:00:00.000Z"
  }
}
```

#### 2. Login
```
POST /api/auth/login
Content-Type: application/json

Body:
{
  "email": "john@example.com",
  "password": "password123"
}

Response (200):
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "email": "john@example.com",
    "name": "John Doe",
    "role": "customer",
    "phone": "+91 9876543210",
    "kycStatus": "pending",
    "createdAt": "2025-09-30T12:00:00.000Z"
  }
}
```

#### 3. Get Profile (Protected)
```
GET /api/auth/profile
Authorization: Bearer <token>

Response (200):
{
  "id": "507f1f77bcf86cd799439011",
  "email": "john@example.com",
  "name": "John Doe",
  "role": "customer",
  "phone": "+91 9876543210",
  "kycStatus": "pending",
  "createdAt": "2025-09-30T12:00:00.000Z"
}
```

## Frontend Pages

### 1. Register Page
- **Route**: `/register`
- **Features**:
  - Full name input
  - Email input
  - Phone number input
  - Password input (min 6 characters)
  - Confirm password
  - Role selection (Customer/Staff)
  - Link to login page
  - Form validation
  - Error handling

### 2. Login Page
- **Route**: `/login`
- **Features**:
  - Email input
  - Password input
  - Link to register page
  - Demo account quick-fill buttons
  - Form validation
  - Error handling

## Authentication Flow

### Registration Flow
1. User fills registration form
2. Frontend validates inputs (password match, length, etc.)
3. POST request to `/api/auth/register`
4. Backend validates data and checks for existing user
5. Password is hashed using bcrypt
6. User document created in MongoDB
7. JWT token generated and returned
8. Token and user data stored in localStorage
9. User redirected to dashboard based on role

### Login Flow
1. User enters email and password
2. POST request to `/api/auth/login`
3. Backend finds user by email
4. Password compared using bcrypt
5. JWT token generated if credentials valid
6. Token and user data stored in localStorage
7. User redirected to dashboard based on role

### Token Validation
1. On app load, check for stored token
2. If token exists, validate with `/api/auth/profile`
3. If valid, restore user session
4. If invalid, clear storage and show login

### Protected Routes
All API routes (except auth routes) now support JWT authentication:
- Include `Authorization: Bearer <token>` header
- Fallback to legacy `x-user-id` and `x-role` headers for backward compatibility

## Security Features

### Backend
- ✅ Password hashing with bcrypt (10 salt rounds)
- ✅ JWT token-based authentication
- ✅ Token expiration (7 days)
- ✅ Email uniqueness validation
- ✅ Role-based access control
- ✅ Password minimum length (6 characters)
- ✅ Email lowercase normalization
- ✅ Secure password comparison

### Frontend
- ✅ Token stored in localStorage
- ✅ Automatic token validation on app load
- ✅ Token included in all API requests
- ✅ Auto-logout on token expiration
- ✅ Password confirmation validation
- ✅ Client-side form validation
- ✅ Error message display

## User Roles

### Customer (Default)
- Can submit KYC requests
- Can apply for loans
- Can view own loans and KYC status
- Default KYC status: "pending"

### Staff
- Can view all KYC requests
- Can approve/reject KYC
- Can view all loan applications
- Can approve/reject loans
- Can view customer list

### Admin
- Full system access
- User management
- Reports and analytics
- System settings
- Must be created manually (not via registration)

## Database Schema

### User Model
```typescript
{
  email: String (unique, required, lowercase)
  password: String (required, hashed, min 6 chars)
  name: String (required)
  role: String (enum: customer, staff, admin)
  phone: String (required)
  kycStatus: String (enum: pending, verified, rejected)
  createdAt: Date
  updatedAt: Date
}
```

## Environment Variables

### Backend (.env)
```
PORT=5000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/golddb
JWT_SECRET=your-secret-key-change-in-production
```

## Testing the System

### 1. Start Backend
```bash
cd backend
npm run dev
```

### 2. Start Frontend
```bash
npm run dev
```

### 3. Register New User
- Navigate to `http://localhost:5173/register`
- Fill in the form
- Click "Create Account"
- Should redirect to dashboard

### 4. Login
- Navigate to `http://localhost:5173/login`
- Enter credentials
- Click "Sign In"
- Should redirect to dashboard

### 5. Test API with curl
```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "phone": "+91 9876543210",
    "password": "password123",
    "role": "customer"
  }'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'

# Get Profile (use token from login response)
curl http://localhost:5000/api/auth/profile \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## Migration Notes

### Backward Compatibility
The system maintains backward compatibility with the old header-based auth:
- Old endpoints still work with `x-user-id` and `x-role` headers
- New endpoints use JWT tokens via `Authorization: Bearer <token>`
- Middleware checks JWT first, falls back to headers

### Existing Demo Accounts
Demo accounts still work but need to be created in the database:
- customer@goldfinance.com
- staff@goldfinance.com
- admin@goldfinance.com

## Next Steps

1. ✅ User registration and login implemented
2. ✅ JWT authentication system
3. ✅ Protected routes with role-based access
4. 🔄 Email verification (optional enhancement)
5. 🔄 Password reset functionality (optional enhancement)
6. 🔄 Refresh token mechanism (optional enhancement)
7. 🔄 Rate limiting on auth endpoints (optional enhancement)

## Troubleshooting

### "User already exists" error
- Email is already registered
- Try different email or use login

### "Invalid email or password" error
- Check credentials are correct
- Passwords are case-sensitive

### Token expired
- Login again to get new token
- Tokens expire after 7 days

### CORS errors
- Backend CORS is configured for all origins
- Check backend is running on port 5000

### MongoDB connection errors
- Check MONGODB_URI in .env
- Ensure MongoDB Atlas cluster is accessible
- Check IP whitelist in MongoDB Atlas
