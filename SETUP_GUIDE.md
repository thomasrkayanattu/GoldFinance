# GoldFinance - Complete Setup Guide

## 🎉 What's New: Authentication System

A complete user registration and login system has been implemented with:
- ✅ JWT-based authentication
- ✅ User registration for customers and staff
- ✅ Secure password hashing with bcrypt
- ✅ Login/logout functionality
- ✅ Protected routes with role-based access
- ✅ Token validation and auto-refresh

## 📋 Prerequisites

- Node.js (v16 or higher)
- MongoDB Atlas account (or local MongoDB)
- npm or yarn package manager

## 🚀 Quick Start

### 1. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env and add your MongoDB URI and JWT secret
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/golddb
# JWT_SECRET=your-secret-key-here

# Start backend server
npm run dev
```

Backend will run on: `http://localhost:5000`

### 2. Frontend Setup

```bash
# Navigate to project root
cd ..

# Install dependencies (if not already done)
npm install

# Start frontend development server
npm run dev
```

Frontend will run on: `http://localhost:5173` (or 5174 if 5173 is busy)

## 🔐 Authentication Features

### Registration
- Navigate to `/register` or click "Create account" on login page
- Fill in:
  - Full Name
  - Email Address
  - Phone Number
  - Password (min 6 characters)
  - Confirm Password
  - Account Type (Customer or Staff)
- Click "Create Account"
- Automatically logged in and redirected to dashboard

### Login
- Navigate to `/login`
- Enter email and password
- Click "Sign In"
- Redirected to role-specific dashboard

### Demo Accounts
For testing, you can use the quick-fill buttons on the login page:
- **Customer**: customer@goldfinance.com / demo123
- **Staff**: staff@goldfinance.com / demo123
- **Admin**: admin@goldfinance.com / demo123

*Note: Demo accounts need to be created in the database first via registration or manually.*

## 📁 Project Structure

```
project/
├── backend/
│   ├── src/
│   │   ├── models/
│   │   │   ├── User.ts              # User model with auth
│   │   │   ├── KycRequest.ts
│   │   │   └── LoanRequest.ts
│   │   ├── controllers/
│   │   │   ├── auth.controller.ts   # Auth logic
│   │   │   ├── kyc.controller.ts
│   │   │   ├── loan.controller.ts
│   │   │   └── health.controller.ts
│   │   ├── routes/
│   │   │   ├── auth.route.ts        # Auth endpoints
│   │   │   ├── kyc.route.ts
│   │   │   ├── loan.route.ts
│   │   │   ├── health.route.ts
│   │   │   └── index.ts
│   │   ├── middleware/
│   │   │   └── auth.ts              # JWT middleware
│   │   ├── config/
│   │   │   └── db.ts
│   │   ├── app.ts
│   │   └── server.ts
│   ├── package.json
│   ├── tsconfig.json
│   └── .env
├── src/
│   ├── pages/
│   │   ├── auth/
│   │   │   ├── LoginPage.tsx        # Login page
│   │   │   └── RegisterPage.tsx     # Registration page
│   │   ├── customer/
│   │   ├── staff/
│   │   └── admin/
│   ├── contexts/
│   │   └── AuthContext.tsx          # Auth state management
│   ├── utils/
│   │   └── api.ts                   # API helper functions
│   ├── components/
│   ├── types/
│   └── App.tsx
├── AUTHENTICATION.md                 # Auth documentation
└── SETUP_GUIDE.md                   # This file
```

## 🔧 Backend API Endpoints

### Authentication
```
POST   /api/auth/register    - Register new user
POST   /api/auth/login       - Login user
GET    /api/auth/profile     - Get current user (protected)
```

### Health Check
```
GET    /api/health           - Server health check
```

### KYC Management
```
POST   /api/kyc/submit       - Submit KYC (customer)
GET    /api/kyc/me           - Get own KYC (customer)
GET    /api/kyc              - List all KYC (staff)
POST   /api/kyc/:id/approve  - Approve KYC (staff)
POST   /api/kyc/:id/reject   - Reject KYC (staff)
```

### Loan Management
```
POST   /api/loans/submit        - Submit loan (customer)
GET    /api/loans/me            - Get own loans (customer)
GET    /api/loans               - List all loans (staff)
POST   /api/loans/:id/approve   - Approve loan (staff)
POST   /api/loans/:id/reject    - Reject loan (staff)
```

## 🎨 Frontend Routes

### Public Routes
- `/login` - Login page
- `/register` - Registration page

### Customer Routes (Protected)
- `/customer/dashboard` - Customer dashboard
- `/customer/kyc` - KYC submission
- `/customer/gold` - Gold items management
- `/customer/apply-loan` - Loan application
- `/customer/my-loans` - View loans
- `/customer/wallet` - Digital gold wallet

### Staff Routes (Protected)
- `/staff/dashboard` - Staff dashboard
- `/staff/kyc-verification` - KYC verification
- `/staff/gold-verification` - Gold verification
- `/staff/loan-approval` - Loan approval
- `/staff/customers` - Customer management

### Admin Routes (Protected)
- `/admin/dashboard` - Admin dashboard
- `/admin/users` - User management
- `/admin/loans` - Loan management
- `/admin/reports` - Reports
- `/admin/settings` - Settings

## 🔒 Security Features

### Backend Security
- ✅ Password hashing with bcrypt (10 salt rounds)
- ✅ JWT token authentication
- ✅ Token expiration (7 days)
- ✅ CORS enabled
- ✅ Helmet security headers
- ✅ Role-based access control
- ✅ Input validation

### Frontend Security
- ✅ Token stored in localStorage
- ✅ Automatic token validation
- ✅ Protected routes
- ✅ Auto-logout on token expiration
- ✅ Password confirmation validation

## 🧪 Testing the System

### 1. Test Registration
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+91 9876543210",
    "password": "password123",
    "role": "customer"
  }'
```

### 2. Test Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

### 3. Test Protected Endpoint
```bash
# Use token from login response
curl http://localhost:5000/api/auth/profile \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## 📦 Dependencies

### Backend
- express - Web framework
- mongoose - MongoDB ODM
- bcryptjs - Password hashing
- jsonwebtoken - JWT authentication
- cors - CORS middleware
- helmet - Security headers
- morgan - HTTP logging
- dotenv - Environment variables
- typescript - Type safety

### Frontend
- react - UI library
- react-router-dom - Routing
- tailwindcss - Styling
- vite - Build tool
- typescript - Type safety

## 🐛 Troubleshooting

### Backend won't start
- Check MongoDB URI is correct in `.env`
- Ensure MongoDB Atlas IP whitelist includes your IP
- Verify all dependencies are installed: `npm install`

### Frontend won't connect to backend
- Ensure backend is running on port 5000
- Check CORS settings in backend
- Verify API_URL in `src/contexts/AuthContext.tsx`

### Registration fails
- Check MongoDB connection
- Verify email is unique
- Ensure password is at least 6 characters

### Login fails
- Verify credentials are correct
- Check user exists in database
- Ensure backend is running

### Token expired errors
- Login again to get new token
- Tokens expire after 7 days

## 🎯 Next Steps

1. **Create Admin User**: Manually create an admin user in MongoDB
2. **Email Verification**: Add email verification for new users
3. **Password Reset**: Implement forgot password functionality
4. **Profile Management**: Allow users to update their profiles
5. **2FA**: Add two-factor authentication
6. **Rate Limiting**: Add rate limiting to auth endpoints
7. **Refresh Tokens**: Implement refresh token mechanism

## 📚 Additional Documentation

- `AUTHENTICATION.md` - Detailed authentication documentation
- `backend/README.md` - Backend-specific documentation
- `README.md` - Project overview

## 🤝 Support

For issues or questions:
1. Check the troubleshooting section
2. Review the authentication documentation
3. Check backend logs for errors
4. Verify environment variables are set correctly

## ✨ Features Summary

### Completed ✅
- User registration (customer/staff)
- User login with JWT
- Password hashing and security
- Protected routes
- Role-based access control
- Token validation
- Auto-logout on token expiration
- Beautiful UI with Tailwind CSS
- MongoDB integration
- TypeScript throughout

### Coming Soon 🔄
- Email verification
- Password reset
- Profile management
- 2FA authentication
- Refresh tokens
- Rate limiting

---

**Happy Coding! 🚀**
