import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiGet } from '../../utils/api';
import LoanTracker from '../../components/Customer/LoanTracker';
import { 
  CheckCircleIcon, 
  XCircleIcon, 
  ClockIcon,
  CalendarIcon,
  MapPinIcon,
  BanknotesIcon,
  DocumentTextIcon,
  CreditCardIcon,
  ArrowRightIcon
} from '@heroicons/react/24/outline';

interface LoanRequest {
  _id: string;
  customerId: string;
  amount: number;
  remainingBalance?: number;
  purpose?: string;
  status: 'pending' | 'approved' | 'rejected' | 'completed';
  rejectionReason?: string;
  interest?: number;
  tenure?: number;
  appointmentDetails?: {
    date: string;
    time: string;
    location: string;
    instructions?: string;
  };
  payments?: Array<{
    amount: number;
    date: string;
    transactionId: string;
    paymentMethod: string;
    emiMonth: number;
  }>;
  createdAt: string;
}

export default function MyLoansPage() {
  const navigate = useNavigate();
  const [loans, setLoans] = useState<LoanRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyLoans();
  }, []);

  const fetchMyLoans = async () => {
    try {
      setLoading(true);
      const data = await apiGet<LoanRequest[]>('/loans/me');
      setLoans(data);
    } catch (error) {
      console.error('Failed to fetch loans:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">My Loan Applications</h1>
        <p className="text-gray-600 mt-2">Track the status of your loan applications</p>
      </div>

      {loans.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <BanknotesIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No Loan Applications</h3>
          <p className="text-gray-600">You haven't applied for any loans yet.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {loans.map((loan) => (
            <div key={loan._id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              {/* Header */}
              <div className="bg-gradient-to-r from-yellow-50 to-yellow-100 px-6 py-4 border-b border-yellow-200">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      Loan Application #{loan._id.slice(-8)}
                    </h3>
                    <p className="text-sm text-gray-600">
                      Applied on {new Date(loan.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold ${
                    loan.status === 'completed'
                      ? 'bg-blue-100 text-blue-800'
                      : loan.status === 'approved' 
                      ? 'bg-green-100 text-green-800' 
                      : loan.status === 'rejected'
                      ? 'bg-red-100 text-red-800'
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {loan.status === 'completed' && <CheckCircleIcon className="h-5 w-5" />}
                    {loan.status === 'approved' && <CheckCircleIcon className="h-5 w-5" />}
                    {loan.status === 'rejected' && <XCircleIcon className="h-5 w-5" />}
                    {loan.status === 'pending' && <ClockIcon className="h-5 w-5" />}
                    {loan.status.charAt(0).toUpperCase() + loan.status.slice(1)}
                  </span>
                </div>
              </div>

              {/* Loan Details */}
              <div className="p-6 space-y-6">
                {/* Loan Tracker */}
                <LoanTracker 
                  status={loan.status}
                  createdAt={loan.createdAt}
                  appointmentDetails={loan.appointmentDetails}
                  rejectionReason={loan.rejectionReason}
                />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Loan Amount</p>
                    <p className="text-2xl font-bold text-gray-900">₹{loan.amount.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Purpose</p>
                    <p className="font-semibold text-gray-900">{loan.purpose || 'Not specified'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Application Status</p>
                    <p className="font-semibold text-gray-900">
                      {loan.status === 'pending' && 'Under Review'}
                      {loan.status === 'approved' && 'Approved'}
                      {loan.status === 'rejected' && 'Rejected'}
                      {loan.status === 'completed' && 'Active'}
                    </p>
                  </div>
                </div>

                {/* Approved - Show Appointment Details */}
                {loan.status === 'approved' && loan.appointmentDetails && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-6">
                    <div className="flex items-start gap-3 mb-4">
                      <CheckCircleIcon className="h-6 w-6 text-green-600 flex-shrink-0 mt-1" />
                      <div>
                        <h4 className="text-lg font-semibold text-green-900 mb-1">
                          Loan Approved! 🎉
                        </h4>
                        <p className="text-green-700 text-sm">
                          Your loan has been approved. Please visit our branch to submit your gold items.
                        </p>
                      </div>
                    </div>

                    <div className="bg-white rounded-lg p-4 space-y-3">
                      <h5 className="font-semibold text-gray-900 mb-3">📅 Appointment Details</h5>
                      
                      <div className="flex items-center gap-3">
                        <CalendarIcon className="h-5 w-5 text-gray-500" />
                        <div>
                          <p className="text-sm text-gray-600">Date</p>
                          <p className="font-semibold text-gray-900">
                            {new Date(loan.appointmentDetails.date).toLocaleDateString('en-US', {
                              weekday: 'long',
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric'
                            })}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <ClockIcon className="h-5 w-5 text-gray-500" />
                        <div>
                          <p className="text-sm text-gray-600">Time</p>
                          <p className="font-semibold text-gray-900">{loan.appointmentDetails.time}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <MapPinIcon className="h-5 w-5 text-gray-500" />
                        <div>
                          <p className="text-sm text-gray-600">Location</p>
                          <p className="font-semibold text-gray-900">{loan.appointmentDetails.location}</p>
                        </div>
                      </div>

                      {loan.appointmentDetails.instructions && (
                        <div className="flex items-start gap-3 pt-3 border-t">
                          <DocumentTextIcon className="h-5 w-5 text-gray-500 flex-shrink-0 mt-1" />
                          <div>
                            <p className="text-sm text-gray-600">Instructions</p>
                            <p className="text-sm text-gray-900 mt-1">{loan.appointmentDetails.instructions}</p>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="mt-4 bg-yellow-50 border border-yellow-200 rounded p-3">
                      <p className="text-sm text-yellow-800">
                        <strong>Important:</strong> Please bring your original ID proof and the gold items at the scheduled time.
                      </p>
                    </div>
                  </div>
                )}

                {/* Pending Status */}
                {loan.status === 'pending' && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <ClockIcon className="h-6 w-6 text-blue-600 flex-shrink-0" />
                      <div>
                        <h4 className="font-semibold text-blue-900 mb-1">Under Review</h4>
                        <p className="text-sm text-blue-700">
                          Your loan application is being reviewed by our staff. You'll receive a notification once it's processed.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Rejected Status */}
                {loan.status === 'rejected' && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <XCircleIcon className="h-6 w-6 text-red-600 flex-shrink-0" />
                      <div>
                        <h4 className="font-semibold text-red-900 mb-1">Application Rejected</h4>
                        <p className="text-sm text-red-700 mb-2">
                          Unfortunately, your loan application was not approved.
                        </p>
                        {loan.rejectionReason && (
                          <div className="bg-red-100 border border-red-300 rounded p-3 mt-2">
                            <p className="text-sm font-medium text-red-900">Reason:</p>
                            <p className="text-sm text-red-800">{loan.rejectionReason}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Completed Status - Active Loan */}
                {loan.status === 'completed' && (
                  <div className="space-y-4">
                    {/* Loan Balance Card */}
                    <div className="bg-gradient-to-r from-blue-50 to-blue-100 border border-blue-200 rounded-lg p-6">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h4 className="font-semibold text-blue-900 mb-1">Active Loan</h4>
                          <p className="text-sm text-blue-700">Your loan is active and ready for payments</p>
                        </div>
                        <CheckCircleIcon className="h-8 w-8 text-blue-600" />
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 mb-4">
                        <div className="bg-white rounded-lg p-4">
                          <p className="text-sm text-gray-600 mb-1">Original Amount</p>
                          <p className="text-2xl font-bold text-gray-900">₹{loan.amount.toLocaleString()}</p>
                        </div>
                        <div className="bg-white rounded-lg p-4">
                          <p className="text-sm text-gray-600 mb-1">Remaining Balance</p>
                          <p className="text-2xl font-bold text-blue-600">
                            ₹{(loan.remainingBalance ?? loan.amount).toLocaleString()}
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={() => navigate('/customer/payment', { 
                          state: { 
                            loanId: loan._id, 
                            amount: Math.ceil((loan.remainingBalance ?? loan.amount) / (loan.tenure ?? 12)),
                            emiMonth: (loan.payments?.length ?? 0) + 1
                          } 
                        })}
                        className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold py-3 rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all flex items-center justify-center gap-2"
                      >
                        <CreditCardIcon className="h-5 w-5" />
                        Make Payment
                        <ArrowRightIcon className="h-4 w-4" />
                      </button>
                    </div>

                    {/* Payment History */}
                    {loan.payments && loan.payments.length > 0 && (
                      <div className="bg-white border border-gray-200 rounded-lg p-6">
                        <h5 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                          <DocumentTextIcon className="h-5 w-5" />
                          Payment History
                        </h5>
                        <div className="space-y-3">
                          {loan.payments.map((payment, index) => (
                            <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                              <div className="flex items-center gap-3">
                                <div className="bg-green-100 p-2 rounded-lg">
                                  <CheckCircleIcon className="h-5 w-5 text-green-600" />
                                </div>
                                <div>
                                  <p className="font-semibold text-gray-900">EMI Month {payment.emiMonth}</p>
                                  <p className="text-sm text-gray-600">
                                    {new Date(payment.date).toLocaleDateString('en-IN')}
                                  </p>
                                  <p className="text-xs text-gray-500">TXN: {payment.transactionId}</p>
                                </div>
                              </div>
                              <div className="text-right">
                                <p className="font-bold text-gray-900">₹{payment.amount.toLocaleString()}</p>
                                <p className="text-xs text-gray-600">{payment.paymentMethod.toUpperCase()}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
