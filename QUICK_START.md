# 🚀 Quick Start Guide

## Start the Application

### 1. Start Backend (Terminal 1)
```bash
cd backend
npm run dev
```
✅ Backend running on: http://localhost:5000

### 2. Start Frontend (Terminal 2)
```bash
npm run dev
```
✅ Frontend running on: http://localhost:5173 (or 5174)

## Test the System

### Option 1: Use the UI
1. Open browser: http://localhost:5173
2. Click "Create account"
3. Fill in the registration form
4. Click "Create Account"
5. You're logged in! 🎉

### Option 2: Use API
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
```

## Key URLs

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000/api
- **Health Check**: http://localhost:5000/api/health
- **Login Page**: http://localhost:5173/login
- **Register Page**: http://localhost:5173/register

## User Roles

### Customer
- Register at `/register` with role "customer"
- Access customer dashboard
- Submit KYC requests
- Apply for loans
- View loan status

### Staff
- Register at `/register` with role "staff"
- Access staff dashboard
- Verify KYC requests
- Approve/reject loans
- View all customers

### Admin
- Must be created manually in database
- Full system access
- User management
- Reports and analytics

## Common Commands

```bash
# Backend
cd backend
npm install          # Install dependencies
npm run dev          # Start dev server
npm run build        # Build for production
npm start            # Run production build

# Frontend
npm install          # Install dependencies
npm run dev          # Start dev server
npm run build        # Build for production
npm run preview      # Preview production build
```

## Environment Setup

### Backend .env
```
PORT=5000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/golddb
JWT_SECRET=your-secret-key-change-in-production
```

## Troubleshooting

### Backend won't start
- Check MongoDB URI in `.env`
- Run `npm install` in backend folder

### Frontend won't start
- Run `npm install` in project root
- Check if port 5173 is available

### Can't register/login
- Ensure backend is running
- Check MongoDB connection
- Verify .env file exists

### Token errors
- Clear localStorage and login again
- Check JWT_SECRET is set in .env

## File Structure

```
project/
├── backend/              # Node.js + Express backend
│   ├── src/
│   │   ├── models/      # MongoDB models
│   │   ├── controllers/ # Route handlers
│   │   ├── routes/      # API routes
│   │   └── middleware/  # Auth middleware
│   └── .env             # Environment variables
├── src/                 # React frontend
│   ├── pages/
│   │   └── auth/        # Login & Register pages
│   ├── contexts/        # Auth context
│   └── utils/           # API utilities
└── Documentation files

```

## Need Help?

- 📖 **Full Documentation**: See `AUTHENTICATION.md`
- 🛠️ **Setup Guide**: See `SETUP_GUIDE.md`
- 📝 **Implementation Details**: See `IMPLEMENTATION_SUMMARY.md`

## Success Checklist

- [ ] Backend running on port 5000
- [ ] Frontend running on port 5173/5174
- [ ] MongoDB connected
- [ ] Can access login page
- [ ] Can register new user
- [ ] Can login successfully
- [ ] Redirected to dashboard after login

---

**You're all set! Happy coding! 🎉**
