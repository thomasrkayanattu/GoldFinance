import { useEffect, useState } from 'react';
import { apiGet, apiPost } from '../../utils/api';
import {
  CheckCircleIcon,
  XCircleIcon,
  MagnifyingGlassIcon,
} from '@heroicons/react/24/outline';

type KycItem = {
  _id: string;
  customerId: string;
  fullName: string;
  panNumber?: string;
  aadhaarNumber?: string;
  address?: string;
  status: 'pending' | 'approved' | 'rejected';
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
};

export default function KYCVerificationPage() {
  const [search, setSearch] = useState('');
  const [requests, setRequests] = useState<KycItem[]>([]);
  const [selected, setSelected] = useState<KycItem | null>(null);
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [rejectionReason, setRejectionReason] = useState('');

  // Fetch KYC requests from API
  useEffect(() => {
    fetchKYCRequests();
  }, []);

  const fetchKYCRequests = async () => {
    try {
      setLoading(true);
      const data = await apiGet<KycItem[]>('/kyc');
      setRequests(data);
    } catch (error) {
      console.error('Failed to fetch KYC requests:', error);
      setBanner({ type: 'error', text: 'Failed to load KYC requests' });
    } finally {
      setLoading(false);
    }
  };

  const filtered = requests.filter(r =>
    [r.fullName, r._id, r.panNumber, r.aadhaarNumber].join(' ').toLowerCase().includes(search.toLowerCase())
  );

  const handleApprove = async (req: KycItem) => {
    setIsProcessing(true);
    try {
      await apiPost(`/kyc/${req._id}/approve`, {});
      setBanner({ type: 'success', text: `KYC for ${req.fullName} approved successfully!` });
      setSelected(null);
      await fetchKYCRequests(); // Refresh list
    } catch (error: any) {
      setBanner({ type: 'error', text: error.message || 'Failed to approve KYC' });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReject = async (req: KycItem) => {
    if (!rejectionReason.trim()) {
      setBanner({ type: 'error', text: 'Please provide a rejection reason' });
      return;
    }
    
    setIsProcessing(true);
    try {
      await apiPost(`/kyc/${req._id}/reject`, { reason: rejectionReason });
      setBanner({ type: 'error', text: `KYC for ${req.fullName} rejected.` });
      setSelected(null);
      setRejectionReason('');
      await fetchKYCRequests(); // Refresh list
    } catch (error: any) {
      setBanner({ type: 'error', text: error.message || 'Failed to reject KYC' });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">KYC Verification</h1>
        <p className="text-gray-600">Review customer documents and approve or reject KYC applications.</p>
      </div>

      {banner && (
        <div className={`p-3 rounded-lg ${banner.type === 'success' ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-800 border border-red-200'}`}>
          {banner.text}
        </div>
      )}

      {/* Search */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
        <div className="relative max-w-xl">
          <MagnifyingGlassIcon className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, PAN, Aadhaar..."
            className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* List */}
      <div className="space-y-4">
        {loading ? (
          <div className="text-center py-12 text-gray-500">Loading KYC requests...</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            {requests.length === 0 ? 'No KYC requests yet' : 'No matching requests found'}
          </div>
        ) : (
          filtered.map((r) => (
            <div key={r._id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{r.fullName}</h3>
                  <p className="text-sm text-gray-600">
                    PAN: {r.panNumber || 'N/A'} • Submitted: {new Date(r.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full ${
                    r.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 
                    r.status === 'approved' ? 'bg-green-100 text-green-800' : 
                    'bg-red-100 text-red-800'
                  }`}>
                    {r.status.charAt(0).toUpperCase() + r.status.slice(1)}
                  </span>
                  <button 
                    onClick={() => setSelected(r)} 
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Review
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Detail Modal */}
      {selected && (
        <div className="fixed inset-0 bg-black/40 z-40" onClick={() => !isProcessing && setSelected(null)}>
          <div className="absolute right-0 top-0 h-full w-full sm:w-[540px] bg-white shadow-xl p-6 overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between mb-6">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Review KYC: {selected.fullName}</h2>
                <p className="text-sm text-gray-600">ID: {selected._id.slice(-8)}</p>
              </div>
              <button 
                className="text-gray-500 hover:text-gray-700 text-2xl" 
                onClick={() => !isProcessing && setSelected(null)}
              >
                ×
              </button>
            </div>

            <div className="space-y-6">
              {/* Personal Details */}
              <section>
                <h3 className="font-semibold text-gray-900 mb-3">Personal Details</h3>
                <div className="grid grid-cols-1 gap-3 text-sm">
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-gray-600">Full Name:</span>
                    <span className="font-medium">{selected.fullName}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-gray-600">PAN Number:</span>
                    <span className="font-medium">{selected.panNumber || 'Not provided'}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-gray-600">Aadhaar Number:</span>
                    <span className="font-medium">{selected.aadhaarNumber || 'Not provided'}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-gray-600">Address:</span>
                    <span className="font-medium text-right">{selected.address || 'Not provided'}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-gray-600">Status:</span>
                    <span className={`font-medium ${
                      selected.status === 'pending' ? 'text-yellow-600' :
                      selected.status === 'approved' ? 'text-green-600' :
                      'text-red-600'
                    }`}>
                      {selected.status.charAt(0).toUpperCase() + selected.status.slice(1)}
                    </span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-gray-600">Submitted:</span>
                    <span className="font-medium">{new Date(selected.createdAt).toLocaleString()}</span>
                  </div>
                </div>
              </section>

              {selected.rejectionReason && (
                <section className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <h3 className="font-semibold text-red-800 mb-2">Previous Rejection Reason:</h3>
                  <p className="text-sm text-red-700">{selected.rejectionReason}</p>
                </section>
              )}

              {/* Actions */}
              {selected.status === 'pending' && (
                <section className="bg-gray-50 p-4 rounded-lg border">
                  <h3 className="font-semibold text-gray-900 mb-3">Decision</h3>
                  
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Rejection Reason (required for rejection)
                    </label>
                    <textarea
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                      placeholder="Enter reason for rejection..."
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                      rows={3}
                    />
                  </div>

                  <div className="flex gap-3">
                    <button
                      disabled={isProcessing}
                      onClick={() => handleApprove(selected)}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      <CheckCircleIcon className="w-5 h-5" />
                      {isProcessing ? 'Processing...' : 'Approve'}
                    </button>
                    <button
                      disabled={isProcessing}
                      onClick={() => handleReject(selected)}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      <XCircleIcon className="w-5 h-5" />
                      {isProcessing ? 'Processing...' : 'Reject'}
                    </button>
                  </div>
                </section>
              )}

              {selected.status !== 'pending' && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
                  <p className="text-sm text-blue-800">
                    This KYC request has already been {selected.status}.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
