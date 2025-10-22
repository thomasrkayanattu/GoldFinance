import mongoose, { Schema, type Document, type Model } from 'mongoose';

export type NotificationType = 'info' | 'success' | 'warning' | 'error';

export interface INotification extends Document {
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  read: boolean;
  relatedId?: string; // ID of related KYC/Loan request
  relatedType?: 'kyc' | 'loan';
  createdAt: Date;
  updatedAt: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    userId: { 
      type: String, 
      required: true, 
      index: true 
    },
    title: { 
      type: String, 
      required: true 
    },
    message: { 
      type: String, 
      required: true 
    },
    type: { 
      type: String, 
      enum: ['info', 'success', 'warning', 'error'], 
      default: 'info' 
    },
    read: { 
      type: Boolean, 
      default: false,
      index: true 
    },
    relatedId: { 
      type: String 
    },
    relatedType: { 
      type: String, 
      enum: ['kyc', 'loan'] 
    },
  },
  { 
    timestamps: true 
  }
);

// Index for efficient queries
NotificationSchema.index({ userId: 1, read: 1, createdAt: -1 });

export const Notification: Model<INotification> =
  mongoose.models.Notification || mongoose.model<INotification>('Notification', NotificationSchema);
