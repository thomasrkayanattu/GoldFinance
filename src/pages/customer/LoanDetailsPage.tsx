import { useEffect, useState } from 'react';
import { apiGet } from '../../utils/api';
import LoanDetails from '../../components/Customer/LoanDetails';
import { ClockIcon, ExclamationCircleIcon } from '@heroicons/react/24/outline';

interface LoanRequest {
  _id: string;
  customerId: string;
  amount: number;
  purpose?: string;
  status: 'pending' | 'approved' | 'rejected' | 'completed';
  rejectionReason?: string;
  interest: string;
  remainingBalance:number;
  tenure:number;
  appointmentDetails?: {
    date: string;
    time: string;
    location: string;
    instructions?: string;
  };
  payments: Array<{
    _id:string;
    amount: number;
    date: string;
    transactionId: string;
    paymentMethod: string;
    emiMonth: number;
  }>;
  createdAt: string;
}

export default function LoanDetailsPage() {
  const [loans, setLoans] = useState<LoanRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchLoans();
  }, []);

  const fetchLoans = async () => {
    try {
      setLoading(true);
      const data = await apiGet<LoanRequest[]>('/loans/me');
      setLoans(data);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch loan details');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading loan details...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
          <ExclamationCircleIcon className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-900 mb-2">Error Loading Loan Details</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={fetchLoans}
            className="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // Find the most recent completed loan
  const completedLoan = loans.find(loan => loan.status === 'completed');
  
  // If no completed loan, find the most recent loan
  const latestLoan = loans.length > 0 ? loans[0] : null;

  if (!latestLoan) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <ClockIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">No Loan Applications Found</h2>
          <p className="text-gray-600 mb-6">
            You haven't applied for any loans yet. Apply for a loan to view payment details and EMI schedules.
          </p>
          <a
            href="/customer/apply-loan"
            className="inline-block bg-yellow-600 text-white px-6 py-3 rounded-lg hover:bg-yellow-700 transition-colors font-semibold"
          >
            Apply for Loan
          </a>
        </div>
      </div>
    );
  }

  // Show the completed loan if available, otherwise show the latest loan
  const displayLoan = completedLoan || latestLoan;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Loan Details & Payment</h1>
          <p className="text-gray-600 mt-2">
            View your loan details, EMI schedule, and make payments
          </p>
        </div>
        {loans.length > 1 && (
          <a
            href="/customer/my-loans"
            className="text-yellow-600 hover:text-yellow-700 font-semibold text-sm"
          >
            View All Loans →
          </a>
        )}
      </div>

      <LoanDetails
        loanId={displayLoan._id}
        amount={displayLoan.amount}
        status={displayLoan.status}
        createdAt={displayLoan.createdAt}
        appointmentDetails={displayLoan.appointmentDetails}
        interest={displayLoan.interest}
        tenure={displayLoan.tenure}
        remainingBalance={displayLoan.remainingBalance}
        payments={displayLoan.payments}
       
      />
    </div>
  );
}
