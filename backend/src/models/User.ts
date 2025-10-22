import mongoose, { Schema, type Document, type Model } from 'mongoose';
import bcrypt from 'bcryptjs';

export type UserRole = 'customer' | 'staff' | 'admin';
export type KycStatus = 'pending' | 'verified' | 'rejected';
export type LoginVerificationStatus = 'pending' | 'approved' | 'rejected';
export type StaffApprovalStatus = 'pending' | 'approved' | 'rejected';

export interface IUser extends Document {
  email: string;
  password: string;
  name: string;
  role: UserRole;
  phone: string;
  kycStatus: KycStatus;
  loginVerificationStatus?: LoginVerificationStatus;
  loginVerificationMethod?: string;
  lastLoginAttempt?: Date;
  staffApprovalStatus?: StaffApprovalStatus;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

const UserSchema = new Schema<IUser>(
  {
    email: { 
      type: String, 
      required: true, 
      unique: true, 
      lowercase: true,
      trim: true,
      index: true 
    },
    password: { 
      type: String, 
      required: true,
      minlength: 6 
    },
    name: { 
      type: String, 
      required: true,
      trim: true 
    },
    role: { 
      type: String, 
      enum: ['customer', 'staff', 'admin'], 
      default: 'customer',
      index: true 
    },
    phone: { 
      type: String, 
      required: true,
      trim: true 
    },
    kycStatus: { 
      type: String, 
      enum: ['pending', 'verified', 'rejected'], 
      default: 'pending',
      index: true 
    },
    loginVerificationStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'approved', // Default to approved for existing users
      index: true
    },
    loginVerificationMethod: {
      type: String,
      trim: true
    },
    lastLoginAttempt: {
      type: Date
    },
    staffApprovalStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      index: true
    },
  },
  { 
    timestamps: true 
  }
);

// Hash password before saving
UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error: any) {
    next(error);
  }
});

// Method to compare passwords
UserSchema.methods.comparePassword = async function (candidatePassword: string): Promise<boolean> {
  return bcrypt.compare(candidatePassword, this.password);
};

export const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
