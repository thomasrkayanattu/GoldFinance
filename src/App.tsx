import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import Navbar from './components/Layout/Navbar';
import Sidebar from './components/Layout/Sidebar';
import AdminDashboard from './components/Admin/Dashboard';
import UsersPage from './pages/admin/UsersPage';
import LoansPage from './pages/admin/LoansPage';
import ReportsPage from './pages/admin/ReportsPage';
import SettingsPage from './pages/admin/SettingsPage';
import StaffDashboardPage from './pages/staff/DashboardPage';
import KYCVerificationPage from './pages/staff/KYCVerificationPage';
import GoldVerificationPage from './pages/staff/GoldVerificationPage';
import LoanApprovalPage from './pages/staff/LoanApprovalPage';
import CustomersPage from './pages/staff/CustomersPage';
import DashboardPage from './pages/customer/DashboardPage';
import KYCPage from './pages/customer/KYCPage';
import GoldItemsPage from './pages/customer/GoldItemsPage';
import LoanDetailsPage from './pages/customer/LoanDetailsPage';
import ApplyLoanPage from './pages/customer/ApplyLoanPage';
import DirectLoanPage from './pages/customer/DirectLoanPage';
import MyLoansPage from './pages/customer/MyLoansPage';
import DigitalGoldWalletPage from './pages/customer/DigitalGoldWalletPage';
import Payment from './components/Customer/Payment';

function AppLayout() {
  const { user } = useAuth();
  const defaultPath = user?.role === 'admin' ? '/admin/dashboard'
    : user?.role === 'staff' ? '/staff/dashboard'
    : '/customer/dashboard';

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar />
        <main className="flex-1 overflow-y-auto p-6">
          <Routes>
            {/* Default route based on role */}
            <Route path="/" element={<Navigate to={defaultPath} replace />} />

            {/* Customer routes */}
            <Route path="/customer/dashboard" element={<DashboardPage />} />
            <Route path="/customer/kyc" element={<KYCPage />} />
            <Route path="/customer/gold" element={<GoldItemsPage />} />
            <Route path="/customer/apply-loan" element={<ApplyLoanPage />} />
            <Route path="/customer/loan-details" element={<LoanDetailsPage />} />
            <Route path="/customer/loan-application" element={<DirectLoanPage />} />
            <Route path="/customer/my-loans" element={<MyLoansPage />} />
            <Route path="/customer/wallet" element={<DigitalGoldWalletPage />} />
            <Route path="/customer/payment" element={<Payment />} />
        
            {/* Staff routes */}
            <Route path="/staff/dashboard" element={<StaffDashboardPage />} />
            <Route path="/staff/kyc-verification" element={<KYCVerificationPage />} />
            <Route path="/staff/gold-verification" element={<GoldVerificationPage />} />
            <Route path="/staff/loan-approval" element={<LoanApprovalPage />} />
            <Route path="/staff/customers" element={<CustomersPage />} />
            {/* Admin */}
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/users" element={<UsersPage />} />
            <Route path="/admin/loans" element={<LoansPage />} />
            <Route path="/admin/reports" element={<ReportsPage />} />
            <Route path="/admin/settings" element={<SettingsPage />} />

            {/* Fallback */}
            <Route path="*" element={<Navigate to={defaultPath} replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

function AppContent() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-600"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return <AppLayout />;
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </Router>
  );
}

export default App;