import type { Request, Response } from 'express';
import { LoanRequest } from '../models/LoanRequest';
import { User } from '../models/User';
import { createNotification } from './notification.controller';

// Customer submits Loan request
export async function submitLoan(req: Request, res: Response) {
  try {
    if (!req.user || req.user.role !== 'customer') {
      return res.status(403).json({ message: 'Forbidden' });
    }

    // Check if user's KYC is verified
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.kycStatus !== 'verified') {
      return res.status(403).json({ 
        message: 'KYC verification required',
        kycStatus: user.kycStatus,
        details: user.kycStatus === 'pending' 
          ? 'Your KYC is pending approval. Please wait for staff verification.'
          : user.kycStatus === 'rejected'
          ? 'Your KYC was rejected. Please resubmit your KYC documents.'
          : 'Please complete your KYC verification before applying for a loan.'
      });
    }

    const { amount, purpose, collateralType, goldDetails,interest,tenure } = req.body || {};
    
    // Debug: Log what we received
    console.log('Received loan submission');
    console.log('Amount:', amount);
    console.log('Has goldDetails:', !!goldDetails);
    if (goldDetails) {
      if (goldDetails?.photos) {
        goldDetails.photos = goldDetails.photos.flat();
      }
      console.log('Photo count:', goldDetails.photos?.length || 0);
    }
    
    if (amount == null || isNaN(Number(amount))) {
      return res.status(400).json({ message: 'amount is required and must be a number' });
    }

    

    const created = await LoanRequest.create({
      customerId: req.user.id,
      amount: Number(amount),
      purpose,
      collateralType,
      goldDetails,
      interest,
      tenure,
      status: 'pending',
    });
    
    // Debug: Log what was saved
    console.log('Saved loan:', created._id);
    console.log('Photos in DB:', created.goldDetails?.photos?.length || 0);

    // Notify all staff members about new loan application
    try {
      const staffUsers = await User.find({ role: 'staff' });
      for (const staff of staffUsers) {
        await createNotification(
          (staff._id as any).toString(),
          'New Loan Application 📋',
          `A new loan application for ₹${Number(amount).toLocaleString()} has been submitted and is awaiting your review.`,
          'info',
          (created._id as any).toString(),
          'loan'
        );
      }
    } catch (notifError) {
      console.error('Failed to notify staff:', notifError);
      // Don't fail the loan creation if notification fails
    }

    return res.status(201).json(created);
  } catch (err: any) {
    return res.status(500).json({ message: 'Failed to submit loan', error: err?.message });
  }
}

// Customer gets own loan requests
export async function getMyLoans(req: Request, res: Response) {
  try {
    if (!req.user || req.user.role !== 'customer') {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const items = await LoanRequest.find({ customerId: req.user.id }).sort({ createdAt: -1 });
    return res.json(items);
  } catch (err: any) {
    return res.status(500).json({ message: 'Failed to fetch loans', error: err?.message });
  }
}

// Staff: list loans (optional filter by status)
export async function listLoans(req: Request, res: Response) {
  try {
    if (!req.user || req.user.role !== 'staff') {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const { status } = req.query as { status?: string };
    const filter: any = {};
    if (status) filter.status = status;

    const items = await LoanRequest.find(filter).sort({ createdAt: -1 });
    
    // Populate customer details for each loan
    const loansWithCustomerData = await Promise.all(
      items.map(async (loan) => {
        const customer = await User.findById(loan.customerId).select('name email phone kycStatus createdAt');
        return {
          ...loan.toObject(),
          customerDetails: customer ? {
            name: customer.name,
            email: customer.email,
            phone: customer.phone,
            kycStatus: customer.kycStatus,
            createdAt: customer.createdAt
          } : null
        };
      })
    );
    
    return res.json(loansWithCustomerData);
  } catch (err: any) {
    return res.status(500).json({ message: 'Failed to list loans', error: err?.message });
  }
}

// Staff: approve
export async function approveLoan(req: Request, res: Response) {
  try {
    if (!req.user || req.user.role !== 'staff') {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const { id } = req.params;
    const { appointmentDate, appointmentTime, appointmentLocation, appointmentInstructions } = req.body;

    // Validate appointment details
    if (!appointmentDate || !appointmentTime || !appointmentLocation) {
      return res.status(400).json({ 
        message: 'Appointment details required: date, time, and location' 
      });
    }

    const updated = await LoanRequest.findByIdAndUpdate(
      id,
      { 
        status: 'approved', 
        rejectionReason: undefined,
        appointmentDetails: {
          date: appointmentDate,
          time: appointmentTime,
          location: appointmentLocation,
          instructions: appointmentInstructions || ''
        }
      },
      { new: true }
    );

    if (!updated) return res.status(404).json({ message: 'Loan not found' });

    // Send detailed notification to customer with appointment details
    const appointmentMessage = `Your loan application for ₹${updated.amount} has been approved! 

📅 Appointment Details:
• Date: ${appointmentDate}
• Time: ${appointmentTime}
• Location: ${appointmentLocation}
${appointmentInstructions ? `• Instructions: ${appointmentInstructions}` : ''}

Please bring your gold items to the specified location at the scheduled time.`;

    await createNotification(
      updated.customerId,
      'Loan Approved! 🎉',
      appointmentMessage,
      'success',
      id,
      'loan'
    );

    return res.json(updated);
  } catch (err: any) {
    return res.status(500).json({ message: 'Failed to approve loan', error: err?.message });
  }
}

// Staff: reject
export async function rejectLoan(req: Request, res: Response) {
  try {
    if (!req.user || req.user.role !== 'staff') {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const { id } = req.params;
    const { reason } = req.body || {};

    const updated = await LoanRequest.findByIdAndUpdate(
      id,
      { status: 'rejected', rejectionReason: reason || 'Not specified' },
      { new: true }
    );

    if (!updated) return res.status(404).json({ message: 'Loan not found' });

    // Send notification to customer
    await createNotification(
      updated.customerId,
      'Loan Rejected',
      `Your loan application for ₹${updated.amount} has been rejected. Reason: ${reason || 'Not specified'}`,
      'error',
      id,
      'loan'
    );

    return res.json(updated);
  } catch (err: any) {
    return res.status(500).json({ message: 'Failed to reject loan', error: err?.message });
  }
}

// Staff: complete loan verification (final approval after customer visit)
export async function completeLoan(req: Request, res: Response) {
  try {
    if (!req.user || req.user.role !== 'staff') {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const { id } = req.params;

    const loan = await LoanRequest.findById(id);
    if (!loan) return res.status(404).json({ message: 'Loan not found' });

    if (loan.status !== 'approved') {
      return res.status(400).json({ 
        message: 'Only approved loans can be completed',
        currentStatus: loan.status 
      });
    }

    const updated = await LoanRequest.findByIdAndUpdate(
      id,
      { 
        status: 'completed',
        remainingBalance: loan.amount // Initialize remaining balance when loan is completed
      },
      { new: true }
    );

    // Send notification to customer
    await createNotification(
      updated!.customerId,
      'Gold Verification Completed! ✅',
      `Your gold has been verified and your loan for ₹${updated!.amount.toLocaleString()} has been finalized. The amount will be disbursed shortly.`,
      'success',
      id,
      'loan'
    );

    return res.json(updated);
  } catch (err: any) {
    return res.status(500).json({ message: 'Failed to complete loan', error: err?.message });
  }
}

// Customer: make payment
export async function makePayment(req: Request, res: Response) {
  try {
    if (!req.user || req.user.role !== 'customer') {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const { loanId, amount, emiMonth, paymentMethod } = req.body;

    if (!loanId || !amount || !emiMonth || !paymentMethod) {
      return res.status(400).json({ 
        message: 'Missing required fields: loanId, amount, emiMonth, paymentMethod' 
      });
    }

    const loan = await LoanRequest.findById(loanId);
    if (!loan) {
      return res.status(404).json({ message: 'Loan not found' });
    }

    // Verify the loan belongs to the customer
    if (loan.customerId !== req.user.id) {
      return res.status(403).json({ message: 'Unauthorized access to this loan' });
    }

    // Verify loan is completed (active)
    if (loan.status !== 'completed') {
      return res.status(400).json({ 
        message: 'Can only make payments on active loans',
        currentStatus: loan.status 
      });
    }

    // Generate transaction ID
    const transactionId = `TXN${Date.now()}${Math.floor(Math.random() * 1000)}`;

    // Calculate new remaining balance
    const currentBalance = loan.remainingBalance ?? loan.amount;
    const newBalance = Math.max(0, currentBalance - amount);

    // Add payment record
    const payment = {
      amount: Number(amount),
      date: new Date(),
      transactionId,
      paymentMethod,
      emiMonth: Number(emiMonth),
    };

    // Update loan with payment and new balance
    const updated = await LoanRequest.findByIdAndUpdate(
      loanId,
      { 
        $push: { payments: payment },
        remainingBalance: newBalance
      },
      { new: true }
    );

    // Send notification to customer
    await createNotification(
      req.user.id,
      'Payment Successful! 💰',
      `Your payment of ₹${Number(amount).toLocaleString()} has been processed successfully. Remaining balance: ₹${newBalance.toLocaleString()}`,
      'success',
      loanId,
      'loan'
    );

    return res.json({
      success: true,
      transactionId,
      remainingBalance: newBalance,
      payment,
      loan: updated
    });
  } catch (err: any) {
    console.error('Payment error:', err);
    return res.status(500).json({ message: 'Failed to process payment', error: err?.message });
  }
}
