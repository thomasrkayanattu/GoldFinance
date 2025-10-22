import type { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { User } from '../models/User';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const JWT_EXPIRES_IN = '7d';

// Register new user
export async function register(req: Request, res: Response) {
  try {
    const { email, password, name, phone, role } = req.body;

    // Validate required fields
    if (!email || !password || !name || !phone) {
      return res.status(400).json({ 
        message: 'Email, password, name, and phone are required' 
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ 
        message: 'User with this email already exists' 
      });
    }

    // Validate role - allow admin registration with special email
    let userRole = 'customer';
    let staffApprovalStatus: 'pending' | 'approved' | undefined = undefined;
    
    if (role === 'staff') {
      userRole = 'staff';
      staffApprovalStatus = 'pending'; // Staff requires admin approval
    } else if (role === 'admin' && email.toLowerCase() === 'admin@gmail.com') {
      userRole = 'admin';
    }

    // Create new user
    const user = await User.create({
      email: email.toLowerCase(),
      password,
      name,
      phone,
      role: userRole,
      kycStatus: 'pending',
      staffApprovalStatus,
    });

    // Generate JWT token
    const token = jwt.sign(
      { 
        id: user._id, 
        email: user.email, 
        role: user.role 
      },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    // Return user data (without password)
    const message = user.role === 'staff' 
      ? 'Registration successful. Your account is pending admin approval. You will be able to login once approved.'
      : 'Registration successful';
    
    return res.status(201).json({
      message,
      token,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
        phone: user.phone,
        kycStatus: user.kycStatus,
        staffApprovalStatus: user.staffApprovalStatus,
        createdAt: user.createdAt,
      },
    });
  } catch (err: any) {
    console.error('Registration error:', err);
    return res.status(500).json({ 
      message: 'Registration failed', 
      error: err?.message 
    });
  }
}

// Login user
export async function login(req: Request, res: Response) {
  try {
    const { email, password } = req.body;

    // Validate required fields
    if (!email || !password) {
      return res.status(400).json({ 
        message: 'Email and password are required' 
      });
    }

    // Find user by email
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ 
        message: 'Invalid email or password' 
      });
    }

    // Check password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ 
        message: 'Invalid email or password' 
      });
    }

    // Check if staff account is approved
    if (user.role === 'staff' && user.staffApprovalStatus !== 'approved') {
      const statusMessage = user.staffApprovalStatus === 'rejected' 
        ? 'Your staff account has been rejected by the admin. Please contact support.'
        : 'Your staff account is pending admin approval. Please wait for approval before logging in.';
      
      return res.status(403).json({ 
        message: statusMessage,
        staffApprovalStatus: user.staffApprovalStatus
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { 
        id: user._id, 
        email: user.email, 
        role: user.role 
      },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    // Return user data (without password)
    return res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
        phone: user.phone,
        kycStatus: user.kycStatus,
        createdAt: user.createdAt,
      },
    });
  } catch (err: any) {
    console.error('Login error:', err);
    return res.status(500).json({ 
      message: 'Login failed', 
      error: err?.message 
    });
  }
}

// Promote user to admin (special endpoint for admin@gmail.com only)
export async function promoteToAdmin(req: Request, res: Response) {
  try {
    const { email, secretKey } = req.body;
    
    // Simple security check
    if (secretKey !== 'promote-admin-2024' || email !== 'admin@gmail.com') {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    
    const user = await User.findOneAndUpdate(
      { email: email.toLowerCase() },
      { role: 'admin', kycStatus: 'approved' },
      { new: true }
    );
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    return res.json({
      message: 'User promoted to admin successfully',
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });
  } catch (err: any) {
    console.error('Promote to admin error:', err);
    return res.status(500).json({ 
      message: 'Failed to promote user', 
      error: err?.message 
    });
  }
}

// Get current user profile (or another user's profile if x-user-id header is provided and requester is staff)
export async function getProfile(req: Request, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    // Check if staff is requesting another user's profile
    const requestedUserId = req.headers['x-user-id'] as string;
    let userId = req.user.id;

    if (requestedUserId && req.user.role === 'staff') {
      // Staff can view any user's profile
      userId = requestedUserId;
    }

    const user = await User.findById(userId).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.json({
      id: user._id,
      email: user.email,
      name: user.name,
      role: user.role,
      phone: user.phone,
      kycStatus: user.kycStatus,
      createdAt: user.createdAt,
    });
  } catch (err: any) {
    console.error('Get profile error:', err);
    return res.status(500).json({ 
      message: 'Failed to get profile', 
      error: err?.message 
    });
  }
}
