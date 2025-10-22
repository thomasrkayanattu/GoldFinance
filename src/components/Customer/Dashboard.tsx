import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import KYCForm from './KYCForm';
import GoldUpload from './GoldUpload';
import LoanApplication from './LoanApplication';
import LoanStatus from './LoanStatus';
import {
  CurrencyDollarIcon,
  StarIcon,
  ChartBarIcon,
  WalletIcon,
} from '@heroicons/react/24/outline';

const API_URL = 'http://localhost:5000/api';

export default function CustomerDashboard() {
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState('dashboard');
  const [goldData, setGoldData] = useState(null);
  const [loanData, setLoanData] = useState(null);
  const [loans, setLoans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [dashboardStats, setDashboardStats] = useState({
    totalGoldValue: 0,
    activeLoans: 0,
    outstandingAmount: 0,
    digitalGoldWallet: 0,
  });

  // Fetch customer's loan data
  useEffect(() => {
    const fetchLoans = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          setLoading(false);
          return;
        }

        const response = await fetch(`${API_URL}/loans/me`, {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        if (response.ok) {
          const data = await response.json();
          console.log('✅ Fetched customer loans:', data);
          console.log('✅ Total customer loans:', data.length);
          console.log('✅ Pending:', data.filter((l: any) => l.status === 'pending').length);
          console.log('✅ Approved:', data.filter((l: any) => l.status === 'approved').length);
          console.log('✅ Rejected:', data.filter((l: any) => l.status === 'rejected').length);
          console.log('✅ Completed:', data.filter((l: any) => l.status === 'completed').length);
          setLoans(data);
          
          // Calculate stats from loan data
          const approved = data.filter((loan: any) => loan.status === 'approved');
          const completed = data.filter((loan: any) => loan.status === 'completed');
          
          setDashboardStats({
            totalGoldValue: completed[0].amount, // Will be calculated from gold items when implemented
            activeLoans: approved.length + completed.length,
            outstandingAmount: completed[0].remainingBalance, // Set to 0 as requested
            digitalGoldWallet: 0, // Starting at 0 as requested
          });
        } else {
          console.error('❌ Failed to fetch customer loans:', response.status, response.statusText);
          const errorText = await response.text();
          console.error('❌ Error response:', errorText);
        }
      } catch (error) {
        console.error('Failed to fetch loans:', error);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchLoans();
    }
  }, [user, refreshKey]);

  // Auto-refresh every 15 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      console.log('Auto-refreshing customer dashboard...');
      setRefreshKey(prev => prev + 1);
    }, 15000); // 15 seconds

    return () => clearInterval(interval);
  }, []);

  // Check user's KYC status to determine the flow
  useEffect(() => {
    if (user?.kycStatus === 'pending') {
      setCurrentStep('kyc');
    }
  }, [user]);

  const handleKYCComplete = () => {
    setCurrentStep('gold-upload');
  };

  const handleGoldUploadComplete = (data: any) => {
    setGoldData(data);
    setCurrentStep('loan-application');
  };

  const handleLoanSubmit = async (data: any) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        alert('Please login to submit loan application');
        return;
      }

      // Debug: Check what we received from gold upload
      console.log('📦 Received data from loan application:', data);
      console.log('📦 Gold items:', data.goldItems);
      if (data.goldItems && data.goldItems.length > 0) {
        data.goldItems.forEach((item: any, index: number) => {
          console.log(`Item ${index + 1}:`, {
            type: item.type,
            description: item.description,
            weight: item.weight,
            karat: item.karat,
            photoCount: item.photos?.length || 0,
            hasPhotos: !!(item.photos && item.photos.length > 0),
            firstPhotoPreview: item.photos?.[0]?.substring(0, 50) || 'No photos'
          });
        });
      }

      // Prepare loan data for API
      const loanPayload = {
        amount: data.loanAmount,
        purpose: data.purpose || 'Gold Loan',
        collateralType: 'gold',
        goldDetails: {
          weightGrams: data.goldItems?.reduce((sum: number, item: any) => sum + (item.weight || 0), 0) || 0,
          karat: data.goldItems?.[0]?.karat || 22,
          description: data.goldItems?.map((item: any) => item.description || item.type).join(', ') || 'Gold Items',
          photos: data.goldItems?.flatMap((item: any) => item.photos || []) || [],
        },
      };

      console.log('📤 Submitting loan application:', {
        amount: loanPayload.amount,
        purpose: loanPayload.purpose,
        goldDetails: {
          ...loanPayload.goldDetails,
          photoCount: loanPayload.goldDetails.photos.length,
          firstPhotoPreview: loanPayload.goldDetails.photos[0]?.substring(0, 50) || 'No photos'
        }
      });

      const response = await fetch(`${API_URL}/loans/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(loanPayload),
      });

      if (response.ok) {
        const result = await response.json();
        console.log('Loan submitted successfully:', result);
        setLoanData({ ...data, _id: result._id });
        setCurrentStep('loan-status');
        // Trigger refresh to update dashboard
        setRefreshKey(prev => prev + 1);
      } else {
        const error = await response.text();
        console.error('Failed to submit loan:', error);
        alert('Failed to submit loan application. Please try again.');
      }
    } catch (error) {
      console.error('Error submitting loan:', error);
      alert('An error occurred while submitting your loan application.');
    }
  };

  // Render different steps based on current step
  if (currentStep === 'kyc') {
    return <KYCForm onComplete={handleKYCComplete} />;
  }

  if (currentStep === 'gold-upload') {
    return <GoldUpload onComplete={handleGoldUploadComplete} />;
  }

  if (currentStep === 'loan-application' && goldData) {
    return <LoanApplication goldData={goldData} onSubmit={handleLoanSubmit} />;
  }

  if (currentStep === 'loan-status' && loanData) {
    return (
      <div>
        <LoanStatus loanData={loanData} />
        <div className="mt-6 text-center">
          <button
            onClick={() => {
              setCurrentStep('dashboard');
              setRefreshKey(prev => prev + 1); // Refresh data when returning
            }}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const stats = [
    {
      name: 'Total Gold Value',
      value: loading ? '...' : `₹${dashboardStats.totalGoldValue.toLocaleString()}`,
      icon: StarIcon,
      color: 'text-yellow-600 bg-yellow-100',
    },
    {
      name: 'Active Loans',
      value: loading ? '...' : dashboardStats.activeLoans.toString(),
      icon: CurrencyDollarIcon,
      color: 'text-blue-600 bg-blue-100',
    },
    {
      name: 'Outstanding Amount',
      value: loading ? '...' : `₹${dashboardStats.outstandingAmount.toLocaleString()}`,
      icon: ChartBarIcon,
      color: 'text-red-600 bg-red-100',
    },
    {
      name: 'Digital Gold Wallet',
      value: loading ? '...' : `₹${dashboardStats.digitalGoldWallet.toLocaleString()}`,
      icon: WalletIcon,
      color: 'text-green-600 bg-green-100',
    },
  ];

  // Convert loans to recent transactions
  const recentTransactions = loans.slice(0, 5).map((loan) => {
    let type = 'Loan Application';
    let statusColor = 'bg-yellow-100 text-yellow-800';
    
    if (loan.status === 'approved') {
      type = 'Loan Approved - Awaiting Visit';
      statusColor = 'bg-green-100 text-green-800';
    } else if (loan.status === 'completed') {
      type = 'Loan Completed';
      statusColor = 'bg-blue-100 text-blue-800';
    } else if (loan.status === 'rejected') {
      type = 'Loan Rejected';
      statusColor = 'bg-red-100 text-red-800';
    }
    
    return {
      id: loan._id,
      type,
      amount: `₹${loan.amount.toLocaleString()}`,
      date: new Date(loan.createdAt).toLocaleDateString('en-IN'),
      status: loan.status.charAt(0).toUpperCase() + loan.status.slice(1),
      statusColor,
      appointmentDetails: loan.appointmentDetails,
    };
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Welcome back, {user?.name}!</h1>
        <div className="text-sm text-gray-500">
          Last login: {new Date().toLocaleDateString()}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, index) => (
          <button
            key={stat.name}
            onClick={() => {
              if (index === 1 || index === 2 || index==0) {
                // Active Loans or Outstanding Amount - scroll to approved loans section
                const approvedSection = document.querySelector('.bg-gradient-to-r.from-green-50');
                if (approvedSection) {
                  approvedSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
                } else {
                  // If no approved loans, scroll to recent transactions
                  document.querySelector('.bg-white.rounded-xl.shadow-sm.border')?.scrollIntoView({ behavior: 'smooth' });
                }
              } /*else if (index === 0) {
                // Total Gold Value - scroll to gold upload
                //setCurrentStep('/customer/loan-details');

              }*/ else if (index === 3) {
                // Digital Gold Wallet - show info
                alert('Digital Gold Wallet feature coming soon! You can buy and sell digital gold here.');
              }
            }}
            className="bg-white rounded-xl shadow-sm p-6 border-2 border-gray-200 hover:border-yellow-400 hover:shadow-lg transition-all duration-300 cursor-pointer text-left"
          >
            <div className="flex items-center">
              <div className={`p-3 rounded-lg ${stat.color}`}>
                <stat.icon className="w-6 h-6" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">{stat.name}</p>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-2">Click to view details →</p>
          </button>
        ))}
      </div>


      {/* Recent Activity */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Recent Loan Applications</h2>
        </div>
        <div className="p-6">
          {loading ? (
            <div className="text-center py-8 text-gray-500">Loading...</div>
          ) : recentTransactions.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p className="mb-2">No loan applications yet</p>
              <p className="text-sm">Apply for your first loan to get started!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {recentTransactions.map((transaction) => (
                <div
                  key={transaction.id}
                  className="p-4 bg-gray-50 rounded-lg"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{transaction.type}</p>
                      <p className="text-sm text-gray-600">{transaction.date}</p>
                      {transaction.appointmentDetails && transaction.status === 'Approved' && (
                        <div className="mt-2 text-xs text-blue-700 bg-blue-50 p-2 rounded border border-blue-200">
                          <p className="font-semibold">📅 Appointment: {transaction.appointmentDetails.date} at {transaction.appointmentDetails.time}</p>
                          <p>📍 {transaction.appointmentDetails.location}</p>
                        </div>
                      )}
                      {transaction.status === 'Completed' && (
                        <div className="mt-2 text-xs text-green-700 bg-green-50 p-2 rounded border border-green-200">
                          <p className="font-semibold">✅ Gold verified and loan finalized</p>
                        </div>
                      )}
                    </div>
                    <div className="text-right ml-4">
                      <p className="font-semibold text-gray-900">{transaction.amount}</p>
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${transaction.statusColor}`}>
                        {transaction.status}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Quick Actions</h2>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <button 
              onClick={() => setCurrentStep('gold-upload')}
              className="p-4 text-left bg-gradient-to-r from-yellow-500 to-yellow-600 text-white rounded-lg hover:from-yellow-600 hover:to-yellow-700 transition-all duration-300"
            >
              <StarIcon className="w-8 h-8 mb-2" />
              <h3 className="font-semibold">Add Gold Item</h3>
              <p className="text-sm opacity-90">Upload your gold jewelry details</p>
            </button>
            <button 
              onClick={() => goldData ? setCurrentStep('loan-application') : setCurrentStep('gold-upload')}
              className="p-4 text-left bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all duration-300"
            >
              <CurrencyDollarIcon className="w-8 h-8 mb-2" />
              <h3 className="font-semibold">Apply for Loan</h3>
              <p className="text-sm opacity-90">Get instant loan on your gold</p>
            </button>
            <button className="p-4 text-left bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 transition-all duration-300">
              <WalletIcon className="w-8 h-8 mb-2" />
              <h3 className="font-semibold">Buy Digital Gold</h3>
              <p className="text-sm opacity-90">Invest in digital gold today</p>
            </button>
          </div>
        </div>
      </div>

      {/* Navigation for testing */}
      {/* <div className="bg-gray-100 rounded-xl p-4">
        <p className="text-sm text-gray-600 mb-2">Quick Navigation (for testing):</p>
        <div className="flex space-x-2">
          <button onClick={() => setCurrentStep('kyc')} className="px-3 py-1 bg-blue-500 text-white text-xs rounded">KYC</button>
          <button onClick={() => setCurrentStep('gold-upload')} className="px-3 py-1 bg-yellow-500 text-white text-xs rounded">Gold Upload</button>
          {goldData && <button onClick={() => setCurrentStep('loan-application')} className="px-3 py-1 bg-green-500 text-white text-xs rounded">Loan App</button>}
          {loanData && <button onClick={() => setCurrentStep('loan-status')} className="px-3 py-1 bg-purple-500 text-white text-xs rounded">Loan Status</button>}
        </div>
      </div> */}
    </div>
  );
}