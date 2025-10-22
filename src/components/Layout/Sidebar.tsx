import { useAuth } from '../../contexts/AuthContext';
import { Link } from 'react-router-dom';
import {
  HomeIcon,
  DocumentTextIcon,
  CurrencyDollarIcon,
  ChartBarIcon,
  UserGroupIcon,
  CogIcon,
  WalletIcon,
  StarIcon,
} from '@heroicons/react/24/outline';

const customerMenuItems = [
  { name: 'Dashboard', icon: HomeIcon, href: '/customer/dashboard' },
  { name: 'KYC Documents', icon: DocumentTextIcon, href: '/customer/kyc' },
  { name: 'Loan Details', icon: StarIcon, href: '/customer/loan-details' },
  { name: 'Apply Loan', icon: CurrencyDollarIcon, href: '/customer/apply-loan' },
  { name: 'My Loans', icon: ChartBarIcon, href: '/customer/my-loans' },
  { name: 'Digital Gold Wallet', icon: WalletIcon, href: '/customer/wallet' },
];

const staffMenuItems = [
  { name: 'Dashboard', icon: HomeIcon, href: '/staff/dashboard' },
  { name: 'KYC Verification', icon: DocumentTextIcon, href: '/staff/kyc-verification' },
  { name: 'Gold Verification', icon: StarIcon, href: '/staff/gold-verification' },
  { name: 'Loan Approval', icon: CurrencyDollarIcon, href: '/staff/loan-approval' },
  { name: 'Customer Management', icon: UserGroupIcon, href: '/staff/customers' },
];

const adminMenuItems = [
  { name: 'Dashboard', icon: HomeIcon, href: '/admin/dashboard' },
  { name: 'User Management', icon: UserGroupIcon, href: '/admin/users' },
  { name: 'Loan Management', icon: CurrencyDollarIcon, href: '/admin/loans' },
  { name: 'Reports & Analytics', icon: ChartBarIcon, href: '/admin/reports' },
  { name: 'System Settings', icon: CogIcon, href: '/admin/settings' },
];

export default function Sidebar() {
  const { user } = useAuth();

  function getMenuItems(): { name: string; icon: React.ComponentType<any>; href: string }[] {
    switch (user?.role) {
      case 'admin':
        return adminMenuItems;
      case 'staff':
        return staffMenuItems;
      default:
        return customerMenuItems;
    }
  }

  const menuItems = getMenuItems();

  return (
    <div className="w-64 bg-gradient-to-b from-gray-900 to-gray-800 text-white">
      <div className="p-6">
        <h2 className="text-lg font-semibold text-yellow-400 mb-6">
          {user?.role?.toUpperCase()} PANEL
        </h2>
        <nav className="space-y-2">
          {menuItems.map((item) => (
            <Link
              key={item.name}
              to={item.href}
              className="flex items-center px-4 py-3 text-sm font-medium rounded-lg hover:bg-gray-700 transition-colors duration-200"
            >
              <item.icon className="mr-3 h-5 w-5" />
              {item.name}
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}