import type { Request, Response } from 'express';
import { User } from '../models/User';
import { LoanRequest } from '../models/LoanRequest';
import { KycRequest } from '../models/KycRequest';

// Get dashboard statistics
export async function getDashboardStats(req: Request, res: Response) {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden: Admin access required' });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Total users count
    const totalUsers = await User.countDocuments();

    // Active loans (approved status) - total amount
    const activeLoans = await LoanRequest.aggregate([
      { $match: { status: 'approved' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    const activeLoanAmount = activeLoans.length > 0 ? activeLoans[0].total : 0;

    // Pending admin approvals (KYC + Loans + Staff Registrations)
    const pendingKyc = await KycRequest.countDocuments({ status: 'pending' });
    const pendingLoans = await LoanRequest.countDocuments({ status: 'pending' });
    const pendingStaffRegistrations = await User.countDocuments({ 
      role: 'staff', 
      staffApprovalStatus: 'pending' 
    });
    const pendingApprovals = pendingKyc + pendingLoans + pendingStaffRegistrations;

    // Login verifications today (pending staff login verifications)
    const loginVerificationsToday = await User.countDocuments({
      role: 'staff',
      loginVerificationStatus: 'pending'
    });

    // Month-over-month growth calculations
    const lastMonth = new Date();
    lastMonth.setMonth(lastMonth.getMonth() - 1);
    
    const usersLastMonth = await User.countDocuments({
      createdAt: { $lt: lastMonth }
    });
    const userGrowth = usersLastMonth > 0 
      ? Math.round(((totalUsers - usersLastMonth) / usersLastMonth) * 100) 
      : 0;

    res.json({
      totalUsers,
      totalUsersChange: `+${userGrowth}% MoM`,
      activeLoanAmount,
      activeLoanChange: '+8% MoM', // Can be calculated similarly
      loginVerificationsToday,
      loginVerificationsChange: '+12% vs avg',
      pendingApprovals,
      pendingApprovalsChange: '-5% WoW',
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({ message: 'Failed to fetch dashboard statistics' });
  }
}

// Get monthly data for charts
export async function getMonthlyData(req: Request, res: Response) {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden: Admin access required' });
    }

    // Get last 6 months of loan data
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyLoans = await LoanRequest.aggregate([
      {
        $match: {
          createdAt: { $gte: sixMonthsAgo }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          loans: { $sum: 1 },
          revenue: { $sum: '$amount' }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1 }
      }
    ]);

    // Format the data
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const formattedData = monthlyLoans.map(item => ({
      month: monthNames[item._id.month - 1],
      loans: item.loans,
      revenue: item.revenue
    }));

    res.json(formattedData);
  } catch (error) {
    console.error('Error fetching monthly data:', error);
    res.status(500).json({ message: 'Failed to fetch monthly data' });
  }
}

// Get loan status distribution
export async function getLoanStatusDistribution(req: Request, res: Response) {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden: Admin access required' });
    }

    const totalLoans = await LoanRequest.countDocuments();
    
    if (totalLoans === 0) {
      return res.json([
        { name: 'Active', value: 0, color: '#0088FE' },
        { name: 'Pending', value: 0, color: '#00C49F' },
        { name: 'Approved', value: 0, color: '#FFBB28' },
        { name: 'Rejected', value: 0, color: '#FF8042' },
      ]);
    }

    const statusCounts = await LoanRequest.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const statusMap: any = {};
    statusCounts.forEach(item => {
      statusMap[item._id] = item.count;
    });

    const distribution = [
      { 
        name: 'Active', 
        value: Math.round(((statusMap['approved'] || 0) / totalLoans) * 100),
        color: '#0088FE' 
      },
      { 
        name: 'Pending', 
        value: Math.round(((statusMap['pending'] || 0) / totalLoans) * 100),
        color: '#00C49F' 
      },
      { 
        name: 'Completed', 
        value: Math.round(((statusMap['completed'] || 0) / totalLoans) * 100),
        color: '#FFBB28' 
      },
      { 
        name: 'Rejected', 
        value: Math.round(((statusMap['rejected'] || 0) / totalLoans) * 100),
        color: '#FF8042' 
      },
    ];

    res.json(distribution);
  } catch (error) {
    console.error('Error fetching loan status distribution:', error);
    res.status(500).json({ message: 'Failed to fetch loan status distribution' });
  }
}

// Get recent activities
export async function getRecentActivities(req: Request, res: Response) {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden: Admin access required' });
    }

    // Get recent loans
    const recentLoans = await LoanRequest.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    // Get recent KYC
    const recentKyc = await KycRequest.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    // Get customer details for loans
    const customerIds = [...new Set(recentLoans.map(l => l.customerId))];
    const customers = await User.find({ _id: { $in: customerIds } }).lean();
    const customerMap = new Map(customers.map(c => [c._id.toString(), c]));

    // Combine and format activities
    const activities: any[] = [];

    recentLoans.forEach(loan => {
      const customer = customerMap.get(loan.customerId);
      const timeAgo = getTimeAgo(loan.createdAt);
      
      if (loan.status === 'pending') {
        activities.push({
          action: 'New loan application',
          user: customer?.name || 'Unknown',
          amount: `₹${loan.amount.toLocaleString()}`,
          time: timeAgo,
          timestamp: loan.createdAt
        });
      } else if (loan.status === 'approved') {
        activities.push({
          action: 'Loan approved',
          user: customer?.name || 'Unknown',
          amount: `₹${loan.amount.toLocaleString()}`,
          time: timeAgo,
          timestamp: loan.updatedAt
        });
      }
    });

    recentKyc.forEach(kyc => {
      const timeAgo = getTimeAgo(kyc.createdAt);
      
      if (kyc.status === 'approved') {
        activities.push({
          action: 'KYC verification completed',
          user: kyc.fullName,
          amount: '',
          time: timeAgo,
          timestamp: kyc.updatedAt
        });
      } else if (kyc.status === 'pending') {
        activities.push({
          action: 'KYC verification pending',
          user: kyc.fullName,
          amount: '',
          time: timeAgo,
          timestamp: kyc.createdAt
        });
      }
    });

    // Sort by timestamp and limit to 10
    activities.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    const limitedActivities = activities.slice(0, 10).map(({ timestamp, ...rest }) => rest);

    res.json(limitedActivities);
  } catch (error) {
    console.error('Error fetching recent activities:', error);
    res.status(500).json({ message: 'Failed to fetch recent activities' });
  }
}

// Get all users (for user management page)
export async function getAllUsers(req: Request, res: Response) {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden: Admin access required' });
    }

    const users = await User.find()
      .select('-password')
      .sort({ createdAt: -1 })
      .lean();

    const formattedUsers = users.map(user => ({
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      status: user.kycStatus === 'verified' ? 'active' : 'inactive',
      kycStatus: user.kycStatus,
      createdAt: user.createdAt,
    }));

    res.json(formattedUsers);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ message: 'Failed to fetch users' });
  }
}

// Get all loans (for loan management page)
export async function getAllLoans(req: Request, res: Response) {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden: Admin access required' });
    }

    const loans = await LoanRequest.find()
      .sort({ createdAt: -1 })
      .lean();

    // Get customer details
    const customerIds = [...new Set(loans.map(l => l.customerId))];
    const customers = await User.find({ _id: { $in: customerIds } }).lean();
    const customerMap = new Map(customers.map(c => [c._id.toString(), c]));

    const formattedLoans = loans.map(loan => ({
      id: loan._id,
      customerId: loan.customerId,
      customer: customerMap.get(loan.customerId)?.name || 'Unknown',
      amount: loan.amount,
      purpose: loan.purpose,
      collateralType: loan.collateralType,
      status: loan.status,
      createdAt: loan.createdAt,
      updatedAt: loan.updatedAt,
    }));

    res.json(formattedLoans);
  } catch (error) {
    console.error('Error fetching loans:', error);
    res.status(500).json({ message: 'Failed to fetch loans' });
  }
}

// Get analytics/reports data
export async function getAnalyticsData(req: Request, res: Response) {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden: Admin access required' });
    }

    const totalUsers = await User.countDocuments();
    
    const activeLoans = await LoanRequest.aggregate([
      { $match: { status: 'approved' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    const activeLoanAmount = activeLoans.length > 0 ? activeLoans[0].total : 0;

    const totalRevenue = await LoanRequest.aggregate([
      { $match: { status: { $in: ['approved', 'completed'] } } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    const revenue = totalRevenue.length > 0 ? totalRevenue[0].total : 0;

    const totalLoans = await LoanRequest.countDocuments();
    const rejectedLoans = await LoanRequest.countDocuments({ status: 'rejected' });
    const defaultRate = totalLoans > 0 ? Math.round((rejectedLoans / totalLoans) * 100) : 0;

    const pendingKyc = await KycRequest.countDocuments({ status: 'pending' });

    // For disputes, we'll use rejected loans as proxy
    const disputes = await LoanRequest.countDocuments({ status: 'rejected' });

    res.json({
      totalUsers,
      activeLoanAmount,
      revenue,
      defaultRate,
      pendingKyc,
      disputes,
    });
  } catch (error) {
    console.error('Error fetching analytics data:', error);
    res.status(500).json({ message: 'Failed to fetch analytics data' });
  }
}

// Get pending login verifications (staff members awaiting approval)
export async function getLoginVerifications(req: Request, res: Response) {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden: Admin access required' });
    }

    // Get staff members with pending login verification
    const pendingVerifications = await User.find({
      role: 'staff',
      loginVerificationStatus: 'pending'
    }).select('_id name email phone loginVerificationMethod lastLoginAttempt createdAt loginVerificationStatus').sort({ lastLoginAttempt: -1 });

    const formattedVerifications = pendingVerifications.map(user => ({
      id: user._id,
      user: user.name,
      email: user.email,
      phone: user.phone,
      method: user.loginVerificationMethod || 'Password',
      time: user.lastLoginAttempt ? getTimeAgo(user.lastLoginAttempt) : getTimeAgo(user.createdAt),
      status: user.loginVerificationStatus,
      timestamp: user.lastLoginAttempt || user.createdAt
    }));

    res.json(formattedVerifications);
  } catch (error) {
    console.error('Error fetching login verifications:', error);
    res.status(500).json({ message: 'Failed to fetch login verifications' });
  }
}

// Update login verification status
export async function updateLoginVerification(req: Request, res: Response) {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden: Admin access required' });
    }

    const { userId } = req.params;
    const { status } = req.body;

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status. Must be "approved" or "rejected"' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.role !== 'staff') {
      return res.status(400).json({ message: 'Can only verify staff login attempts' });
    }

    user.loginVerificationStatus = status as 'approved' | 'rejected';
    await user.save();

    res.json({
      message: `Login verification ${status}`,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        status: user.loginVerificationStatus
      }
    });
  } catch (error) {
    console.error('Error updating login verification:', error);
    res.status(500).json({ message: 'Failed to update login verification' });
  }
}

// Get pending staff registrations
export async function getStaffRegistrations(req: Request, res: Response) {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden: Admin access required' });
    }

    // Get staff members with pending approval
    const pendingStaff = await User.find({
      role: 'staff',
      staffApprovalStatus: { $in: ['pending', 'rejected'] }
    }).select('_id name email phone staffApprovalStatus createdAt').sort({ createdAt: -1 });

    const formattedStaff = pendingStaff.map(user => ({
      id: user._id,
      user: user.name,
      email: user.email,
      phone: user.phone,
      status: user.staffApprovalStatus || 'pending',
      time: getTimeAgo(user.createdAt),
      timestamp: user.createdAt
    }));

    res.json(formattedStaff);
  } catch (error) {
    console.error('Error fetching staff registrations:', error);
    res.status(500).json({ message: 'Failed to fetch staff registrations' });
  }
}

// Update staff registration approval status
export async function updateStaffApproval(req: Request, res: Response) {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden: Admin access required' });
    }

    const { userId } = req.params;
    const { status } = req.body;

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status. Must be "approved" or "rejected"' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.role !== 'staff') {
      return res.status(400).json({ message: 'Can only approve/reject staff registrations' });
    }

    user.staffApprovalStatus = status as 'approved' | 'rejected';
    await user.save();

    res.json({
      message: `Staff registration ${status}`,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        status: user.staffApprovalStatus
      }
    });
  } catch (error) {
    console.error('Error updating staff approval:', error);
    res.status(500).json({ message: 'Failed to update staff approval' });
  }
}

// Helper function to calculate time ago
function getTimeAgo(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - new Date(date).getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  return `${diffDays}d ago`;
}
