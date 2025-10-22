import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  DocumentCheckIcon,
  StarIcon,
  CurrencyDollarIcon,
  UserGroupIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  MagnifyingGlassIcon,
  ArrowPathIcon,
  PhotoIcon,
  EyeIcon,
} from '@heroicons/react/24/outline';

const API_URL = 'http://localhost:5000/api';

export default function StaffDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'kyc' | 'loans'>('kyc');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [showApprovedModal, setShowApprovedModal] = useState(false);
  const [showRejectedModal, setShowRejectedModal] = useState(false);
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const [currentPhoto, setCurrentPhoto] = useState<string>('');
  const [currentPhotoTitle, setCurrentPhotoTitle] = useState<string>('');
  
  // Real data from API
  const [kycRequests, setKycRequests] = useState<any[]>([]);
  const [loanRequests, setLoanRequests] = useState<any[]>([]);
  const [customers, setCustomers] = useState<Map<string, any>>(new Map());

  // Function to view photo in modal
  const viewPhoto = (photoData: string, title: string) => {
    setCurrentPhoto(photoData);
    setCurrentPhotoTitle(title);
    setShowPhotoModal(true);
  };
  
  // Stats
  const [stats, setStats] = useState({
    pendingKyc: 0,
    pendingLoans: 0,
    approvedToday: 0,
    rejectedToday: 0,
    totalApproved: 0,
    totalRejected: 0,
  });

  // Refresh function
  const handleRefresh = () => {
    setLoading(true);
    setRefreshKey(prev => prev + 1);
  };

  // Fetch all data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          setLoading(false);
          return;
        }

        const headers = {
          'Authorization': `Bearer ${token}`,
        };

        // Fetch KYC requests
        const kycResponse = await fetch(`${API_URL}/kyc`, { headers });
        let kycData: any[] = [];
        if (kycResponse.ok) {
          kycData = await kycResponse.json();
          console.log('✅ Fetched KYC data:', kycData);
          console.log('✅ Total KYC:', kycData.length);
          console.log('✅ Pending KYC:', kycData.filter(k => k.status === 'pending'));
          console.log('✅ Pending count:', kycData.filter(k => k.status === 'pending').length);
          setKycRequests(kycData);
        } else {
          console.error('❌ Failed to fetch KYC:', kycResponse.status, kycResponse.statusText);
          const errorText = await kycResponse.text();
          console.error('❌ Error response:', errorText);
        }

        // Fetch Loan requests
        const loanResponse = await fetch(`${API_URL}/loans`, { headers });
        let loanData: any[] = [];
        if (loanResponse.ok) {
          loanData = await loanResponse.json();
          console.log('✅ Fetched loan data:', loanData);
          console.log('✅ Total loans:', loanData.length);
          console.log('✅ Pending loans:', loanData.filter(l => l.status === 'pending'));
          console.log('✅ Pending count:', loanData.filter(l => l.status === 'pending').length);
          setLoanRequests(loanData);

          // Fetch customer details for each loan
          const customerMap = new Map();
          for (const loan of loanData) {
            if (!customerMap.has(loan.customerId)) {
              try {
                const customerResponse = await fetch(`${API_URL}/auth/profile`, {
                  headers: {
                    'Authorization': `Bearer ${token}`,
                    'x-user-id': loan.customerId,
                  },
                });
                if (customerResponse.ok) {
                  const customerData = await customerResponse.json();
                  customerMap.set(loan.customerId, customerData);
                }
              } catch (err) {
                console.error('Failed to fetch customer:', loan.customerId);
              }
            }
          }
          setCustomers(customerMap);
        } else {
          console.error('❌ Failed to fetch loans:', loanResponse.status, loanResponse.statusText);
          const errorText = await loanResponse.text();
          console.error('❌ Error response:', errorText);
        }

        // Calculate stats using the freshly fetched data
        const today = new Date().toDateString();
        
        const pendingKyc = kycData.filter(k => k.status === 'pending').length;
        const pendingLoans = loanData.filter(l => l.status === 'pending').length;
        
        const approvedToday = [
          ...kycData.filter(k => k.status === 'approved' && new Date(k.updatedAt).toDateString() === today),
          ...loanData.filter(l => l.status === 'approved' && new Date(l.updatedAt).toDateString() === today)
        ].length;
        
        const rejectedToday = [
          ...kycData.filter(k => k.status === 'rejected' && new Date(k.updatedAt).toDateString() === today),
          ...loanData.filter(l => l.status === 'rejected' && new Date(l.updatedAt).toDateString() === today)
        ].length;

        const totalApproved = loanData.filter(l => l.status === 'approved').length;
        
        const totalRejected = loanData.filter(l => l.status === 'rejected').length;

        setStats({
          pendingKyc,
          pendingLoans,
          approvedToday,
          rejectedToday,
          totalApproved,
          totalRejected,
        });

      } catch (error) {
        console.error('Failed to fetch staff dashboard data:', error);
      } finally {
        setLoading(false);
        setLastUpdated(new Date());
      }
    };

    fetchData();
  }, [refreshKey]); // Re-run when refreshKey changes

  // Auto-refresh every 10 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      console.log('Auto-refreshing dashboard data...');
      setRefreshKey(prev => prev + 1);
    }, 10000); // 10 seconds

    return () => clearInterval(interval);
  }, []);

  // Filter KYC and Loan requests based on search
  const filteredKyc = kycRequests.filter((k: any) =>
    [k.fullName, k._id, k.panNumber, k.aadhaarNumber].join(' ').toLowerCase().includes(search.toLowerCase())
  );
  
  const filteredLoans = loanRequests.filter((l: any) =>
    [l._id, l.amount.toString(), l.purpose].join(' ').toLowerCase().includes(search.toLowerCase())
  );

  // Get pending requests only
  const pendingKyc = filteredKyc.filter((k: any) => k.status === 'pending');
  const pendingLoans = filteredLoans.filter((l: any) => l.status === 'pending');

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Staff Dashboard</h1>
          <div className="flex items-center gap-3">
            <p className="text-gray-600">Manage KYC verifications and loan applications</p>
            {lastUpdated && (
              <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                🔄 Auto-refreshing • Last updated: {lastUpdated.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </span>
            )}
          </div>
        </div>
        <button
          onClick={handleRefresh}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <ArrowPathIcon className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
          {loading ? 'Refreshing...' : 'Refresh Now'}
        </button>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <button
          onClick={() => setActiveTab('kyc')}
          className="bg-white rounded-xl shadow-sm p-6 border-2 border-gray-200 hover:border-yellow-400 hover:shadow-lg transition-all cursor-pointer text-left"
        >
          <div className="flex items-center">
            <div className="p-3 rounded-lg text-yellow-700 bg-yellow-100">
              <DocumentCheckIcon className="w-6 h-6" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Pending KYC</p>
              <p className="text-2xl font-bold text-gray-900">{loading ? '...' : stats.pendingKyc}</p>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">Click to view details →</p>
        </button>
        
        <button
          onClick={() => setActiveTab('loans')}
          className="bg-white rounded-xl shadow-sm p-6 border-2 border-gray-200 hover:border-blue-400 hover:shadow-lg transition-all cursor-pointer text-left"
        >
          <div className="flex items-center">
            <div className="p-3 rounded-lg text-blue-700 bg-blue-100">
              <CurrencyDollarIcon className="w-6 h-6" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Pending Loans</p>
              <p className="text-2xl font-bold text-gray-900">{loading ? '...' : stats.pendingLoans}</p>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">Click to view details →</p>
        </button>
        
        <button
          onClick={() => setShowApprovedModal(true)}
          className="bg-white rounded-xl shadow-sm p-6 border-2 border-gray-200 hover:border-green-400 hover:shadow-lg transition-all cursor-pointer text-left"
        >
          <div className="flex items-center">
            <div className="p-3 rounded-lg text-green-700 bg-green-100">
              <CheckCircleIcon className="w-6 h-6" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Approved Loans</p>
              <p className="text-2xl font-bold text-gray-900">{loading ? '...' : stats.totalApproved}</p>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">Click to view details →</p>
        </button>
        
        <button
          onClick={() => setShowRejectedModal(true)}
          className="bg-white rounded-xl shadow-sm p-6 border-2 border-gray-200 hover:border-red-400 hover:shadow-lg transition-all cursor-pointer text-left"
        >
          <div className="flex items-center">
            <div className="p-3 rounded-lg text-red-700 bg-red-100">
              <ExclamationTriangleIcon className="w-6 h-6" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Rejected Loans</p>
              <p className="text-2xl font-bold text-gray-900">{loading ? '...' : stats.totalRejected}</p>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">Click to view details →</p>
        </button>
      </div>

      {/* Approved Loans Modal */}
      {showApprovedModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={() => setShowApprovedModal(false)}>
          <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">✅ Approved Loans</h2>
              <button
                onClick={() => setShowApprovedModal(false)}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ×
              </button>
            </div>
            <div className="p-6 space-y-4">
              {loanRequests.filter(l => l.status === 'approved').length === 0 ? (
                <p className="text-center text-gray-500 py-8">No approved loans yet</p>
              ) : (
                loanRequests.filter(l => l.status === 'approved').map((loan) => {
                  const customer = customers.get(loan.customerId);
                  return (
                    <div key={loan._id} className="bg-green-50 border-2 border-green-200 rounded-lg p-5">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h3 className="font-bold text-xl text-gray-900">
                            {customer?.name || 'Customer'}
                          </h3>
                          <p className="text-sm text-gray-600">{customer?.email || loan.customerId}</p>
                          <p className="text-sm text-gray-600">{customer?.phone || ''}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-green-700">₹{loan.amount.toLocaleString()}</p>
                          <span className="inline-block px-3 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded-full mt-1">
                            Approved
                          </span>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 mt-4">
                        <div>
                          <p className="text-sm font-medium text-gray-600">Loan ID</p>
                          <p className="text-sm text-gray-900 break-all">{loan._id}</p>
                        </div>
                        {loan.purpose && (
                          <div>
                            <p className="text-sm font-medium text-gray-600">Purpose</p>
                            <p className="text-sm text-gray-900">{loan.purpose}</p>
                          </div>
                        )}
                        {loan.collateralType && (
                          <div>
                            <p className="text-sm font-medium text-gray-600">Collateral</p>
                            <p className="text-sm text-gray-900">{loan.collateralType}</p>
                          </div>
                        )}
                        {loan.goldDetails && (
                          <div>
                            <p className="text-sm font-medium text-gray-600">Gold Details</p>
                            <p className="text-sm text-gray-900">
                              {loan.goldDetails.weightGrams}g, {loan.goldDetails.karat}K
                            </p>
                            {loan.goldDetails.description && (
                              <p className="text-xs text-gray-600 mt-1">{loan.goldDetails.description}</p>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Gold Photos */}
                      {loan.goldDetails?.photos && loan.goldDetails.photos.length > 0 && (
                        <div className="mt-4 bg-yellow-50 rounded-lg p-4 border border-yellow-200">
                          <h4 className="font-semibold text-gray-900 mb-3">📸 Gold Item Photos ({loan.goldDetails.photos.length})</h4>
                          <div className="flex flex-wrap gap-2">
                            {loan.goldDetails.photos.map((photo: string, index: number) => (
                              <button
                                key={index}
                                onClick={() => viewPhoto(photo, `Gold Photo ${index + 1} - Approved Loan`)}
                                className="px-4 py-2 bg-white border-2 border-yellow-400 rounded-lg hover:bg-yellow-100 transition-colors text-sm font-semibold text-yellow-800 flex items-center gap-2 shadow-sm hover:shadow-md"
                              >
                                <EyeIcon className="w-5 h-5" />
                                View Photo {index + 1}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {loan.appointmentDetails && (
                        <div className="mt-4 bg-blue-50 rounded-lg p-4">
                          <h4 className="font-semibold text-gray-900 mb-2">📅 Appointment Details</h4>
                          <div className="grid grid-cols-2 gap-3 text-sm">
                            <div>
                              <p className="font-medium text-gray-600">Date</p>
                              <p className="text-gray-900">{loan.appointmentDetails.date}</p>
                            </div>
                            <div>
                              <p className="font-medium text-gray-600">Time</p>
                              <p className="text-gray-900">{loan.appointmentDetails.time}</p>
                            </div>
                            <div className="col-span-2">
                              <p className="font-medium text-gray-600">Location</p>
                              <p className="text-gray-900">{loan.appointmentDetails.location}</p>
                            </div>
                            {loan.appointmentDetails.instructions && (
                              <div className="col-span-2">
                                <p className="font-medium text-gray-600">Instructions</p>
                                <p className="text-gray-900">{loan.appointmentDetails.instructions}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      <p className="text-xs text-gray-500 mt-3">
                        Approved: {new Date(loan.updatedAt).toLocaleString('en-IN')}
                      </p>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* Rejected Loans Modal */}
      {showRejectedModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={() => setShowRejectedModal(false)}>
          <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">❌ Rejected Loans</h2>
              <button
                onClick={() => setShowRejectedModal(false)}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ×
              </button>
            </div>
            <div className="p-6 space-y-4">
              {loanRequests.filter(l => l.status === 'rejected').length === 0 ? (
                <p className="text-center text-gray-500 py-8">No rejected loans</p>
              ) : (
                loanRequests.filter(l => l.status === 'rejected').map((loan) => {
                  const customer = customers.get(loan.customerId);
                  return (
                    <div key={loan._id} className="bg-red-50 border-2 border-red-200 rounded-lg p-5">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h3 className="font-bold text-xl text-gray-900">
                            {customer?.name || 'Customer'}
                          </h3>
                          <p className="text-sm text-gray-600">{customer?.email || loan.customerId}</p>
                          <p className="text-sm text-gray-600">{customer?.phone || ''}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-red-700">₹{loan.amount.toLocaleString()}</p>
                          <span className="inline-block px-3 py-1 bg-red-100 text-red-800 text-xs font-semibold rounded-full mt-1">
                            Rejected
                          </span>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 mt-4">
                        <div>
                          <p className="text-sm font-medium text-gray-600">Loan ID</p>
                          <p className="text-sm text-gray-900 break-all">{loan._id}</p>
                        </div>
                        {loan.purpose && (
                          <div>
                            <p className="text-sm font-medium text-gray-600">Purpose</p>
                            <p className="text-sm text-gray-900">{loan.purpose}</p>
                          </div>
                        )}
                        {loan.collateralType && (
                          <div>
                            <p className="text-sm font-medium text-gray-600">Collateral</p>
                            <p className="text-sm text-gray-900">{loan.collateralType}</p>
                          </div>
                        )}
                        {loan.goldDetails && (
                          <div>
                            <p className="text-sm font-medium text-gray-600">Gold Details</p>
                            <p className="text-sm text-gray-900">
                              {loan.goldDetails.weightGrams}g, {loan.goldDetails.karat}K
                            </p>
                            {loan.goldDetails.description && (
                              <p className="text-xs text-gray-600 mt-1">{loan.goldDetails.description}</p>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Gold Photos */}
                      {loan.goldDetails?.photos && loan.goldDetails.photos.length > 0 && (
                        <div className="mt-4 bg-yellow-50 rounded-lg p-4 border border-yellow-200">
                          <h4 className="font-semibold text-gray-900 mb-3">📸 Gold Item Photos ({loan.goldDetails.photos.length})</h4>
                          <div className="flex flex-wrap gap-2">
                            {loan.goldDetails.photos.map((photo: string, index: number) => (
                              <button
                                key={index}
                                onClick={() => viewPhoto(photo, `Gold Photo ${index + 1} - Rejected Loan`)}
                                className="px-4 py-2 bg-white border-2 border-yellow-400 rounded-lg hover:bg-yellow-100 transition-colors text-sm font-semibold text-yellow-800 flex items-center gap-2 shadow-sm hover:shadow-md"
                              >
                                <EyeIcon className="w-5 h-5" />
                                View Photo {index + 1}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {loan.rejectionReason && (
                        <div className="mt-4 bg-red-100 border border-red-300 rounded-lg p-4">
                          <h4 className="font-semibold text-red-900 mb-2">❌ Rejection Reason</h4>
                          <p className="text-red-800">{loan.rejectionReason}</p>
                        </div>
                      )}

                      <p className="text-xs text-gray-500 mt-3">
                        Rejected: {new Date(loan.updatedAt).toLocaleString('en-IN')}
                      </p>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* Search + tabs */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-4 flex items-center flex-wrap gap-4">
          <div className="flex-1 relative min-w-[200px]">
            <MagnifyingGlassIcon className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by customer name or ID..."
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
            />
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('kyc')}
              className={`px-4 py-2 text-sm font-medium rounded-lg border transition-colors ${activeTab === 'kyc' ? 'bg-yellow-500 text-white border-yellow-600' : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'}`}
            >
              KYC Requests ({stats.pendingKyc})
            </button>
            <button
              onClick={() => setActiveTab('loans')}
              className={`px-4 py-2 text-sm font-medium rounded-lg border transition-colors ${activeTab === 'loans' ? 'bg-blue-500 text-white border-blue-600' : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'}`}
            >
              Loan Requests ({stats.pendingLoans})
            </button>
          </div>
        </div>
      </div>

      {/* Task Lists */}
      {activeTab === 'kyc' ? (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">KYC Verification Requests</h2>
          {loading ? (
            <div className="text-center py-8 text-gray-500">Loading...</div>
          ) : pendingKyc.length === 0 ? (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
              <DocumentCheckIcon className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-600">No pending KYC requests</p>
              <p className="text-sm text-gray-500 mt-1">All KYC verifications are up to date!</p>
            </div>
          ) : (
            pendingKyc.map((kyc: any) => (
              <div key={kyc._id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <h3 className="text-gray-900 font-semibold text-lg">{kyc.fullName}</h3>
                    <p className="text-sm text-gray-600 mt-1">ID: {kyc._id}</p>
                    <div className="mt-3 space-y-1">
                      {kyc.panNumber && <p className="text-sm text-gray-700"><span className="font-medium">PAN:</span> {kyc.panNumber}</p>}
                      {kyc.aadhaarNumber && <p className="text-sm text-gray-700"><span className="font-medium">Aadhaar:</span> {kyc.aadhaarNumber}</p>}
                      {kyc.address && <p className="text-sm text-gray-700"><span className="font-medium">Address:</span> {kyc.address}</p>}
                    </div>
                    
                    {/* Document Photos */}
                    {kyc.documents && Object.keys(kyc.documents).length > 0 && (
                      <div className="mt-4">
                        <p className="text-sm font-medium text-gray-700 mb-2">📎 Submitted Documents:</p>
                        <div className="flex flex-wrap gap-2">
                          {kyc.documents.panCard && (
                            <button
                              onClick={() => viewPhoto(kyc.documents.panCard, `PAN Card - ${kyc.fullName}`)}
                              className="px-3 py-2 bg-blue-50 border border-blue-300 rounded-lg hover:bg-blue-100 transition-colors text-sm font-medium text-blue-700 flex items-center gap-2"
                            >
                              <PhotoIcon className="w-4 h-4" />
                              View PAN Card
                            </button>
                          )}
                          {kyc.documents.aadhaarCard && (
                            <button
                              onClick={() => viewPhoto(kyc.documents.aadhaarCard, `Aadhaar Card - ${kyc.fullName}`)}
                              className="px-3 py-2 bg-blue-50 border border-blue-300 rounded-lg hover:bg-blue-100 transition-colors text-sm font-medium text-blue-700 flex items-center gap-2"
                            >
                              <PhotoIcon className="w-4 h-4" />
                              View Aadhaar Card
                            </button>
                          )}
                          {kyc.documents.photo && (
                            <button
                              onClick={() => viewPhoto(kyc.documents.photo, `Photo - ${kyc.fullName}`)}
                              className="px-3 py-2 bg-blue-50 border border-blue-300 rounded-lg hover:bg-blue-100 transition-colors text-sm font-medium text-blue-700 flex items-center gap-2"
                            >
                              <PhotoIcon className="w-4 h-4" />
                              View Photo
                            </button>
                          )}
                          {kyc.documents.incomeProof && (
                            <button
                              onClick={() => viewPhoto(kyc.documents.incomeProof, `Income Proof - ${kyc.fullName}`)}
                              className="px-3 py-2 bg-blue-50 border border-blue-300 rounded-lg hover:bg-blue-100 transition-colors text-sm font-medium text-blue-700 flex items-center gap-2"
                            >
                              <PhotoIcon className="w-4 h-4" />
                              View Income Proof
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                    
                    <p className="text-xs text-gray-500 mt-3">
                      Submitted: {new Date(kyc.createdAt).toLocaleDateString('en-IN', { 
                        year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' 
                      })}
                    </p>
                  </div>
                  <span className="inline-flex px-3 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800 h-fit">
                    Pending
                  </span>
                </div>
                <div className="mt-4">
                  <button 
                    onClick={() => navigate('/staff/kyc-verification')}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                  >
                    Review KYC
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">Loan Application Requests</h2>
          {loading ? (
            <div className="text-center py-8 text-gray-500">Loading...</div>
          ) : pendingLoans.length === 0 ? (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
              <CurrencyDollarIcon className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-600">No pending loan requests</p>
              <p className="text-sm text-gray-500 mt-1">All loan applications are processed!</p>
            </div>
          ) : (
            pendingLoans.map((loan: any) => (
              <div key={loan._id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <h3 className="text-gray-900 font-bold text-2xl">₹{loan.amount.toLocaleString()}</h3>
                      <span className="inline-flex px-3 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">
                        Pending
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">Loan ID: {loan._id}</p>
                    <p className="text-sm text-gray-600">Customer ID: {loan.customerId}</p>
                    <div className="mt-3 space-y-1">
                      {loan.purpose && <p className="text-sm text-gray-700"><span className="font-medium">Purpose:</span> {loan.purpose}</p>}
                      {loan.collateralType && <p className="text-sm text-gray-700"><span className="font-medium">Collateral:</span> {loan.collateralType}</p>}
                      {loan.goldDetails && (
                        <div className="text-sm text-gray-700">
                          <span className="font-medium">Gold Details:</span> 
                          {loan.goldDetails.weightGrams && ` ${loan.goldDetails.weightGrams}g`}
                          {loan.goldDetails.karat && `, ${loan.goldDetails.karat}K`}
                          {loan.goldDetails.description && ` - ${loan.goldDetails.description}`}
                        </div>
                      )}
                    </div>
                    
                    {/* Gold Photos */}
                    {loan.goldDetails?.photos && loan.goldDetails.photos.length > 0 && (
                      <div className="mt-4">
                        <p className="text-sm font-medium text-gray-700 mb-2">📸 Gold Item Photos ({loan.goldDetails.photos.length}):</p>
                        <div className="flex flex-wrap gap-2">
                          {loan.goldDetails.photos.map((photo: string, index: number) => (
                            <button
                              key={index}
                              onClick={() => viewPhoto(photo, `Gold Photo ${index + 1}`)}
                              className="px-3 py-2 bg-yellow-50 border border-yellow-400 rounded-lg hover:bg-yellow-100 transition-colors text-sm font-medium text-yellow-800 flex items-center gap-2"
                            >
                              <EyeIcon className="w-4 h-4" />
                              View Photo {index + 1}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    <p className="text-xs text-gray-500 mt-3">
                      Submitted: {new Date(loan.createdAt).toLocaleDateString('en-IN', { 
                        year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' 
                      })}
                    </p>
                  </div>
                </div>
                <div className="mt-4">
                  <button 
                    onClick={() => navigate('/staff/loan-approval')}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
                  >
                    Review Loan
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Quick Actions */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Quick Actions</h2>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <button 
              onClick={() => navigate('/staff/kyc-verification')}
              className="p-4 text-left bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all duration-300"
            >
              <DocumentCheckIcon className="w-8 h-8 mb-2" />
              <h3 className="font-semibold">Verify KYC</h3>
              <p className="text-sm opacity-90">Review customer documents</p>
            </button>
            <button 
              onClick={() => navigate('/staff/gold-verification')}
              className="p-4 text-left bg-gradient-to-r from-yellow-500 to-yellow-600 text-white rounded-lg hover:from-yellow-600 hover:to-yellow-700 transition-all duration-300"
            >
              <StarIcon className="w-8 h-8 mb-2" />
              <h3 className="font-semibold">Verify Gold</h3>
              <p className="text-sm opacity-90">Validate gold items</p>
            </button>
            <button 
              onClick={() => navigate('/staff/loan-approval')}
              className="p-4 text-left bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 transition-all duration-300"
            >
              <CurrencyDollarIcon className="w-8 h-8 mb-2" />
              <h3 className="font-semibold">Approve Loans</h3>
              <p className="text-sm opacity-90">Review loan applications</p>
            </button>
            <button 
              onClick={() => navigate('/staff/customers')}
              className="p-4 text-left bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-lg hover:from-purple-600 hover:to-purple-700 transition-all duration-300"
            >
              <UserGroupIcon className="w-8 h-8 mb-2" />
              <h3 className="font-semibold">Manage Customers</h3>
              <p className="text-sm opacity-90">Customer interactions</p>
            </button>
          </div>
        </div>
      </div>

      {/* Navigation for testing */}
      <div className="bg-gray-100 rounded-xl p-4">
        <p className="text-sm text-gray-600 mb-2">Quick Navigation:</p>
        <div className="flex space-x-2">
          <button onClick={() => navigate('/staff/loan-approval')} className="px-3 py-1 bg-green-500 text-white text-xs rounded">Loan Approval</button>
        </div>
      </div>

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
                    console.error('Failed to load image:', currentPhoto.substring(0, 100));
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