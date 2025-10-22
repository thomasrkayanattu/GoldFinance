import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  StarIcon,
  CheckCircleIcon,
  XCircleIcon,
  UserIcon,
} from '@heroicons/react/24/outline';

interface LoanRequest {
  _id: string;
  customerId: string;
  amount: number;
  purpose?: string;
  goldDetails?: {
    weightGrams?: number;
    karat?: number;
    description?: string;
    photos?: string[];
    interest:string,
    tenure:string
  };
  appointmentDetails?: {
    date: string;
    time: string;
    location: string;
    instructions?: string;
  };
  status: 'pending' | 'approved' | 'rejected' | 'completed';
  createdAt: string;
}

export default function GoldVerification() {
  const navigate = useNavigate();
  const [loans, setLoans] = useState<LoanRequest[]>([]);
  const [selectedLoan, setSelectedLoan] = useState<LoanRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [customerName, setCustomerName] = useState<string>('');
  const [customerNames, setCustomerNames] = useState<Map<string, string>>(new Map());
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const [currentPhoto, setCurrentPhoto] = useState<string>('');
  const [currentPhotoTitle, setCurrentPhotoTitle] = useState<string>('');
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectionReason, setRejectionReason] = useState<string>('');

  useEffect(() => {
    fetchLoans();
  }, []);

  const fetchLoans = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      // Fetch only approved loans for gold verification
      const response = await fetch('http://localhost:5000/api/loans?status=approved', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        console.log('📋 Fetched approved loans for verification:', data);
        setLoans(data);

        // Fetch customer names for all loans
        const namesMap = new Map<string, string>();
        for (const loan of data) {
          try {
            const customerResponse = await fetch(`http://localhost:5000/api/auth/profile`, {
              headers: {
                'Authorization': `Bearer ${token}`,
                'x-user-id': loan.customerId,
              },
            });
            if (customerResponse.ok) {
              const customerData = await customerResponse.json();
              namesMap.set(loan.customerId, customerData.name || customerData.email || 'Unknown Customer');
            }
          } catch (err) {
            console.error('Failed to fetch customer name for:', loan.customerId);
            namesMap.set(loan.customerId, 'Unknown Customer');
          }
        }
        setCustomerNames(namesMap);
      }
    } catch (error) {
      console.error('Failed to fetch loans:', error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch customer name when loan is selected
  useEffect(() => {
    const fetchCustomerName = async () => {
      if (selectedLoan) {
        // Debug: Log selected loan details
        console.log('🔍 Selected loan for verification:', {
          id: selectedLoan._id,
          description: selectedLoan.goldDetails?.description,
          hasGoldDetails: !!selectedLoan.goldDetails,
          hasPhotos: !!(selectedLoan.goldDetails?.photos),
          photoCount: selectedLoan.goldDetails?.photos?.length || 0,
          photosArray: selectedLoan.goldDetails?.photos,
        });
        
        if (selectedLoan.goldDetails?.photos && selectedLoan.goldDetails.photos.length > 0) {
          console.log('📸 Photo details:');
          selectedLoan.goldDetails.photos.forEach((photo, index) => {
            console.log(`  Photo ${index + 1}:`, {
              length: photo?.length || 0,
              preview: photo?.substring(0, 50) || 'Empty',
              isBase64: photo?.startsWith('data:image/') || false,
            });
          });
        } else {
          console.warn('⚠️ No photos found in selected loan!');
        }
        
        try {
          const token = localStorage.getItem('token');
          const response = await fetch(`http://localhost:5000/api/auth/profile`, {
            headers: {
              'Authorization': `Bearer ${token}`,
              'x-user-id': selectedLoan.customerId,
            },
          });
          if (response.ok) {
            const customerData = await response.json();
            setCustomerName(customerData.name || customerData.email || 'Unknown Customer');
          }
        } catch (error) {
          console.error('Failed to fetch customer name:', error);
          setCustomerName('Unknown Customer');
        }
      } else {
        setCustomerName('');
      }
    };
    fetchCustomerName();
  }, [selectedLoan]);

  const viewPhoto = (photoData: string, title: string) => {
    setCurrentPhoto(photoData);
    setCurrentPhotoTitle(title);
    setShowPhotoModal(true);
  };

  const approvedLoans = loans.filter(loan => loan.status === 'approved' && loan.goldDetails);

  const handleCompleteVerification = async (loanId: string) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/loans/${loanId}/complete`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        alert('✅ Gold verification completed successfully!');
        setSelectedLoan(null);
        fetchLoans(); // Refresh the list
      } else {
        const error = await response.json();
        alert(`Failed to complete verification: ${error.message}`);
      }
    } catch (error) {
      console.error('Failed to complete verification:', error);
      alert('Failed to complete verification');
    }
  };

  const handleRejectVerification = async () => {
    if (!rejectionReason.trim()) {
      alert('Please provide a reason for rejection');
      return;
    }

    if (!selectedLoan) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/loans/${selectedLoan._id}/reject`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          rejectionReason: `Gold Verification Failed: ${rejectionReason}`,
        }),
      });

      if (response.ok) {
        alert('❌ Gold verification rejected. Customer has been notified.');
        setShowRejectModal(false);
        setRejectionReason('');
        setSelectedLoan(null);
        fetchLoans(); // Refresh the list
      } else {
        const error = await response.json();
        alert(`Failed to reject verification: ${error.message}`);
      }
    } catch (error) {
      console.error('Failed to reject verification:', error);
      alert('Failed to reject verification');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gold Verification</h1>
          <p className="text-gray-600 mt-1">Verify gold items when customers visit for their appointment</p>
        </div>
        <button
          onClick={() => navigate('/staff')}
          className="px-4 py-2 text-blue-600 hover:text-blue-800 font-medium"
        >
          ← Back to Dashboard
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-600"></div>
        </div>
      ) : !selectedLoan ? (
        /* Gold Items List */
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">
              Approved Loans - Awaiting Gold Verification ({approvedLoans.length})
            </h2>
            <p className="text-sm text-gray-600 mt-1">Customers with scheduled appointments for physical gold verification</p>
          </div>
          <div className="divide-y divide-gray-200">
            {approvedLoans.length === 0 ? (
              <div className="p-12 text-center text-gray-500">
                <StarIcon className="mx-auto h-16 w-16 text-gray-300 mb-4" />
                <p className="text-lg font-medium">No pending gold verifications</p>
                <p className="text-sm mt-2">All approved loans have been verified</p>
              </div>
            ) : (
              approvedLoans.map((loan) => (
                <div key={loan._id} className="p-6 hover:bg-gray-50 transition-colors">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center space-x-4 mb-3">
                        <h3 className="text-lg font-semibold text-gray-900">
                          {customerNames.get(loan.customerId) || 'Loading...'} ({loan.goldDetails?.weightGrams || 0}g)
                        </h3>
                        <span className="inline-flex px-3 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                          Approved - Awaiting Visit
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-3">
                        <span className="font-medium">Gold Item:</span> {loan.goldDetails?.description || 'Gold Items'}
                      </p>
                      
                      {/* Appointment Details */}
                      {loan.appointmentDetails && (
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                          <h4 className="font-semibold text-blue-900 mb-2">📅 Scheduled Appointment</h4>
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
                            <div>
                              <p className="text-blue-600">Date</p>
                              <p className="font-semibold text-blue-900">{loan.appointmentDetails.date}</p>
                            </div>
                            <div>
                              <p className="text-blue-600">Time</p>
                              <p className="font-semibold text-blue-900">{loan.appointmentDetails.time}</p>
                            </div>
                            <div className="md:col-span-1 col-span-2">
                              <p className="text-blue-600">Location</p>
                              <p className="font-semibold text-blue-900">{loan.appointmentDetails.location}</p>
                            </div>
                          </div>
                        </div>
                      )}
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                        <div>
                          <p className="text-sm text-gray-600">Weight</p>
                          <p className="font-semibold text-gray-900">
                            {loan.goldDetails?.weightGrams || 0}g
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Purity</p>
                          <p className="font-semibold text-gray-900">
                            {loan.goldDetails?.karat || 0}K
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Loan Amount</p>
                          <p className="font-semibold text-gray-900">₹{loan.amount.toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Photos</p>
                          <p className="font-semibold text-gray-900">
                            {loan.goldDetails?.photos?.length || 0} uploaded
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex space-x-2">
                      <button
                        onClick={() => setSelectedLoan(loan)}
                        className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors"
                      >
                        Verify Gold
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      ) : (
        /* Gold Verification Detail View */
        <div className="space-y-6">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setSelectedLoan(null)}
              className="text-blue-600 hover:text-blue-800 font-medium"
            >
              ← Back to List
            </button>
            <h2 className="text-2xl font-bold text-gray-900">
              Verify Gold Items
            </h2>
          </div>

          {/* Appointment Information */}
          {selectedLoan.appointmentDetails && (
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl shadow-sm border-2 border-blue-300 p-6">
              <h3 className="text-xl font-bold text-blue-900 mb-4 flex items-center">
                📅 Appointment Details
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div>
                  <p className="text-sm text-blue-700 font-medium">Date</p>
                  <p className="text-lg font-bold text-blue-900">{selectedLoan.appointmentDetails.date}</p>
                </div>
                <div>
                  <p className="text-sm text-blue-700 font-medium">Time</p>
                  <p className="text-lg font-bold text-blue-900">{selectedLoan.appointmentDetails.time}</p>
                </div>
                <div className="md:col-span-2">
                  <p className="text-sm text-blue-700 font-medium">Location</p>
                  <p className="text-lg font-bold text-blue-900">{selectedLoan.appointmentDetails.location}</p>
                </div>
                {selectedLoan.appointmentDetails.instructions && (
                  <div className="md:col-span-4">
                    <p className="text-sm text-blue-700 font-medium">Instructions</p>
                    <p className="text-gray-900">{selectedLoan.appointmentDetails.instructions}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Customer Information */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Customer Information</h3>
              <button
                onClick={() => navigate('/staff/kyc-verification')}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 text-sm font-medium"
              >
                <UserIcon className="w-4 h-4" />
                View Customer KYC
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <p className="text-sm text-gray-600">Customer Name</p>
                <p className="text-lg font-bold text-gray-900">{customerName || 'Loading...'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Loan Amount</p>
                <p className="text-xl font-bold text-green-600">₹{selectedLoan.amount.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Application Date</p>
                <p className="font-semibold text-gray-900">
                  {new Date(selectedLoan.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>

          {/* Gold Item Details */}
          {selectedLoan.goldDetails && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <StarIcon className="w-6 h-6 mr-2 text-yellow-600" />
                Gold Item Details
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                {selectedLoan.goldDetails.description && (
                  <div className="md:col-span-3">
                    <p className="text-sm text-gray-600">Gold Item Name</p>
                    <p className="text-2xl font-bold text-yellow-600">{selectedLoan.goldDetails.description}</p>
                  </div>
                )}
                {selectedLoan.goldDetails.weightGrams && (
                  <div>
                    <p className="text-sm text-gray-600">Weight</p>
                    <p className="text-xl font-bold text-gray-900">{selectedLoan.goldDetails.weightGrams}g</p>
                  </div>
                )}
                {selectedLoan.goldDetails.karat && (
                  <div>
                    <p className="text-sm text-gray-600">Purity</p>
                    <p className="text-xl font-bold text-gray-900">{selectedLoan.goldDetails.karat}K</p>
                  </div>
                )}
                <div>
                  <p className="text-sm text-gray-600">Estimated Value</p>
                  <p className="text-xl font-bold text-green-600">
                    ₹{Math.round((selectedLoan.goldDetails.weightGrams || 0) * (selectedLoan.goldDetails.karat || 22) * 250).toLocaleString()}
                  </p>
                </div>
              </div>

              {/* Gold Photos */}
              {selectedLoan.goldDetails.photos && selectedLoan.goldDetails.photos.length > 0 ? (
                <div className="bg-yellow-50 rounded-lg p-6 border border-yellow-200">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">
                    📸 Gold Item Photos ({selectedLoan.goldDetails.photos.length})
                  </h4>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {selectedLoan.goldDetails.photos.map((photo, index) => (
                      <button
                        key={index}
                        onClick={() => viewPhoto(photo, `${selectedLoan.goldDetails?.description || 'Gold Item'} - Photo ${index + 1}`)}
                        className="group relative"
                      >
                        <div className="aspect-square bg-white rounded-lg border-2 border-yellow-400 overflow-hidden hover:border-yellow-600 transition-all shadow-md hover:shadow-xl">
                          <img
                            src={photo}
                            alt={`Gold item ${index + 1}`}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              console.error('Failed to load photo:', photo.substring(0, 50));
                              e.currentTarget.style.display = 'none';
                              e.currentTarget.parentElement!.innerHTML = '<div class="w-full h-full flex items-center justify-center"><svg class="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg></div>';
                            }}
                          />
                        </div>
                        <p className="text-sm font-medium text-gray-700 mt-2 text-center">
                          Photo {index + 1}
                        </p>
                        <div className="absolute inset-0 bg-yellow-600 bg-opacity-0 group-hover:bg-opacity-10 rounded-lg transition-opacity flex items-center justify-center pointer-events-none">
                          <span className="text-white opacity-0 group-hover:opacity-100 text-sm font-semibold bg-yellow-600 bg-opacity-90 px-3 py-1 rounded">
                            Click to Enlarge
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="bg-red-50 rounded-lg p-6 border border-red-200">
                  <p className="text-red-800 font-medium">⚠️ No photos uploaded for this gold item</p>
                  <p className="text-sm text-red-600 mt-1">Customer did not submit any photos with this loan application.</p>
                </div>
              )}
            </div>
          )}

          {/* Verification Actions */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Final Verification Actions</h3>
            <p className="text-sm text-gray-600 mb-6 text-center">
              After physically verifying the gold items, complete the verification to finalize the loan or reject if verification fails.
            </p>
            <div className="flex justify-center space-x-4">
              <button
                onClick={() => {
                  if (confirm('Have you physically verified the gold items? This will complete the loan process and notify the customer.')) {
                    handleCompleteVerification(selectedLoan._id);
                  }
                }}
                className="px-8 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center font-semibold text-lg shadow-lg"
              >
                <CheckCircleIcon className="w-6 h-6 mr-2" />
                Complete Verification & Finalize Loan
              </button>
              <button
                onClick={() => setShowRejectModal(true)}
                className="px-8 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center font-semibold text-lg shadow-lg"
              >
                <XCircleIcon className="w-6 h-6 mr-2" />
                Reject Verification
              </button>
              <button
                onClick={() => setSelectedLoan(null)}
                className="px-8 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors flex items-center font-semibold"
              >
                <XCircleIcon className="w-5 h-5 mr-2" />
                Back to List
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Photo Viewer Modal */}
      {showPhotoModal && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4" 
          onClick={() => setShowPhotoModal(false)}
        >
          <div 
            className="bg-white rounded-xl shadow-2xl max-w-5xl w-full max-h-[95vh] overflow-hidden flex flex-col" 
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="bg-gray-900 text-white px-6 py-4 flex justify-between items-center">
              <h2 className="text-xl font-bold">{currentPhotoTitle}</h2>
              <button
                onClick={() => setShowPhotoModal(false)}
                className="text-white hover:text-gray-300 text-3xl font-bold leading-none"
              >
                ×
              </button>
            </div>
            
            {/* Photo Display */}
            <div className="flex-1 overflow-auto bg-gray-100 flex items-center justify-center p-6">
              {currentPhoto ? (
                <img 
                  src={currentPhoto} 
                  alt={currentPhotoTitle}
                  className="max-w-full max-h-full object-contain rounded-lg shadow-lg"
                  onError={(e) => {
                    console.error('Failed to load image');
                    e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iI2VlZSIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTQiIGZpbGw9IiM5OTkiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5JbWFnZSBub3QgYXZhaWxhYmxlPC90ZXh0Pjwvc3ZnPg==';
                  }}
                />
              ) : (
                <div className="text-center text-gray-500">
                  <p>No photo available</p>
                </div>
              )}
            </div>
            
            {/* Footer */}
            <div className="bg-gray-50 px-6 py-4 flex justify-between items-center border-t">
              <p className="text-sm text-gray-600">Click outside or press × to close</p>
              <button
                onClick={() => setShowPhotoModal(false)}
                className="px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Rejection Modal */}
      {showRejectModal && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4" 
          onClick={() => setShowRejectModal(false)}
        >
          <div 
            className="bg-white rounded-xl shadow-2xl max-w-2xl w-full" 
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="bg-red-600 text-white px-6 py-4 flex justify-between items-center rounded-t-xl">
              <h2 className="text-xl font-bold flex items-center">
                <XCircleIcon className="w-6 h-6 mr-2" />
                Reject Gold Verification
              </h2>
              <button
                onClick={() => {
                  setShowRejectModal(false);
                  setRejectionReason('');
                }}
                className="text-white hover:text-gray-300 text-3xl font-bold leading-none"
              >
                ×
              </button>
            </div>
            
            {/* Content */}
            <div className="p-6">
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                <p className="text-red-800 font-semibold mb-2">⚠️ Warning: This action will reject the loan application</p>
                <p className="text-sm text-red-700">
                  The customer will be notified that their gold verification failed. Please provide a clear reason for rejection.
                </p>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Reason for Rejection <span className="text-red-600">*</span>
                </label>
                <textarea
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="E.g., Gold purity does not match claimed karat, weight discrepancy, item not as described, fake/counterfeit gold detected..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent resize-none"
                  rows={4}
                  required
                />
                <p className="text-xs text-gray-500 mt-2">
                  This reason will be shared with the customer. Be specific and professional.
                </p>
              </div>

              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <h4 className="font-semibold text-gray-900 mb-2">Common Rejection Reasons:</h4>
                <div className="space-y-2">
                  <button
                    onClick={() => setRejectionReason('Gold purity verification failed - actual karat is lower than claimed')}
                    className="block w-full text-left px-3 py-2 text-sm bg-white border border-gray-300 rounded hover:bg-gray-50 transition-colors"
                  >
                    • Gold purity verification failed
                  </button>
                  <button
                    onClick={() => setRejectionReason('Weight discrepancy detected - actual weight differs from declared weight')}
                    className="block w-full text-left px-3 py-2 text-sm bg-white border border-gray-300 rounded hover:bg-gray-50 transition-colors"
                  >
                    • Weight discrepancy detected
                  </button>
                  <button
                    onClick={() => setRejectionReason('Gold item not as described in application - physical item differs from photos/description')}
                    className="block w-full text-left px-3 py-2 text-sm bg-white border border-gray-300 rounded hover:bg-gray-50 transition-colors"
                  >
                    • Item not as described
                  </button>
                  <button
                    onClick={() => setRejectionReason('Suspected counterfeit or fake gold detected during verification')}
                    className="block w-full text-left px-3 py-2 text-sm bg-white border border-gray-300 rounded hover:bg-gray-50 transition-colors"
                  >
                    • Suspected counterfeit/fake gold
                  </button>
                </div>
              </div>
            </div>
            
            {/* Footer */}
            <div className="bg-gray-50 px-6 py-4 flex justify-end space-x-3 border-t rounded-b-xl">
              <button
                onClick={() => {
                  setShowRejectModal(false);
                  setRejectionReason('');
                }}
                className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleRejectVerification}
                disabled={!rejectionReason.trim()}
                className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
              >
                <XCircleIcon className="w-5 h-5 mr-2" />
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
