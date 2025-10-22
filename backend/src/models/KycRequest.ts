import mongoose, { Schema, type Document, type Model } from 'mongoose';

export type KycStatus = 'pending' | 'approved' | 'rejected';

export interface IKycRequest extends Document {
  customerId: string;
  fullName: string;
  panNumber?: string;
  aadhaarNumber?: string;
  address?: string;
  documents?: {
    panCard?: string;
    aadhaarCard?: string;
    photo?: string;
    incomeProof?: string;
  };
  status: KycStatus;
  rejectionReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

const KycRequestSchema = new Schema<IKycRequest>(
  {
    customerId: { type: String, required: true, index: true },
    fullName: { type: String, required: true },
    panNumber: { type: String },
    aadhaarNumber: { type: String },
    address: { type: String },
    documents: {
      panCard: { type: String },
      aadhaarCard: { type: String },
      photo: { type: String },
      incomeProof: { type: String },
    },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending', index: true },
    rejectionReason: { type: String },
  },
  { timestamps: true }
);

export const KycRequest: Model<IKycRequest> =
  mongoose.models.KycRequest || mongoose.model<IKycRequest>('KycRequest', KycRequestSchema);
