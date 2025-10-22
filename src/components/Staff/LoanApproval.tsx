import { useState, useEffect } from 'react';
import { apiGet, apiPost } from '../../utils/api';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircleIcon,
  XCircleIcon,
  CalendarIcon,
  MapPinIcon,
  ClockIcon,
  EyeIcon,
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
  };
  status: 'pending' | 'approved' | 'rejected';
  rejectionReason?: string;
  appointmentDetails?: {
    date: string;
    time: string;
    location: string;
    instructions?: string;
  };
  createdAt: string;
}

export default function LoanApproval() {
  const navigate = useNavigate();
  const [loans, setLoans] = useState<LoanRequest[]>([]);
  const [selectedLoan, setSelectedLoan] = useState<LoanRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [customerName, setCustomerName] = useState<string>('');
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const [currentPhoto, setCurrentPhoto] = useState<string>('');
  const [currentPhotoTitle, setCurrentPhotoTitle] = useState<string>('');
  
  // Appointment form state
  const [appointmentDate, setAppointmentDate] = useState('');
  const [appointmentTime, setAppointmentTime] = useState('');
  const [appointmentLocation, setAppointmentLocation] = useState('');
  const [appointmentInstructions, setAppointmentInstructions] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');

  useEffect(() => {
    fetchLoans();
  }, []);

  const fetchLoans = async () => {
    try {
      setLoading(true);
      const data = await apiGet<LoanRequest[]>('/loans');
      console.log('📋 Fetched loans for approval:', data);
      console.log('📸 Loans with gold photos:', data.filter(l => l.goldDetails?.photos && l.goldDetails.photos.length > 0).length);
      data.forEach((loan, index) => {
        if (loan.goldDetails) {
          console.log(`Loan ${index + 1}:`, {
            id: loan._id.slice(-6),
            description: loan.goldDetails.description,
            photoCount: loan.goldDetails.photos?.length || 0,
            hasPhotos: !!(loan.goldDetails.photos && loan.goldDetails.photos.length > 0),
          });
        }
      });
      setLoans(data);
    } catch (error) {
      console.error('Failed to fetch loans:', error);
      setBanner({ type: 'error', text: 'Failed to load loan applications' });
    } finally {
      setLoading(false);
    }
  };

  // Fetch customer name when loan is selected
  useEffect(() => {
    const fetchCustomerName = async () => {
      if (selectedLoan) {
        try {
          const token = localStorage.getItem('token');
          console.log('Fetching customer name for ID:', selectedLoan.customerId);
          const response = await fetch(`http://localhost:5000/api/auth/profile`, {
            headers: {
              'Authorization': `Bearer ${token}`,
              'x-user-id': selectedLoan.customerId,
            },
          });
          if (response.ok) {
            const customerData = await response.json();
            console.log('Customer data received:', customerData);
            setCustomerName(customerData.name || customerData.email || 'Unknown Customer');
          } else {
            console.error('Failed to fetch customer profile:', response.status);
            setCustomerName('Unknown Customer');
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

  const handleApprove = async () => {
    if (!selectedLoan) return;

    if (!appointmentDate || !appointmentTime || !appointmentLocation) {
      setBanner({ type: 'error', text: 'Please fill in all appointment details (date, time, location)' });
      return;
    }

    setProcessing(true);
    try {
      await apiPost(`/loans/${selectedLoan._id}/approve`, {
        appointmentDate,
        appointmentTime,
        appointmentLocation,
        appointmentInstructions,
      });

      setBanner({ 
        type: 'success', 
        text: `Loan approved! Appointment scheduled for ${appointmentDate} at ${appointmentTime}` 
      });
      
      setSelectedLoan(null);
      setAppointmentDate('');
      setAppointmentTime('');
      setAppointmentLocation('');
      setAppointmentInstructions('');
      
      await fetchLoans(); // Refresh list
    } catch (error: any) {
      setBanner({ type: 'error', text: error.message || 'Failed to approve loan' });
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async () => {
    if (!selectedLoan) return;

    if (!rejectionReason.trim()) {
      setBanner({ type: 'error', text: 'Please provide a reason for rejection' });
      return;
    }

    setProcessing(true);
    try {
      await apiPost(`/loans/${selectedLoan._id}/reject`, {
        reason: rejectionReason,
      });

      setBanner({ type: 'success', text: 'Loan rejected successfully' });
      setSelectedLoan(null);
      setRejectionReason('');
      
      await fetchLoans(); // Refresh list
    } catch (error: any) {
      setBanner({ type: 'error', text: error.message || 'Failed to reject loan' });
    } finally {
      setProcessing(false);
    }
  };

  const pendingLoans = loans.filter(loan => loan.status === 'pending');

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Loan Approval</h1>
        <div className="text-sm text-gray-500">
          {pendingLoans.length} applications pending approval
        </div>
      </div>

      {banner && (
        <div className={`p-4 rounded-lg ${
          banner.type === 'success' 
            ? 'bg-green-50 text-green-800 border border-green-200' 
            : 'bg-red-50 text-red-800 border border-red-200'
        }`}>
          {banner.text}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-600"></div>
        </div>
      ) : !selectedLoan ? (
        /* Loan List */
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Pending Loan Applications</h2>
          </div>
          <div className="divide-y divide-gray-200">
            {pendingLoans.length === 0 ? (
              <div className="p-12 text-center text-gray-500">
                No pending loan applications
              </div>
            ) : (
              pendingLoans.map((loan) => (
                <div key={loan._id} className="p-6 hover:bg-gray-50 transition-colors">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center space-x-4 mb-3">
                        <h3 className="text-lg font-semibold text-gray-900">
                          Loan Application #{loan._id.slice(-6)}
                        </h3>
                        <span className="inline-flex px-3 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">
                          Pending
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
                        <div>
                          <p className="text-sm text-gray-600">Loan Amount</p>
                          <p className="font-semibold text-gray-900">₹{loan.amount.toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Purpose</p>
                          <p className="font-semibold text-gray-900">{loan.purpose || 'Not specified'}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Applied On</p>
                          <p className="font-semibold text-gray-900">
                            {new Date(loan.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex space-x-2">
                      <button
                        onClick={() => setSelectedLoan(loan)}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        Review & Approve
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      ) : (
        /* Loan Detail View */
        <div className="space-y-6">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => {
                setSelectedLoan(null);
                setAppointmentDate('');
                setAppointmentTime('');
                setAppointmentLocation('');
                setAppointmentInstructions('');
                setRejectionReason('');
              }}
              className="text-blue-600 hover:text-blue-800 font-medium"
            >
              ← Back to List
            </button>
            <h2 className="text-2xl font-bold text-gray-900">
              Review Loan Application
            </h2>
          </div>

          {/* Loan Details */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Loan Details</h3>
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
                <p className="text-sm text-gray-600">Application ID</p>
                <p className="font-semibold text-gray-900">#{selectedLoan._id.slice(-8)}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Loan Amount</p>
                <p className="text-xl font-bold text-green-600">₹{selectedLoan.amount.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Purpose</p>
                <p className="font-semibold text-gray-900">{selectedLoan.purpose || 'Not specified'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Applied On</p>
                <p className="font-semibold text-gray-900">
                  {new Date(selectedLoan.createdAt).toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Status</p>
                <span className="inline-flex px-3 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">
                  {selectedLoan.status.charAt(0).toUpperCase() + selectedLoan.status.slice(1)}
                </span>
              </div>
            </div>
          </div>

          {/* Gold Details */}
          {selectedLoan.goldDetails && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <span className="text-yellow-600 mr-2">✨</span>
                Gold Item Details
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                {selectedLoan.goldDetails.description && (
                  <div className="md:col-span-3">
                    <p className="text-sm text-gray-600">Gold Item Name</p>
                    <p className="text-xl font-bold text-yellow-600">{selectedLoan.goldDetails.description}</p>
                  </div>
                )}
                {selectedLoan.goldDetails.weightGrams && (
                  <div>
                    <p className="text-sm text-gray-600">Weight</p>
                    <p className="text-lg font-bold text-gray-900">{selectedLoan.goldDetails.weightGrams}g</p>
                  </div>
                )}
                {selectedLoan.goldDetails.karat && (
                  <div>
                    <p className="text-sm text-gray-600">Purity</p>
                    <p className="text-lg font-bold text-gray-900">{selectedLoan.goldDetails.karat}K</p>
                  </div>
                )}
              </div>

              {/* Gold Photos */}
              {selectedLoan.goldDetails.photos && selectedLoan.goldDetails.photos.length > 0 ? (
                <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
                  <p className="text-sm font-semibold text-gray-900 mb-3">📸 Gold Item Photos ({selectedLoan.goldDetails.photos.length})</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedLoan.goldDetails.photos.map((photo, index) => (
                      <button
                        key={index}
                        onClick={() => {
                          console.log('Opening photo:', photo.substring(0, 50));
                          viewPhoto(photo, `${selectedLoan.goldDetails?.description || 'Gold Item'} - Photo ${index + 1}`);
                        }}
                        className="px-4 py-2 bg-white border-2 border-yellow-400 rounded-lg hover:bg-yellow-100 transition-colors text-sm font-semibold text-yellow-800 flex items-center gap-2 shadow-sm hover:shadow-md"
                      >
                        <EyeIcon className="w-5 h-5" />
                        View Photo {index + 1}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="bg-red-50 rounded-lg p-4 border border-red-200">
                  <p className="text-red-800 font-semibold">⚠️ No Gold Photos Submitted</p>
                  <p className="text-sm text-red-600 mt-1">
                    Customer did not upload any photos with this loan application. 
                    Please request photos before approving.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Appointment Scheduling */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <CalendarIcon className="w-5 h-5 mr-2 text-blue-600" />
              Schedule Gold Submission Appointment
            </h3>
            <p className="text-sm text-gray-600 mb-6">
              Set a date, time, and location for the customer to bring their gold items for verification.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <CalendarIcon className="w-4 h-4 inline mr-1" />
                  Date *
                </label>
                <input
                  type="date"
                  value={appointmentDate}
                  onChange={(e) => setAppointmentDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <ClockIcon className="w-4 h-4 inline mr-1" />
                  Time *
                </label>
                <select
                  value={appointmentTime}
                  onChange={(e) => setAppointmentTime(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                  required
                >
                  <option value="">Select Time</option>
                  <option value="09:00 AM">09:00 AM</option>
                  <option value="10:00 AM">10:00 AM</option>
                  <option value="11:00 AM">11:00 AM</option>
                  <option value="12:00 PM">12:00 PM</option>
                  <option value="01:00 PM">01:00 PM</option>
                  <option value="02:00 PM">02:00 PM</option>
                  <option value="03:00 PM">03:00 PM</option>
                  <option value="04:00 PM">04:00 PM</option>
                  <option value="05:00 PM">05:00 PM</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <MapPinIcon className="w-4 h-4 inline mr-1" />
                  Location *
                </label>
                <select
                  value={appointmentLocation}
                  onChange={(e) => setAppointmentLocation(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                  required
                >
                  <option value="">Select Branch</option>
                  <option value="GoldFinance Branch - MG Road, Bangalore">MG Road, Bangalore</option>
                  <option value="GoldFinance Branch - Koramangala, Bangalore">Koramangala, Bangalore</option>
                  <option value="GoldFinance Branch - Whitefield, Bangalore">Whitefield, Bangalore</option>
                  <option value="GoldFinance Branch - Indiranagar, Bangalore">Indiranagar, Bangalore</option>
                  <option value="GoldFinance Branch - JP Nagar, Bangalore">JP Nagar, Bangalore</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Additional Instructions (Optional)
              </label>
              <textarea
                value={appointmentInstructions}
                onChange={(e) => setAppointmentInstructions(e.target.value)}
                placeholder="E.g., Please bring original ID proof, gold items should be clean..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                rows={3}
              />
            </div>
          </div>

          {/* Rejection Reason */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <XCircleIcon className="w-5 h-5 mr-2 text-red-600" />
              Rejection Reason (if rejecting)
            </h3>
            <textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Enter reason for rejection..."
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
              rows={3}
            />
          </div>

          {/* Action Buttons */}
          <div className="flex justify-center space-x-4">
            <button
              onClick={handleApprove}
              disabled={processing}
              className="px-8 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
            >
              <CheckCircleIcon className="w-5 h-5 mr-2" />
              {processing ? 'Processing...' : 'Approve Loan & Schedule'}
            </button>
            <button
              onClick={handleReject}
              disabled={processing}
              className="px-8 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
            >
              <XCircleIcon className="w-5 h-5 mr-2" />
              {processing ? 'Processing...' : 'Reject Loan'}
            </button>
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
    </div>
  );
}
