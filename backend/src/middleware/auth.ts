import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

export type Role = 'customer' | 'staff' | 'admin';

export interface AuthedUser {
  id: string;
  role: Role;
  email?: string;
}

declare global {
  namespace Express {
    // eslint-disable-next-line @typescript-eslint/no-empty-interface
    interface User extends AuthedUser {}
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    interface Request {
      user?: AuthedUser;
    }
  }
}

// JWT-based authentication middleware
export function authenticateToken(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    // Fallback to header-based auth for backward compatibility
    const id = (req.header('x-user-id') || '').trim();
    const role = (req.header('x-role') || '').trim() as Role;
    if (id && (role === 'customer' || role === 'staff' || role === 'admin')) {
      req.user = { id, role };
      return next();
    }
    return res.status(401).json({ message: 'Authentication required' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as AuthedUser;
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(403).json({ message: 'Invalid or expired token' });
  }
}

// Attach user from token (optional - doesn't fail if no token)
export function attachUser(req: Request, _res: Response, next: NextFunction) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (token) {
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as AuthedUser;
      req.user = decoded;
    } catch (err) {
      // Token invalid, but we don't fail - just continue without user
    }
  } else {
    // Fallback to header-based auth for backward compatibility
    const id = (req.header('x-user-id') || '').trim();
    const role = (req.header('x-role') || '').trim() as Role;
    if (id && (role === 'customer' || role === 'staff' || role === 'admin')) {
      req.user = { id, role };
    }
  }
  
  next();
}

// Require authentication (must have valid token)
export function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.user) {
    return res.status(401).json({ message: 'Authentication required' });
  }
  next();
}

// Require specific role
export function requireRole(required: Role | Role[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    
    const roles = Array.isArray(required) ? required : [required];
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    
    next();
  };
}

// Check if user is admin
export const isAdmin = (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Authentication required' });
  }
  
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  
  next();
};

// Alias for requireRole(['admin'])
export const requireAdmin = requireRole('admin');
