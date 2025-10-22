import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  BanknotesIcon, 
  CalendarIcon, 
  CreditCardIcon,
  CheckCircleIcon,
  ClockIcon,
  ArrowRightIcon,
  DocumentTextIcon,
  ChartBarIcon,
  ShieldCheckIcon,
  SparklesIcon
} from '@heroicons/react/24/outline';

interface LoanDetailsProps {
  loanId: string;
  amount: number;
  interest :string;
  tenure : number;
  remainingBalance:number;
  status: 'pending' | 'approved' | 'rejected' | 'completed';
  createdAt: string;
  appointmentDetails?: {
    date: string;
    time: string;
    location: string;
    instructions?: string;
  };
  payments: {
    amount:number,
    date :string,
    transactionId: string,
    paymentMethod: string,
    emiMonth: number,
    _id: string,
}[];
}
interface EMISchedule {
  month: number;
  dueDate: string;
  amount: number;
  principal: number;
  interest: number;
  status: 'paid' | 'pending' | 'upcoming';
}

export default function LoanDetails({ loanId, amount, status, createdAt, appointmentDetails,interest,tenure,remainingBalance,payments }:   LoanDetailsProps) {
  const navigate = useNavigate();
  const [selectedTenure, setSelectedTenure] = useState(12);
  const [emiSchedule, setEmiSchedule] = useState<EMISchedule[]>([]);
  
  // Loan configuration
  const interestRate = 12; // Annual interest rate
  const processingFee = amount * 0.01; // 1% processing fee
  //const tenureOptions = [6, 12, 18, 24, 36];

  console.log("remaining : "+remainingBalance)

  // Calculate EMI
  const calculateEMI = (principal: number, annualRate: number, months: number) => {
    const monthlyRate = annualRate / 12 / 100;
    const emi = (principal * monthlyRate * Math.pow(1 + monthlyRate, months)) / 
                (Math.pow(1 + monthlyRate, months) - 1);
    return Math.round(emi);
  };

  const emiAmount = calculateEMI(amount, interestRate, tenure);
  const totalPayable = emiAmount * tenure;
  const totalInterest = totalPayable - amount;

  // Calculate next unpaid EMI month
  const getNextUnpaidMonth = () => {
    for (let i = 1; i <= tenure; i++) {
      if (!payments.some(p => p.emiMonth === i)) {
        return i;
      }
    }
    return tenure; // All paid, return last month
  };

  const nextUnpaidMonth = getNextUnpaidMonth();

  // Calculate remaining amounts based on payments made
  const paidMonths = payments.length;
  const remainingMonths = tenure - paidMonths;
  const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);
  const remainingTotalPayable = (emiAmount * remainingMonths);
  
  // Calculate remaining interest
  let calculatedRemainingInterest = 0;
  let tempRemainingPrincipal = remainingBalance;
  const monthlyRate = interestRate / 12 / 100;
  
  for (let i = 0; i < remainingMonths; i++) {
    const interestComponent = tempRemainingPrincipal * monthlyRate;
    const principalComponent = emiAmount - interestComponent;
    calculatedRemainingInterest += interestComponent;
    tempRemainingPrincipal -= principalComponent;
  }

  // Generate EMI Schedule
  useEffect(() => {
    const schedule: EMISchedule[] = [];
    let remainingPrincipal = amount;
    const monthlyRate = interestRate / 12 / 100;
   

    const tenureNumber = Number(tenure);
    const remaining_months = tenureNumber - payments.length;
    
    for (let i = 1; i <= remaining_months; i++) {
      const interestComponent = remainingPrincipal * monthlyRate;
      const principalComponent = emiAmount - interestComponent;
      remainingPrincipal -= principalComponent;

      const dueDate = new Date();
      dueDate.setMonth(dueDate.getMonth() + i);

      schedule.push({
        month: i,
        dueDate: dueDate.toISOString().split('T')[0],
        amount: emiAmount,
        principal: Math.round(principalComponent),
        interest: Math.round(interestComponent),
        status: payments.some(p => p.emiMonth === i)
          ? 'paid'
          : (() => {
              // if any payment exists for previous month, next unpaid should be pending
              const previousPaid = payments.some(p => p.emiMonth === i - 1);
              if (i === 1 && payments.length === 0) return 'pending';
              if (i === 1 && payments.length > 0 && payments.some(p => p.emiMonth === 1)) return 'paid';
              if (previousPaid && !payments.some(p => p.emiMonth === i)) return 'pending';
              return 'upcoming';
            })(),
      });
      
    }
    
    setEmiSchedule(schedule);
  }, [tenure, amount, emiAmount]);

  // Only show this page if loan is completed (gold verified)
  if (status !== 'completed') {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl shadow-lg border border-blue-200 p-8 text-center">
          <ClockIcon className="h-16 w-16 text-blue-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Loan Details Not Available Yet</h2>
          <p className="text-gray-600 mb-6">
            {status === 'pending' && 'Your loan application is under review. Loan details will be available once approved.'}
            {status === 'approved' && 'Your loan is approved! Please complete the gold verification appointment to view loan details and payment options.'}
            {status === 'rejected' && 'Your loan application was not approved. Please check "My Loans" for more information.'}
          </p>
          {status === 'approved' && appointmentDetails && (
            <div className="bg-white rounded-lg p-4 max-w-md mx-auto text-left">
              <h3 className="font-semibold text-gray-900 mb-3">📅 Your Appointment</h3>
              <div className="space-y-2 text-sm">
                <p><strong>Date:</strong> {new Date(appointmentDetails.date).toLocaleDateString()}</p>
                <p><strong>Time:</strong> {appointmentDetails.time}</p>
                <p><strong>Location:</strong> {appointmentDetails.location}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-yellow-400 via-yellow-500 to-yellow-600 rounded-2xl shadow-2xl p-8 text-white">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <SparklesIcon className="h-6 w-6" />
              <span className="text-sm font-semibold uppercase tracking-wide">Loan Sanctioned</span>
            </div>
            <h1 className="text-4xl font-bold mb-2">₹{amount.toLocaleString()}</h1>
            <p className="text-yellow-100">Your loan has been approved and is ready for disbursement</p>
          </div>
          <div className="bg-white/20 backdrop-blur-sm rounded-xl p-6 text-center">
            <CheckCircleIcon className="h-12 w-12 mx-auto mb-2" />
            <p className="text-sm font-semibold">Verified</p>
          </div>
        </div>
      </div>

      {/* Key Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="bg-blue-100 rounded-lg p-3">
              <ChartBarIcon className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Interest Rate</p>
              <p className="text-2xl font-bold text-gray-900">{interest}%</p>
            </div>
          </div>
          <p className="text-xs text-gray-500">Per annum reducing balance</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="bg-green-100 rounded-lg p-3">
              <BanknotesIcon className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Monthly EMI</p>
              <p className="text-2xl font-bold text-gray-900">₹{emiAmount.toLocaleString()}</p>
            </div>
          </div>
          <p className="text-xs text-gray-500">For {tenure} months tenure</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="bg-purple-100 rounded-lg p-3">
              <DocumentTextIcon className="h-6 w-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Processing Fee</p>
              <p className="text-2xl font-bold text-gray-900">₹{processingFee.toLocaleString()}</p>
            </div>
          </div>
          <p className="text-xs text-gray-500">One-time charge (1%)</p>
        </div>
      </div>

      {/* Tenure Selection */}
     {/* <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
          <CalendarIcon className="h-6 w-6 text-gray-700" />
          Select Your Repayment Tenure
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {tenureOptions.map((months) => {
            const emi = calculateEMI(amount, interestRate, months);
            const total = emi * months;
            const interest = total - amount;
            
            return (
              <button
                key={months}
                onClick={() => setSelectedTenure(months)}
                className={`p-4 rounded-xl border-2 transition-all ${
                  selectedTenure === months
                    ? 'border-yellow-500 bg-yellow-50 shadow-md'
                    : 'border-gray-200 hover:border-gray-300 hover:shadow-sm'
                }`}
              >
                <div className="text-center">
                  <p className="text-2xl font-bold text-gray-900">{months}</p>
                  <p className="text-xs text-gray-600 mb-2">months</p>
                  <div className="border-t pt-2">
                    <p className="text-sm font-semibold text-gray-900">₹{emi.toLocaleString()}</p>
                    <p className="text-xs text-gray-500">per month</p>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Interest: ₹{interest.toLocaleString()}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div> */}

      {/* Loan Summary */}
      <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Loan Summary</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Principal Amount</span>
              <span className="font-semibold text-gray-900">₹{amount.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Total Interest</span>
              <span className="font-semibold text-gray-900">₹{totalInterest.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Processing Fee</span>
              <span className="font-semibold text-gray-900">₹{processingFee.toLocaleString()}</span>
            </div>
            <div className="border-t pt-3 flex justify-between">
              <span className="text-lg font-bold text-gray-900">Total Payable</span>
              <span className="text-lg font-bold text-gray-900">₹{(amount +totalInterest+ processingFee).toLocaleString()}</span>
            </div>
          </div>
          <div className="bg-white rounded-lg p-4">
            <h3 className="font-semibold text-gray-900 mb-3">Payment Breakdown</h3>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">First EMI Due</span>
                <span className="font-semibold text-gray-900">
                  {emiSchedule[0]?.dueDate ? new Date(emiSchedule[0].dueDate).toLocaleDateString() : '-'}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Last EMI Due</span>
                <span className="font-semibold text-gray-900">
                  {emiSchedule[selectedTenure - 1]?.dueDate ? 
                    new Date(emiSchedule[selectedTenure - 1].dueDate).toLocaleDateString() : '-'}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Total EMIs</span>
                <span className="font-semibold text-gray-900">{tenure}</span>
              </div>
            </div>
          </div>
        </div>
      </div>


      
      {/* Remaining Balance Summary */}
      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl shadow-md border border-blue-200 p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
          <BanknotesIcon className="h-6 w-6 text-blue-600" />
          Remaining Balance Summary
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Remaining Principal */}
          <div className="bg-white rounded-lg shadow-sm p-5 border-l-4 border-blue-500">
            <p className="text-sm text-gray-600 mb-1">Remaining Principal</p>
            <p className="text-2xl font-bold text-blue-600">₹{remainingBalance.toLocaleString()}</p>
            <p className="text-xs text-gray-500 mt-1">Principal left to pay</p>
          </div>

          {/* Months Left */}
          <div className="bg-white rounded-lg shadow-sm p-5 border-l-4 border-purple-500">
            <p className="text-sm text-gray-600 mb-1">Months Remaining</p>
            <p className="text-2xl font-bold text-purple-600">{remainingMonths}</p>
            <p className="text-xs text-gray-500 mt-1">Out of {tenure} months</p>
          </div>

          {/* Remaining Interest */}
          <div className="bg-white rounded-lg shadow-sm p-5 border-l-4 border-orange-500">
            <p className="text-sm text-gray-600 mb-1">Interest Left</p>
            <p className="text-2xl font-bold text-orange-600">₹{Math.round(calculatedRemainingInterest).toLocaleString()}</p>
            <p className="text-xs text-gray-500 mt-1">Interest on remaining EMIs</p>
          </div>

          {/* Total Remaining Payable */}
          <div className="bg-white rounded-lg shadow-sm p-5 border-l-4 border-green-500">
            <p className="text-sm text-gray-600 mb-1">Total Remaining</p>
            <p className="text-2xl font-bold text-green-600">₹{remainingTotalPayable.toLocaleString()}</p>
            <p className="text-xs text-gray-500 mt-1">Total amount left to pay</p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-6">
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>Payment Progress</span>
            <span>{paidMonths} of {tenure} EMIs paid ({Math.round((paidMonths / tenure) * 100)}%)</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
            <div 
              className="bg-gradient-to-r from-blue-500 to-green-500 h-3 rounded-full transition-all duration-500"
              style={{ width: `${(paidMonths / tenure) * 100}%` }}
            ></div>
          </div>
        </div>
      </div>


      {/* EMI Schedule */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
          <DocumentTextIcon className="h-6 w-6 text-gray-700" />
          EMI Payment Schedule
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b-2 border-gray-200">
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Month</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Due Date</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">EMI Amount</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Principal</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Interest</th>
                <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700">Status</th>
              </tr>
            </thead>
            <tbody>
              {emiSchedule.map((emi, index) => (
                <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4 text-sm font-medium text-gray-900">{emi.month}</td>
                  <td className="py-3 px-4 text-sm text-gray-600">
                    {new Date(emi.dueDate).toLocaleDateString('en-US', { 
                      month: 'short', 
                      day: 'numeric', 
                      year: 'numeric' 
                    })}
                  </td>
                  <td className="py-3 px-4 text-sm font-semibold text-gray-900 text-right">
                    ₹{emi.amount.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-600 text-right">
                    ₹{emi.principal.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-600 text-right">
                    ₹{emi.interest.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${
                      emi.status === 'paid' 
                        ? 'bg-green-100 text-green-800'
                        : emi.status === 'pending'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-gray-100 text-gray-600'
                    }`}>
                      {emi.status === 'paid' && <CheckCircleIcon className="h-3 w-3" />}
                      {emi.status === 'pending' && <ClockIcon className="h-3 w-3" />}
                      {emi.status.charAt(0).toUpperCase() + emi.status.slice(1)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Payment Options */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
          <CreditCardIcon className="h-6 w-6 text-gray-700" />
          Payment Options
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Online Payment */}
          <div className="border-2 border-gray-200 rounded-xl p-6 hover:border-yellow-500 hover:shadow-md transition-all cursor-pointer group">
            <div className="flex items-start justify-between mb-4">
              <div className="bg-gradient-to-br from-blue-100 to-blue-200 rounded-lg p-3">
                <CreditCardIcon className="h-8 w-8 text-blue-600" />
              </div>
              <span className="bg-green-100 text-green-800 text-xs font-semibold px-2 py-1 rounded">
                Recommended
              </span>
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Online Payment</h3>
            <p className="text-sm text-gray-600 mb-4">
              Pay securely using UPI, Credit/Debit Card, Net Banking, or Wallet
            </p>
            <ul className="space-y-2 mb-4">
              <li className="flex items-center gap-2 text-sm text-gray-600">
                <CheckCircleIcon className="h-4 w-4 text-green-600" />
                Instant confirmation
              </li>
              <li className="flex items-center gap-2 text-sm text-gray-600">
                <CheckCircleIcon className="h-4 w-4 text-green-600" />
                No processing fee
              </li>
              <li className="flex items-center gap-2 text-sm text-gray-600">
                <CheckCircleIcon className="h-4 w-4 text-green-600" />
                Secure & encrypted
              </li>
            </ul>
            <button 
              onClick={() => navigate('/customer/payment', { 
                state: { 
                  loanId, 
                  amount: emiAmount, 
                  emiMonth: nextUnpaidMonth 
                } 
              })}
              className="w-full bg-gradient-to-r from-yellow-500 to-yellow-600 text-white font-semibold py-3 rounded-lg hover:from-yellow-600 hover:to-yellow-700 transition-all flex items-center justify-center gap-2 group-hover:shadow-lg"
            >
              Pay EMI Month {nextUnpaidMonth}
              <ArrowRightIcon className="h-4 w-4" />
            </button>
          </div>

         
           
        </div>
      </div>

    </div>
  );
}
