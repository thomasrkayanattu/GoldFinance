import { useState, useEffect } from 'react';
import { ArrowPathIcon, ArrowDownTrayIcon } from '@heroicons/react/24/outline';

const API_URL = 'http://localhost:5000/api';

interface AnalyticsData {
  totalUsers: number;
  activeLoanAmount: number;
  revenue: number;
  defaultRate: number;
  pendingKyc: number;
  disputes: number;
}

export default function ReportsPage() {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchAnalytics = async () => {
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

      const response = await fetch(`${API_URL}/admin/analytics`, { headers });
      if (response.ok) {
        const data = await response.json();
        setAnalytics(data);
      } else {
        console.error('Failed to fetch analytics:', response.status);
      }
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const downloadCSV = () => {
    if (!analytics) return;
    
    const csvContent = `Report Type,Value\nTotal Users,${analytics.totalUsers}\nActive Loans,₹${(analytics.activeLoanAmount / 1000000).toFixed(2)}M\nRevenue,₹${(analytics.revenue / 1000000).toFixed(2)}M\nDefault Rate,${analytics.defaultRate}%\nPending KYC,${analytics.pendingKyc}\nDisputes,${analytics.disputes}`;
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `analytics-report-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Reports & Analytics</h1>
          <p className="text-gray-600">Download reports and view platform analytics.</p>
        </div>
        <button
          onClick={fetchAnalytics}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
        >
          <ArrowPathIcon className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-500">Loading analytics...</div>
      ) : analytics ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-3">Monthly Summary</h2>
            <ul className="text-sm text-gray-700 space-y-2">
              <li className="flex justify-between py-2 border-b border-gray-100">
                <span className="font-medium">Total Users:</span>
                <span className="text-gray-900 font-semibold">{analytics.totalUsers.toLocaleString()}</span>
              </li>
              <li className="flex justify-between py-2 border-b border-gray-100">
                <span className="font-medium">Active Loans:</span>
                <span className="text-gray-900 font-semibold">₹{(analytics.activeLoanAmount / 1000000).toFixed(2)}M</span>
              </li>
              <li className="flex justify-between py-2">
                <span className="font-medium">Revenue:</span>
                <span className="text-gray-900 font-semibold">₹{(analytics.revenue / 1000000).toFixed(2)}M</span>
              </li>
            </ul>
            <button 
              onClick={downloadCSV}
              className="mt-4 w-full flex items-center justify-center gap-2 px-3 py-2 bg-yellow-600 text-white rounded text-sm hover:bg-yellow-700 transition-colors"
            >
              <ArrowDownTrayIcon className="w-4 h-4" />
              Download CSV
            </button>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-3">Risk & Compliance</h2>
            <ul className="text-sm text-gray-700 space-y-2">
              <li className="flex justify-between py-2 border-b border-gray-100">
                <span className="font-medium">Default Rate:</span>
                <span className={`font-semibold ${analytics.defaultRate > 10 ? 'text-red-600' : 'text-green-600'}`}>
                  {analytics.defaultRate}%
                </span>
              </li>
              <li className="flex justify-between py-2 border-b border-gray-100">
                <span className="font-medium">Pending KYC:</span>
                <span className="text-gray-900 font-semibold">{analytics.pendingKyc}</span>
              </li>
              <li className="flex justify-between py-2">
                <span className="font-medium">Disputes:</span>
                <span className={`font-semibold ${analytics.disputes > 5 ? 'text-red-600' : 'text-gray-900'}`}>
                  {analytics.disputes}
                </span>
              </li>
            </ul>
            <button 
              onClick={downloadCSV}
              className="mt-4 w-full flex items-center justify-center gap-2 px-3 py-2 bg-yellow-600 text-white rounded text-sm hover:bg-yellow-700 transition-colors"
            >
              <ArrowDownTrayIcon className="w-4 h-4" />
              Export PDF
            </button>
          </div>
        </div>
      ) : (
        <div className="text-center py-12 text-gray-500">Failed to load analytics data</div>
      )}
    </div>
  );
}
