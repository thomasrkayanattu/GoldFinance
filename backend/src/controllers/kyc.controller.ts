import type { Request, Response } from 'express';
import { KycRequest } from '../models/KycRequest';
import { User } from '../models/User';
import { createNotification } from './notification.controller';

// Customer submits KYC
export async function submitKyc(req: Request, res: Response) {
  try {
    if (!req.user || req.user.role !== 'customer') {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const { fullName, panNumber, aadhaarNumber, address, documents } = req.body || {};
    if (!fullName) return res.status(400).json({ message: 'fullName is required' });

    const created = await KycRequest.create({
      customerId: req.user.id,
      fullName,
      panNumber,
      aadhaarNumber,
      address,
      documents: documents || {},
      status: 'pending',
    });

    return res.status(201).json(created);
  } catch (err: any) {
    return res.status(500).json({ message: 'Failed to submit KYC', error: err?.message });
  }
}

// Customer gets own KYC requests
export async function getMyKyc(req: Request, res: Response) {
  try {
    if (!req.user || req.user.role !== 'customer') {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const items = await KycRequest.find({ customerId: req.user.id }).sort({ createdAt: -1 });
    return res.json(items);
  } catch (err: any) {
    return res.status(500).json({ message: 'Failed to fetch KYC', error: err?.message });
  }
}

// Staff: list pending or all
export async function listKyc(req: Request, res: Response) {
  try {
    if (!req.user || req.user.role !== 'staff') {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const { status } = req.query as { status?: string };
    const filter: any = {};
    if (status) filter.status = status;

    const items = await KycRequest.find(filter).sort({ createdAt: -1 });
    return res.json(items);
  } catch (err: any) {
    return res.status(500).json({ message: 'Failed to list KYC', error: err?.message });
  }
}

// Staff: approve
export async function approveKyc(req: Request, res: Response) {
  try {
    if (!req.user || req.user.role !== 'staff') {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const { id } = req.params;

    const updated = await KycRequest.findByIdAndUpdate(
      id,
      { status: 'approved', rejectionReason: undefined },
      { new: true }
    );

    if (!updated) return res.status(404).json({ message: 'KYC not found' });

    // Update user's KYC status to verified
    await User.findByIdAndUpdate(updated.customerId, { kycStatus: 'verified' });

    // Send notification to customer
    await createNotification(
      updated.customerId,
      'KYC Approved! 🎉',
      'Your KYC verification has been approved. You can now apply for loans.',
      'success',
      id,
      'kyc'
    );

    return res.json(updated);
  } catch (err: any) {
    return res.status(500).json({ message: 'Failed to approve KYC', error: err?.message });
  }
}

// Staff: reject
export async function rejectKyc(req: Request, res: Response) {
  try {
    if (!req.user || req.user.role !== 'staff') {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const { id } = req.params;
    const { reason } = req.body || {};

    const updated = await KycRequest.findByIdAndUpdate(
      id,
      { status: 'rejected', rejectionReason: reason || 'Not specified' },
      { new: true }
    );

    if (!updated) return res.status(404).json({ message: 'KYC not found' });

    // Update user's KYC status to rejected
    await User.findByIdAndUpdate(updated.customerId, { kycStatus: 'rejected' });

    // Send notification to customer
    await createNotification(
      updated.customerId,
      'KYC Rejected',
      `Your KYC verification has been rejected. Reason: ${reason || 'Not specified'}. Please resubmit with correct information.`,
      'error',
      id,
      'kyc'
    );

    return res.json(updated);
  } catch (err: any) {
    return res.status(500).json({ message: 'Failed to reject KYC', error: err?.message });
  }
}
