import { useState } from 'react';
import { useLocation, useNavigate, Navigate, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { apiPost } from '../../utils/api';
import LoanApplication from '../../components/Customer/LoanApplication';
import { ExclamationTriangleIcon, ClockIcon } from '@heroicons/react/24/outline';

export default function ApplyLoanPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const location = useLocation() as { state?: { goldData?: any } };
  const goldData = location.state?.goldData;
  const [submitting, setSubmitting] = useState(false);

  if (!goldData) {
    return <Navigate to="/customer/gold" replace />;
  }

  // Check KYC status
  if (user?.kycStatus !== 'verified') {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-md p-8">
          {user?.kycStatus === 'pending' ? (
            <>
              <div className="flex items-center justify-center w-16 h-16 bg-yellow-100 rounded-full mx-auto mb-4">
                <ClockIcon className="h-8 w-8 text-yellow-600" />
              </div>
              <h2 className="text-2xl font-bold text-center text-gray-900 mb-2">
                KYC Verification Pending
              </h2>
              <p className="text-center text-gray-600 mb-6">
                Your KYC verification is currently under review by our staff. You'll be able to apply for loans once your KYC is approved.
              </p>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                <p className="text-sm text-blue-800">
                  <strong>What happens next?</strong><br />
                  Our staff will review your KYC documents and notify you once the verification is complete. This usually takes 1-2 business days.
                </p>
              </div>
            </>
          ) : user?.kycStatus === 'rejected' ? (
            <>
              <div className="flex items-center justify-center w-16 h-16 bg-red-100 rounded-full mx-auto mb-4">
                <ExclamationTriangleIcon className="h-8 w-8 text-red-600" />
              </div>
              <h2 className="text-2xl font-bold text-center text-gray-900 mb-2">
                KYC Verification Rejected
              </h2>
              <p className="text-center text-gray-600 mb-6">
                Your KYC verification was rejected. Please resubmit your KYC documents with correct information to apply for loans.
              </p>
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                <p className="text-sm text-red-800">
                  Check your notifications for the rejection reason and resubmit your KYC with the correct information.
                </p>
              </div>
              <div className="flex justify-center">
                <Link
                  to="/customer/kyc"
                  className="bg-yellow-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-yellow-700 transition-colors"
                >
                  Resubmit KYC
                </Link>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mx-auto mb-4">
                <ExclamationTriangleIcon className="h-8 w-8 text-gray-600" />
              </div>
              <h2 className="text-2xl font-bold text-center text-gray-900 mb-2">
                KYC Verification Required
              </h2>
              <p className="text-center text-gray-600 mb-6">
                You need to complete your KYC verification before you can apply for loans.
              </p>
              <div className="flex justify-center">
                <Link
                  to="/customer/kyc"
                  className="bg-yellow-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-yellow-700 transition-colors"
                >
                  Complete KYC
                </Link>
              </div>
            </>
          )}
          
          <div className="mt-6 text-center">
            <button
              onClick={() => navigate('/customer/dashboard')}
              className="text-gray-600 hover:text-gray-900 font-medium"
            >
              ← Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleLoanSubmit = async (loanData: any) => {
    if (submitting) return;
    
    setSubmitting(true);
    console.log('Submitting loan to backend:', loanData);

    try {
      // Calculate total gold weight and prepare gold details
      const totalWeight = loanData.goldItems.reduce((sum: number, item: any) => sum + item.weight, 0);
      const avgPurity = loanData.goldItems.reduce((sum: number, item: any) => sum + item.purity, 0) / loanData.goldItems.length;
      
      const goldDetails = {
        weightGrams: totalWeight,
        karat: Math.round(avgPurity),
        description: loanData.goldItems.map((item: any) => `${item.name} (${item.weight}g)`).join(', '),
        photos : loanData.goldItems.map((item: any) => item.photos),
        
      };

      await apiPost('/loans/submit', {
        amount: loanData.loanAmount,
        purpose: loanData.purpose,
        collateralType: 'gold',
        goldDetails,
        tenure : loanData.tenure,
        interest : loanData.interestRate
        
      });

      console.log('Loan submitted successfully!');
      alert('Loan application submitted successfully!');
      navigate('/customer/my-loans');
    } catch (error: any) {
      console.error('Failed to submit loan:', error);
      alert('Failed to submit loan: ' + (error.message || 'Unknown error'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <LoanApplication
      goldData={goldData}
      onSubmit={handleLoanSubmit}
    />
  );
}
