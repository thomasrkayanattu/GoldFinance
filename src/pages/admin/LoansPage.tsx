import { useState, useEffect } from 'react';
import { ArrowPathIcon } from '@heroicons/react/24/outline';

const API_URL = 'http://localhost:5000/api';

interface Loan {
  id: string;
  customerId: string;
  customer: string;
  amount: number;
  purpose?: string;
  collateralType?: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}

export default function LoansPage() {
  const [loans, setLoans] = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');

  const fetchLoans = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      if (!token) {
        console.error('No token found');
        return;
      }

      const headers = {
        'Authorization': `Bearer ${token}`,
      };

      const response = await fetch(`${API_URL}/admin/loans`, { headers });
      if (response.ok) {
        const data = await response.json();
        setLoans(data);
      } else {
        console.error('Failed to fetch loans:', response.status);
      }
    } catch (error) {
      console.error('Error fetching loans:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLoans();
  }, []);

  const filteredLoans = filter === 'all' 
    ? loans 
    : loans.filter(l => l.status === filter);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Loan Management</h1>
          <p className="text-gray-600">Review, approve, and monitor loans.</p>
        </div>
        <button
          onClick={fetchLoans}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
        >
          <ArrowPathIcon className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 border-b border-gray-200">
        {['all', 'pending', 'approved', 'rejected', 'completed'].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-4 py-2 text-sm font-medium capitalize transition-colors ${
              filter === status
                ? 'text-yellow-600 border-b-2 border-yellow-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            {status} ({status === 'all' ? loans.length : loans.filter(l => l.status === status).length})
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">
            {filter === 'all' ? 'All Loans' : `${filter.charAt(0).toUpperCase() + filter.slice(1)} Loans`}
          </h2>
          <div className="text-sm text-gray-500">Total: {filteredLoans.length}</div>
        </div>
        <div className="divide-y">
          {loading ? (
            <div className="px-6 py-8 text-center text-gray-500">Loading loans...</div>
          ) : filteredLoans.length === 0 ? (
            <div className="px-6 py-8 text-center text-gray-500">No loans found</div>
          ) : (
            filteredLoans.map(l => (
              <div key={l.id} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{l.customer}</p>
                  <p className="text-sm text-gray-600">Loan ID: {l.id}</p>
                  {l.purpose && <p className="text-xs text-gray-500 mt-1">Purpose: {l.purpose}</p>}
                  {l.collateralType && <p className="text-xs text-gray-500">Collateral: {l.collateralType}</p>}
                </div>
                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <div className="text-sm text-gray-700">Amount</div>
                    <div className="font-semibold text-lg">₹{l.amount.toLocaleString()}</div>
                  </div>
                  <span className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full capitalize ${
                    l.status === 'approved' ? 'bg-green-100 text-green-800' : 
                    l.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 
                    l.status === 'rejected' ? 'bg-red-100 text-red-800' :
                    l.status === 'completed' ? 'bg-blue-100 text-blue-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {l.status}
                  </span>
                  <button className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700">View</button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
