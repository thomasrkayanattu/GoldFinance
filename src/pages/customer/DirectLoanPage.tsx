import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { apiPost } from '../../utils/api';
import { ExclamationTriangleIcon, ClockIcon, BanknotesIcon } from '@heroicons/react/24/outline';

export default function DirectLoanPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    amount: '',
    purpose: '',
    goldWeight: '',
    goldPurity: '',
    goldDescription: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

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
                Your KYC verification is currently under review. You'll be able to apply for loans once approved.
              </p>
            </>
          ) : (
            <>
              <div className="flex items-center justify-center w-16 h-16 bg-red-100 rounded-full mx-auto mb-4">
                <ExclamationTriangleIcon className="h-8 w-8 text-red-600" />
              </div>
              <h2 className="text-2xl font-bold text-center text-gray-900 mb-2">
                KYC Verification Required
              </h2>
              <p className="text-center text-gray-600 mb-6">
                Please complete your KYC verification before applying for loans.
              </p>
            </>
          )}
          <div className="text-center">
            <button
              onClick={() => navigate('/customer/kyc')}
              className="px-6 py-3 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors"
            >
              Go to KYC Page
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    console.log('Submitting loan application...');
    console.log('Form data:', formData);

    try {
      const goldDetails = formData.goldWeight || formData.goldPurity || formData.goldDescription ? {
        weightGrams: formData.goldWeight ? Number(formData.goldWeight) : undefined,
        karat: formData.goldPurity ? Number(formData.goldPurity) : undefined,
        description: formData.goldDescription || undefined,
      } : undefined;

      const payload = {
        amount: Number(formData.amount),
        purpose: formData.purpose,
        collateralType: 'gold',
        goldDetails,
      };

      console.log('Sending payload:', payload);

      const response = await apiPost('/loans/submit', payload);
      
      console.log('Loan submitted successfully:', response);

      // Success - navigate to My Loans
      alert('Loan application submitted successfully!');
      navigate('/customer/my-loans');
    } catch (err: any) {
      console.error('Loan submission error:', err);
      const errorMessage = err.message || 'Failed to submit loan application';
      setError(errorMessage);
      alert('Error: ' + errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-8">
        <div className="flex items-center gap-3 mb-6">
          <BanknotesIcon className="h-8 w-8 text-yellow-600" />
          <h1 className="text-3xl font-bold text-gray-900">Apply for Gold Loan</h1>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Loan Details */}
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Loan Details</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Loan Amount (₹) *
                </label>
                <input
                  type="number"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                  placeholder="Enter amount"
                  required
                  min="1000"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Purpose *
                </label>
                <input
                  type="text"
                  value={formData.purpose}
                  onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                  placeholder="e.g., Business, Education, Medical"
                  required
                />
              </div>
            </div>
          </div>

          {/* Gold Details (Optional) */}
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Gold Details <span className="text-sm text-gray-500">(Optional)</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Weight (grams)
                </label>
                <input
                  type="number"
                  value={formData.goldWeight}
                  onChange={(e) => setFormData({ ...formData, goldWeight: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                  placeholder="e.g., 25"
                  min="0"
                  step="0.1"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Purity (Karat)
                </label>
                <select
                  value={formData.goldPurity}
                  onChange={(e) => setFormData({ ...formData, goldPurity: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                >
                  <option value="">Select purity</option>
                  <option value="24">24K</option>
                  <option value="22">22K</option>
                  <option value="18">18K</option>
                  <option value="14">14K</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  value={formData.goldDescription}
                  onChange={(e) => setFormData({ ...formData, goldDescription: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                  placeholder="e.g., Gold necklace, Gold bangles"
                  rows={3}
                />
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-center pt-4">
            <button
              type="submit"
              disabled={loading}
              className="px-8 py-3 bg-gradient-to-r from-yellow-500 to-yellow-600 text-white font-semibold rounded-lg hover:from-yellow-600 hover:to-yellow-700 transition-all duration-300 transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {loading ? 'Submitting...' : 'Submit Loan Application'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
