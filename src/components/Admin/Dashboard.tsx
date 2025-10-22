import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  UserGroupIcon,
  CurrencyDollarIcon,
  ExclamationTriangleIcon,
  ShieldCheckIcon,
  ArrowPathIcon,
} from '@heroicons/react/24/outline';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

const API_URL = 'http://localhost:5000/api';

interface DashboardStats {
  totalUsers: number;
  totalUsersChange: string;
  activeLoanAmount: number;
  activeLoanChange: string;
  loginVerificationsToday: number;
  loginVerificationsChange: string;
  pendingApprovals: number;
  pendingApprovalsChange: string;
}

interface MonthlyData {
  month: string;
  loans: number;
  revenue: number;
}

interface LoanStatusData {
  name: string;
  value: number;
  color: string;
  [key: string]: string | number; // Index signature for recharts compatibility
}

interface Activity {
  action: string;
  user: string;
  amount: string;
  time: string;
}

interface LoginVerification {
  id: string;
  user: string;
  email: string;
  phone?: string;
  method: string;
  time: string;
  status: 'pending' | 'approved' | 'rejected';
  timestamp: string;
}

interface StaffRegistration {
  id: string;
  user: string;
  email: string;
  phone?: string;
  status: 'pending' | 'approved' | 'rejected';
  time: string;
  timestamp: string;
}

export default function AdminDashboard() {

  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [monthlyData, setMonthlyData] = useState<MonthlyData[]>([]);
  const [loanStatusData, setLoanStatusData] = useState<LoanStatusData[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loginVerifications, setLoginVerifications] = useState<LoginVerification[]>([]);
  const [staffRegistrations, setStaffRegistrations] = useState<StaffRegistration[]>([]);

  const fetchDashboardData = async () => {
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

      // Fetch all dashboard data in parallel
      const [statsRes, monthlyRes, statusRes, activitiesRes] = await Promise.all([
        fetch(`${API_URL}/admin/dashboard/stats`, { headers }),
        fetch(`${API_URL}/admin/dashboard/monthly-data`, { headers }),
        fetch(`${API_URL}/admin/dashboard/loan-status`, { headers }),
        fetch(`${API_URL}/admin/dashboard/activities`, { headers }),
      ]);

      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData);
      }

      if (monthlyRes.ok) {
        const monthlyDataRes = await monthlyRes.json();
        setMonthlyData(monthlyDataRes);
      }

      if (statusRes.ok) {
        const statusData = await statusRes.json();
        setLoanStatusData(statusData);
      }

      if (activitiesRes.ok) {
        const activitiesData = await activitiesRes.json();
        setActivities(activitiesData);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    fetchLoginVerifications();
    fetchStaffRegistrations();
  }, []);

  const statsCards = stats ? [
    {
      name: 'Total Users',
      value: stats.totalUsers.toLocaleString(),
      change: stats.totalUsersChange,
      icon: UserGroupIcon,
      color: 'text-blue-600 bg-blue-100',
    },
    {
      name: 'Active Loans',
      value: `₹${(stats.activeLoanAmount / 1000000).toFixed(1)}M`,
      change: stats.activeLoanChange,
      icon: CurrencyDollarIcon,
      color: 'text-green-600 bg-green-100',
    },
    {
      name: 'Login Verifications (Today)',
      value: stats.loginVerificationsToday.toString(),
      change: stats.loginVerificationsChange,
      icon: ShieldCheckIcon,
      color: 'text-purple-600 bg-purple-100',
    },
    {
      name: 'Pending Admin Approvals',
      value: stats.pendingApprovals.toString(),
      change: stats.pendingApprovalsChange,
      icon: ExclamationTriangleIcon,
      color: 'text-red-600 bg-red-100',
    },
  ] : [];

  // Fetch login verifications
  const fetchLoginVerifications = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch(`${API_URL}/admin/login-verifications`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        setLoginVerifications(data);
      }
    } catch (error) {
      console.error('Failed to fetch login verifications:', error);
    }
  };

  const updateLoginVerification = async (id: string, status: 'approved' | 'rejected') => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch(`${API_URL}/admin/login-verifications/${id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status })
      });

      if (response.ok) {
        // Update local state
        setLoginVerifications(prev => prev.map(item => 
          item.id === id ? { ...item, status } : item
        ));
        // Refresh the list
        fetchLoginVerifications();
      }
    } catch (error) {
      console.error('Failed to update login verification:', error);
    }
  };

  // Fetch staff registrations
  const fetchStaffRegistrations = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch(`${API_URL}/admin/staff-registrations`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        setStaffRegistrations(data);
      }
    } catch (error) {
      console.error('Failed to fetch staff registrations:', error);
    }
  };

  const updateStaffRegistration = async (id: string, status: 'approved' | 'rejected') => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch(`${API_URL}/admin/staff-registrations/${id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status })
      });

      if (response.ok) {
        // Update local state
        setStaffRegistrations(prev => prev.map(item => 
          item.id === id ? { ...item, status } : item
        ));
        // Refresh the list
        fetchStaffRegistrations();
        // Also refresh dashboard stats
        fetchDashboardData();
      }
    } catch (error) {
      console.error('Failed to update staff registration:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <ArrowPathIcon className="w-8 h-8 animate-spin text-yellow-600" />
        <span className="ml-3 text-gray-600">Loading dashboard...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <div className="flex gap-3">
          <button 
            onClick={fetchDashboardData}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
          >
            <ArrowPathIcon className="w-5 h-5" />
            Refresh
          </button>
          <button className="bg-yellow-600 text-white px-4 py-2 rounded-lg hover:bg-yellow-700 transition-colors"

          onClick={() => navigate('/admin/reports')}
          >
            Generate Report
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {statsCards.map((stat) => (
          <div
            key={stat.name}
            className="bg-white rounded-xl shadow-sm p-6 border border-gray-200 hover:shadow-lg transition-shadow duration-300"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{stat.name}</p>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                <p className="text-sm text-green-600 font-medium">{stat.change}</p>
              </div>
              <div className={`p-3 rounded-lg ${stat.color}`}>
                <stat.icon className="w-6 h-6" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Monthly Revenue</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip formatter={(value) => `₹${(value as number / 1000000).toFixed(1)}M`} />
              <Line
                type="monotone"
                dataKey="revenue"
                stroke="#D4AF37"
                strokeWidth={3}
                dot={{ fill: '#D4AF37', strokeWidth: 2, r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Loan Status Distribution */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Loan Status Distribution</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={loanStatusData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
              >
                {loanStatusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-4 space-y-2">
            {loanStatusData.map((item, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center">
                  <div
                    className="w-3 h-3 rounded-full mr-2"
                    style={{ backgroundColor: item.color }}
                  ></div>
                  <span className="text-sm text-gray-600">{item.name}</span>
                </div>
                <span className="font-medium">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Staff Registration Approvals */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <UserGroupIcon className="w-5 h-5 text-blue-600" />
            Staff Registration Approvals
          </h2>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-500">Pending: {staffRegistrations.filter(s => s.status === 'pending').length}</span>
            <button
              onClick={fetchStaffRegistrations}
              className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
            >
              <ArrowPathIcon className="w-4 h-4" />
              Refresh
            </button>
          </div>
        </div>
        <div className="divide-y">
          {staffRegistrations.length === 0 ? (
            <div className="px-6 py-8 text-center text-gray-500">
              <UserGroupIcon className="h-12 w-12 mx-auto mb-3 text-gray-300" />
              <p>No pending staff registrations</p>
            </div>
          ) : (
            staffRegistrations.map((item) => (
              <div key={item.id} className="px-6 py-4 flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">{item.user} <span className="text-xs text-gray-500">({item.email})</span></p>
                  <p className="text-sm text-gray-600">{item.phone} • {item.time}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${item.status === 'approved' ? 'bg-green-100 text-green-800' : item.status === 'rejected' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'}`}>
                    {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                  </span>
                  <button
                    onClick={() => updateStaffRegistration(item.id, 'approved')}
                    className="px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700 disabled:opacity-50"
                    disabled={item.status === 'approved'}
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => updateStaffRegistration(item.id, 'rejected')}
                    className="px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700 disabled:opacity-50"
                    disabled={item.status === 'rejected'}
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Login Verifications */}
      {/* <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <ShieldCheckIcon className="w-5 h-5 text-purple-600" />
            Login Verifications
          </h2>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-500">Pending: {loginVerifications.length}</span>
            <button
              onClick={fetchLoginVerifications}
              className="text-sm text-purple-600 hover:text-purple-700 font-medium flex items-center gap-1"
            >
              <ArrowPathIcon className="w-4 h-4" />
              Refresh
            </button>
          </div>
        </div>
        <div className="divide-y">
          {loginVerifications.length === 0 ? (
            <div className="px-6 py-8 text-center text-gray-500">
              <ShieldCheckIcon className="h-12 w-12 mx-auto mb-3 text-gray-300" />
              <p>No pending login verifications</p>
            </div>
          ) : (
            loginVerifications.map((item) => (
              <div key={item.id} className="px-6 py-4 flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">{item.user} <span className="text-xs text-gray-500">({item.email})</span></p>
                  <p className="text-sm text-gray-600">{item.method} • {item.id} • {item.time}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${item.status === 'approved' ? 'bg-green-100 text-green-800' : item.status === 'rejected' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'}`}>
                    {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                  </span>
                  <button
                    onClick={() => updateLoginVerification(item.id, 'approved')}
                    className="px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700 disabled:opacity-50"
                    disabled={item.status === 'approved'}
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => updateLoginVerification(item.id, 'rejected')}
                    className="px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700 disabled:opacity-50"
                    disabled={item.status === 'rejected'}
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div> */}

      {/* Recent Activities */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Recent Activities</h2>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            {activities.length === 0 ? (
              <p className="text-center text-gray-500 py-8">No recent activities</p>
            ) : (
              activities.map((activity, index) => (
                <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">{activity.action}</p>
                    <p className="text-sm text-gray-600">
                      {activity.user} {activity.amount && `• ${activity.amount}`}
                    </p>
                  </div>
                  <span className="text-sm text-gray-500">{activity.time}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}