import mongoose, { Schema, type Document, type Model } from 'mongoose';

export type LoanStatus = 'pending' | 'approved' | 'rejected' | 'completed';

export interface ILoanRequest extends Document {
  customerId: string;
  amount: number;
  remainingBalance?: number;
  purpose?: string;
  collateralType?: 'gold' | 'none' | 'other';
  interest?: number;
  tenure?:number,
  goldDetails?: {
    weightGrams?: number;
    karat?: number;
    description?: string;
    photos?: string[]; // Array of photo URLs or base64 strings
  };
  status: LoanStatus;
  rejectionReason?: string;
  appointmentDetails?: {
    date: string;
    time: string;
    location: string;
    instructions?: string;
  };
  payments?: Array<{
    amount: number;
    date: Date;
    transactionId: string;
    paymentMethod: string;
    emiMonth: number;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

const LoanRequestSchema = new Schema<ILoanRequest>(
  {
    customerId: { type: String, required: true, index: true },
    amount: { type: Number, required: true, min: 0 },
    remainingBalance: { type: Number, min: 0 },
    purpose: { type: String },
    collateralType: { type: String, enum: ['gold', 'none', 'other'], default: 'none' },
    interest :Number,
    tenure :Number,
    goldDetails: {
      weightGrams: Number,
      karat: Number,
      description: String,
      photos: [String],
    },
    status: { type: String, enum: ['pending', 'approved', 'rejected', 'completed'], default: 'pending', index: true },
    rejectionReason: { type: String },
    appointmentDetails: {
      date: String,
      time: String,
      location: String,
      instructions: String,
    },
    payments: [{
      amount: { type: Number, required: true },
      date: { type: Date, default: Date.now },
      transactionId: { type: String, required: true },
      paymentMethod: { type: String, required: true },
      emiMonth: { type: Number, required: true },
    }],
  },
  { timestamps: true }
);

export const LoanRequest: Model<ILoanRequest> =
  mongoose.models.LoanRequest || mongoose.model<ILoanRequest>('LoanRequest', LoanRequestSchema);
