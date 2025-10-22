import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiGet } from '../../utils/api';
import KYCForm from '../../components/Customer/KYCForm';
import { 
  CheckCircleIcon, 
  ClockIcon, 
  XCircleIcon,
  DocumentCheckIcon,
  ArrowRightIcon
} from '@heroicons/react/24/outline';

interface KYCRequest {
  _id: string;
  customerId: string;
  fullName: string;
  panNumber?: string;
  aadhaarNumber?: string;
  address?: string;
  status: 'pending' | 'approved' | 'rejected';
  rejectionReason?: string;
  createdAt: string;
}

export default function KYCPage() {
  const [kycRequest, setKycRequest] = useState<KYCRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    fetchKYCStatus();
  }, []);

  const fetchKYCStatus = async () => {
    try {
      setLoading(true);
      const data = await apiGet<KYCRequest[]>('/kyc/me');
      if (data && data.length > 0) {
        // Get the most recent KYC request
        setKycRequest(data[0]);
      }
    } catch (error) {
      console.error('Failed to fetch KYC status:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleKYCComplete = () => {
    setShowForm(false);
    fetchKYCStatus();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-600"></div>
      </div>
    );
  }

  // Show form if no KYC exists, rejected, or user wants to resubmit
  if (!kycRequest || kycRequest.status === 'rejected' || showForm) {
    return (
      <div>
        {kycRequest?.status === 'rejected' && !showForm && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-6">
            <div className="flex items-start gap-3">
              <XCircleIcon className="h-6 w-6 text-red-600 flex-shrink-0 mt-1" />
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-red-900 mb-2">KYC Rejected</h3>
                <p className="text-red-700 mb-2">
                  Your previous KYC submission was rejected. Please review the reason and resubmit with correct information.
                </p>
                <div className="bg-red-100 border border-red-300 rounded p-3 mb-4">
                  <p className="text-sm font-medium text-red-900">Rejection Reason:</p>
                  <p className="text-sm text-red-800">{kycRequest.rejectionReason || 'Not specified'}</p>
                </div>
                <button
                  onClick={() => setShowForm(true)}
                  className="bg-yellow-600 text-white px-6 py-2 rounded-lg hover:bg-yellow-700 transition-colors font-medium"
                >
                  Resubmit KYC
                </button>
              </div>
            </div>
          </div>
        )}
        <KYCForm onComplete={handleKYCComplete} />
      </div>
    );
  }

  // KYC Status Display
  return (
    <div className="max-w-3xl mx-auto">
      {/* Pending Status */}
      {kycRequest.status === 'pending' && (
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-8">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-yellow-100 rounded-full mb-4">
              <ClockIcon className="h-10 w-10 text-yellow-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              KYC Verification Pending
            </h2>
            <p className="text-gray-600 mb-6">
              Your KYC documents are under review by our staff. This usually takes 1-2 business days.
            </p>

            {/* KYC Details */}
            <div className="bg-gray-50 rounded-lg p-6 mb-6 text-left">
              <h3 className="font-semibold text-gray-900 mb-4">Submitted Information</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Full Name:</span>
                  <span className="font-medium text-gray-900">{kycRequest.fullName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">PAN Number:</span>
                  <span className="font-medium text-gray-900">{kycRequest.panNumber || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Aadhaar Number:</span>
                  <span className="font-medium text-gray-900">{kycRequest.aadhaarNumber || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Submitted On:</span>
                  <span className="font-medium text-gray-900">
                    {new Date(kycRequest.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-blue-800">
                <strong>What happens next?</strong><br />
                Our staff will review your documents and verify the information. You'll receive a notification once the verification is complete.
              </p>
            </div>

            <div className="text-sm text-gray-500">
              You cannot apply for loans until your KYC is approved.
            </div>
          </div>
        </div>
      )}

      {/* Approved Status */}
      {kycRequest.status === 'approved' && (
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-8">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-4">
              <CheckCircleIcon className="h-10 w-10 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              KYC Approved! 🎉
            </h2>
            <p className="text-gray-600 mb-6">
              Your KYC verification has been successfully completed. You can now apply for gold loans.
            </p>

            {/* KYC Details */}
            <div className="bg-green-50 rounded-lg p-6 mb-6 text-left">
              <div className="flex items-center gap-2 mb-4">
                <DocumentCheckIcon className="h-5 w-5 text-green-600" />
                <h3 className="font-semibold text-gray-900">Verified Information</h3>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Full Name:</span>
                  <span className="font-medium text-gray-900">{kycRequest.fullName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">PAN Number:</span>
                  <span className="font-medium text-gray-900">{kycRequest.panNumber || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Aadhaar Number:</span>
                  <span className="font-medium text-gray-900">{kycRequest.aadhaarNumber || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Approved On:</span>
                  <span className="font-medium text-gray-900">
                    {new Date(kycRequest.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex justify-between pt-3 border-t">
                  <span className="text-gray-600">Status:</span>
                  <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-semibold">
                    <CheckCircleIcon className="h-4 w-4" />
                    Verified
                  </span>
                </div>
              </div>
            </div>

            {/* Call to Action */}
            <div className="bg-gradient-to-r from-yellow-50 to-yellow-100 border border-yellow-200 rounded-lg p-6 mb-6">
              <h3 className="font-semibold text-gray-900 mb-2">Ready to Apply for a Loan?</h3>
              <p className="text-sm text-gray-700 mb-4">
                Your KYC is approved! You can now apply for gold loans and access all our services.
              </p>
              <Link
                to="/customer/apply-loan"
                className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-yellow-500 to-yellow-600 text-white rounded-lg hover:from-yellow-600 hover:to-yellow-700 transition-all duration-300 transform hover:scale-[1.02] font-semibold"
              >
                Apply for Gold Loan
                <ArrowRightIcon className="h-5 w-5" />
              </Link>
            </div>

            <div className="text-sm text-gray-500">
              Your KYC verification is complete. No further action needed.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
