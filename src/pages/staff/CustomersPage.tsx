import { useEffect, useState } from 'react';
import { apiGet } from '../../utils/api';
import {
  UserIcon,
  CheckCircleIcon,
  ClockIcon,
  XCircleIcon,
  BanknotesIcon,
  MagnifyingGlassIcon,
  ExclamationTriangleIcon,
  CalendarIcon,
  ChartBarIcon,
  DocumentTextIcon,
  ArrowTrendingUpIcon,
  CreditCardIcon,
} from '@heroicons/react/24/outline';

interface Customer {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  kycStatus: 'pending' | 'verified' | 'rejected';
  createdAt: string;
}

interface Payment {
  _id: string;
  amount: number;
  date: string;
  transactionId: string;
  paymentMethod: string;
  emiMonth: number;
}

interface Loan {
  _id: string;
  customerId: string;
  amount: number;
  remainingBalance: number;
  purpose?: string;
  status: 'pending' | 'approved' | 'rejected' | 'completed';
  interest: string;
  tenure: number;
  payments: Payment[];
  createdAt: string;
  appointmentDetails?: {
    date: string;
    time: string;
    location: string;
  };
  customerDetails?: {
    name: string;
    email: string;
    phone?: string;
    kycStatus: 'pending' | 'verified' | 'rejected';
    createdAt: string;
  };
}

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loans, setLoans] = useState<Loan[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchData();
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(() => {
      fetchData();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);

      // Fetch all loans (now includes customer details from backend)
      const loansResponse = await apiGet<Loan[]>('/loans');
      console.log('Fetched loans:', loansResponse.length);
      setLoans(loansResponse);
      
      // Extract unique customers from loans using customerDetails
      if (loansResponse.length > 0) {
        const customerMap = new Map<string, Customer>();
        
        loansResponse.forEach(loan => {
          if (!customerMap.has(loan.customerId)) {
            if (loan.customerDetails) {
              // Use customer details from loan
              customerMap.set(loan.customerId, {
                _id: loan.customerId,
                name: loan.customerDetails.name,
                email: loan.customerDetails.email,
                phone: loan.customerDetails.phone,
                kycStatus: loan.customerDetails.kycStatus,
                createdAt: loan.customerDetails.createdAt
              });
            } else {
              // Fallback if customer details not available
              customerMap.set(loan.customerId, {
                _id: loan.customerId,
                name: `Customer ${loan.customerId.slice(-6)}`,
                email: `customer${loan.customerId.slice(-6)}@example.com`,
                kycStatus: 'verified' as const,
                createdAt: loan.createdAt
              });
            }
          }
        });
        
        const fetchedCustomers = Array.from(customerMap.values());
        console.log('Extracted customers:', fetchedCustomers.length);
        setCustomers(fetchedCustomers);
      } else {
        setCustomers([]);
      }
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCustomerLoans = (customerId: string) => {
    return loans.filter(loan => loan.customerId === customerId);
  };

  const calculateEMI = (principal: number, annualRate: number, months: number) => {
    const monthlyRate = annualRate / 12 / 100;
    const emi = (principal * monthlyRate * Math.pow(1 + monthlyRate, months)) / 
                (Math.pow(1 + monthlyRate, months) - 1);
    return Math.round(emi);
  };

  const getEMIStatus = (loan: Loan, emiMonth: number) => {
    const isPaid = loan.payments?.some(p => p.emiMonth === emiMonth);
    if (isPaid) return 'paid';
    
    const nextUnpaidMonth = loan.payments?.length ? loan.payments.length + 1 : 1;
    if (emiMonth === nextUnpaidMonth) {
      // Check if overdue (assuming due date is current date + emiMonth)
      const dueDate = new Date(loan.createdAt);
      dueDate.setMonth(dueDate.getMonth() + emiMonth);
      if (new Date() > dueDate) return 'overdue';
      return 'pending';
    }
    return 'upcoming';
  };

  const filteredCustomers = customers.filter(customer =>
    customer.name.toLowerCase().includes(search.toLowerCase()) ||
    customer.email.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Customer Management</h1>
        <p className="text-gray-600">View all customers and their loan details</p>
      </div>

      {/* Search */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
        <div className="relative max-w-xl">
          <MagnifyingGlassIcon className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email..."
            className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Customer List */}
        <div className="lg:col-span-1 bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">
              Customers ({filteredCustomers.length})
            </h2>
          </div>
          <div className="divide-y divide-gray-200 max-h-[600px] overflow-y-auto">
            {filteredCustomers.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                No customers found
              </div>
            ) : (
              filteredCustomers.map((customer) => {
                const customerLoans = getCustomerLoans(customer._id);
                const isSelected = selectedCustomer?._id === customer._id;

                return (
                  <div
                    key={customer._id}
                    onClick={() => setSelectedCustomer(customer)}
                    className={`p-4 cursor-pointer transition-colors ${
                      isSelected ? 'bg-yellow-50 border-l-4 border-yellow-500' : 'hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <UserIcon className="h-5 w-5 text-gray-400" />
                        <div>
                          <p className="font-semibold text-gray-900">{customer.name}</p>
                          <p className="text-xs text-gray-500">{customer.email}</p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between mt-2">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded-full ${
                          customer.kycStatus === 'verified'
                            ? 'bg-green-100 text-green-800'
                            : customer.kycStatus === 'pending'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {customer.kycStatus === 'verified' && <CheckCircleIcon className="h-3 w-3" />}
                        {customer.kycStatus === 'pending' && <ClockIcon className="h-3 w-3" />}
                        {customer.kycStatus === 'rejected' && <XCircleIcon className="h-3 w-3" />}
                        {customer.kycStatus.charAt(0).toUpperCase() + customer.kycStatus.slice(1)}
                      </span>
                      <span className="text-xs text-gray-600">
                        {customerLoans.length} loan{customerLoans.length !== 1 ? 's' : ''}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Customer Details */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          {!selectedCustomer ? (
            <div className="flex flex-col items-center justify-center py-12 text-gray-500">
              <UserIcon className="h-16 w-16 mb-4 text-gray-300" />
              <p>Select a customer to view details</p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Customer Info */}
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-4">Customer Information</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Name</p>
                    <p className="font-semibold text-gray-900">{selectedCustomer.name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Email</p>
                    <p className="font-semibold text-gray-900">{selectedCustomer.email}</p>
                  </div>
                  {selectedCustomer.phone && (
                    <div>
                      <p className="text-sm text-gray-600">Phone</p>
                      <p className="font-semibold text-gray-900">{selectedCustomer.phone}</p>
                    </div>
                  )}
                  <div>
                    <p className="text-sm text-gray-600">KYC Status</p>
                    <span
                      className={`inline-flex items-center gap-1 px-3 py-1 text-sm font-semibold rounded-full ${
                        selectedCustomer.kycStatus === 'verified'
                          ? 'bg-green-100 text-green-800'
                          : selectedCustomer.kycStatus === 'pending'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {selectedCustomer.kycStatus === 'verified' && <CheckCircleIcon className="h-4 w-4" />}
                      {selectedCustomer.kycStatus === 'pending' && <ClockIcon className="h-4 w-4" />}
                      {selectedCustomer.kycStatus === 'rejected' && <XCircleIcon className="h-4 w-4" />}
                      {selectedCustomer.kycStatus.charAt(0).toUpperCase() + selectedCustomer.kycStatus.slice(1)}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Member Since</p>
                    <p className="font-semibold text-gray-900">
                      {new Date(selectedCustomer.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>

              {/* Loan History */}
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <BanknotesIcon className="h-6 w-6 text-yellow-600" />
                  Loan Portfolio
                </h2>

                {getCustomerLoans(selectedCustomer._id).length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    No loan applications yet
                  </div>
                ) : (
                  <div className="space-y-6">
                    {getCustomerLoans(selectedCustomer._id).map((loan) => {
                      const interestRate = parseFloat(loan.interest) || 12;
                      const emiAmount = calculateEMI(loan.amount, interestRate, loan.tenure);
                      const paidMonths = loan.payments?.length || 0;
                      const remainingMonths = loan.tenure - paidMonths;
                      const totalPaid = loan.payments?.reduce((sum, p) => sum + p.amount, 0) || 0;
                      
                      // Calculate remaining interest
                      let remainingInterest = 0;
                      let tempBalance = loan.remainingBalance || loan.amount;
                      const monthlyRate = interestRate / 12 / 100;
                      
                      for (let i = 0; i < remainingMonths; i++) {
                        const interestComponent = tempBalance * monthlyRate;
                        const principalComponent = emiAmount - interestComponent;
                        remainingInterest += interestComponent;
                        tempBalance -= principalComponent;
                      }

                      return (
                        <div
                          key={loan._id}
                          className="border-2 border-gray-200 rounded-xl overflow-hidden hover:border-yellow-400 transition-all shadow-sm hover:shadow-md"
                        >
                          {/* Loan Header */}
                          <div className="bg-gradient-to-r from-yellow-50 to-orange-50 px-6 py-4 border-b border-yellow-200">
                            <div className="flex justify-between items-start">
                              <div>
                                <p className="text-sm text-gray-600 mb-1">Loan ID</p>
                                <p className="text-lg font-bold text-gray-900">#{loan._id.slice(-8).toUpperCase()}</p>
                                <p className="text-xs text-gray-500 mt-1">
                                  Applied: {new Date(loan.createdAt).toLocaleDateString('en-IN')}
                                </p>
                              </div>
                              <span
                                className={`inline-flex items-center gap-1 px-4 py-2 text-sm font-semibold rounded-full ${
                                  loan.status === 'completed'
                                    ? 'bg-blue-100 text-blue-800'
                                    : loan.status === 'approved'
                                    ? 'bg-green-100 text-green-800'
                                    : loan.status === 'pending'
                                    ? 'bg-yellow-100 text-yellow-800'
                                    : 'bg-red-100 text-red-800'
                                }`}
                              >
                                {loan.status === 'completed' && <CheckCircleIcon className="h-4 w-4" />}
                                {loan.status === 'approved' && <CheckCircleIcon className="h-4 w-4" />}
                                {loan.status === 'pending' && <ClockIcon className="h-4 w-4" />}
                                {loan.status === 'rejected' && <XCircleIcon className="h-4 w-4" />}
                                {loan.status === 'completed' ? 'Active' : loan.status.charAt(0).toUpperCase() + loan.status.slice(1)}
                              </span>
                            </div>
                          </div>

                          {/* Loan Details */}
                          <div className="p-6 space-y-6">
                            {/* Key Metrics */}
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                              <div className="bg-blue-50 rounded-lg p-4 border-l-4 border-blue-500">
                                <p className="text-xs text-gray-600 mb-1">Loan Amount</p>
                                <p className="text-xl font-bold text-blue-600">₹{loan.amount.toLocaleString()}</p>
                              </div>
                              <div className="bg-green-50 rounded-lg p-4 border-l-4 border-green-500">
                                <p className="text-xs text-gray-600 mb-1">Monthly EMI</p>
                                <p className="text-xl font-bold text-green-600">₹{emiAmount.toLocaleString()}</p>
                              </div>
                              <div className="bg-purple-50 rounded-lg p-4 border-l-4 border-purple-500">
                                <p className="text-xs text-gray-600 mb-1">Interest Rate</p>
                                <p className="text-xl font-bold text-purple-600">{loan.interest}%</p>
                              </div>
                              <div className="bg-orange-50 rounded-lg p-4 border-l-4 border-orange-500">
                                <p className="text-xs text-gray-600 mb-1">Tenure</p>
                                <p className="text-xl font-bold text-orange-600">{loan.tenure}m</p>
                              </div>
                            </div>

                            {/* Only show payment details for completed loans */}
                            {loan.status === 'completed' && (
                              <>
                                {/* Payment Progress */}
                                <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg p-5">
                                  <div className="flex items-center justify-between mb-3">
                                    <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                                      <ChartBarIcon className="h-5 w-5 text-gray-600" />
                                      Payment Progress
                                    </h3>
                                    <span className="text-sm font-semibold text-gray-700">
                                      {paidMonths}/{loan.tenure} EMIs
                                    </span>
                                  </div>
                                  <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden mb-2">
                                    <div 
                                      className="bg-gradient-to-r from-green-500 to-blue-500 h-3 rounded-full transition-all duration-500"
                                      style={{ width: `${(paidMonths / loan.tenure) * 100}%` }}
                                    ></div>
                                  </div>
                                  <p className="text-xs text-gray-600">
                                    {Math.round((paidMonths / loan.tenure) * 100)}% completed
                                  </p>
                                </div>

                                {/* Financial Summary */}
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                  <div className="text-center p-4 bg-white rounded-lg border border-gray-200">
                                    <ArrowTrendingUpIcon className="h-6 w-6 text-blue-500 mx-auto mb-2" />
                                    <p className="text-xs text-gray-600 mb-1">Remaining Principal</p>
                                    <p className="text-lg font-bold text-gray-900">₹{(loan.remainingBalance || loan.amount).toLocaleString()}</p>
                                  </div>
                                  <div className="text-center p-4 bg-white rounded-lg border border-gray-200">
                                    <CalendarIcon className="h-6 w-6 text-purple-500 mx-auto mb-2" />
                                    <p className="text-xs text-gray-600 mb-1">Months Left</p>
                                    <p className="text-lg font-bold text-gray-900">{remainingMonths}</p>
                                  </div>
                                  <div className="text-center p-4 bg-white rounded-lg border border-gray-200">
                                    <DocumentTextIcon className="h-6 w-6 text-orange-500 mx-auto mb-2" />
                                    <p className="text-xs text-gray-600 mb-1">Interest Left</p>
                                    <p className="text-lg font-bold text-gray-900">₹{Math.round(remainingInterest).toLocaleString()}</p>
                                  </div>
                                  <div className="text-center p-4 bg-white rounded-lg border border-gray-200">
                                    <CreditCardIcon className="h-6 w-6 text-green-500 mx-auto mb-2" />
                                    <p className="text-xs text-gray-600 mb-1">Total Paid</p>
                                    <p className="text-lg font-bold text-gray-900">₹{totalPaid.toLocaleString()}</p>
                                  </div>
                                </div>

                                {/* EMI Schedule Table */}
                                <div>
                                  <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                                    <DocumentTextIcon className="h-5 w-5 text-gray-600" />
                                    EMI Schedule
                                  </h3>
                                  <div className="border border-gray-200 rounded-lg overflow-hidden">
                                    <div className="overflow-x-auto max-h-64 overflow-y-auto">
                                      <table className="w-full text-sm">
                                        <thead className="bg-gray-50 sticky top-0">
                                          <tr>
                                            <th className="text-left py-2 px-3 font-semibold text-gray-700">Month</th>
                                            <th className="text-right py-2 px-3 font-semibold text-gray-700">EMI</th>
                                            <th className="text-center py-2 px-3 font-semibold text-gray-700">Status</th>
                                            <th className="text-left py-2 px-3 font-semibold text-gray-700">Payment Date</th>
                                          </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-200">
                                          {Array.from({ length: loan.tenure }, (_, i) => {
                                            const month = i + 1;
                                            const payment = loan.payments?.find(p => p.emiMonth === month);
                                            const status = getEMIStatus(loan, month);
                                            
                                            return (
                                              <tr key={month} className="hover:bg-gray-50">
                                                <td className="py-2 px-3 font-medium text-gray-900">Month {month}</td>
                                                <td className="py-2 px-3 text-right text-gray-900">₹{emiAmount.toLocaleString()}</td>
                                                <td className="py-2 px-3 text-center">
                                                  <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold ${
                                                    status === 'paid'
                                                      ? 'bg-green-100 text-green-800'
                                                      : status === 'overdue'
                                                      ? 'bg-red-100 text-red-800'
                                                      : status === 'pending'
                                                      ? 'bg-yellow-100 text-yellow-800'
                                                      : 'bg-gray-100 text-gray-600'
                                                  }`}>
                                                    {status === 'paid' && <CheckCircleIcon className="h-3 w-3" />}
                                                    {status === 'overdue' && <ExclamationTriangleIcon className="h-3 w-3" />}
                                                    {status === 'pending' && <ClockIcon className="h-3 w-3" />}
                                                    {status.charAt(0).toUpperCase() + status.slice(1)}
                                                  </span>
                                                </td>
                                                <td className="py-2 px-3 text-gray-600">
                                                  {payment ? new Date(payment.date).toLocaleDateString('en-IN') : '-'}
                                                </td>
                                              </tr>
                                            );
                                          })}
                                        </tbody>
                                      </table>
                                    </div>
                                  </div>
                                </div>

                                {/* Recent Payments */}
                                {loan.payments && loan.payments.length > 0 && (
                                  <div>
                                    <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                                      <CreditCardIcon className="h-5 w-5 text-gray-600" />
                                      Recent Payments
                                    </h3>
                                    <div className="space-y-2">
                                      {loan.payments.slice(-3).reverse().map((payment) => (
                                        <div key={payment._id} className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
                                          <div className="flex items-center gap-3">
                                            <div className="bg-green-100 p-2 rounded-lg">
                                              <CheckCircleIcon className="h-5 w-5 text-green-600" />
                                            </div>
                                            <div>
                                              <p className="font-semibold text-gray-900">EMI Month {payment.emiMonth}</p>
                                              <p className="text-xs text-gray-600">{new Date(payment.date).toLocaleDateString('en-IN')}</p>
                                              <p className="text-xs text-gray-500">TXN: {payment.transactionId}</p>
                                            </div>
                                          </div>
                                          <div className="text-right">
                                            <p className="font-bold text-gray-900">₹{payment.amount.toLocaleString()}</p>
                                            <p className="text-xs text-gray-600">{payment.paymentMethod.toUpperCase()}</p>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </>
                            )}

                            {/* Non-completed loan info */}
                            {loan.status !== 'completed' && (
                              <div className="bg-gray-50 rounded-lg p-4">
                                <p className="text-sm text-gray-600">
                                  <strong>Purpose:</strong> {loan.purpose || 'Not specified'}
                                </p>
                                {loan.status === 'approved' && loan.appointmentDetails && (
                                  <div className="mt-3 pt-3 border-t border-gray-200">
                                    <p className="text-xs text-gray-600 mb-2">Appointment Details:</p>
                                    <p className="text-sm text-gray-900">
                                      📅 {new Date(loan.appointmentDetails.date).toLocaleDateString('en-IN')} at {loan.appointmentDetails.time}
                                    </p>
                                    <p className="text-sm text-gray-900">📍 {loan.appointmentDetails.location}</p>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
