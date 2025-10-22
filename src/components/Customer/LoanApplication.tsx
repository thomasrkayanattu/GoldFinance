import { useState, useEffect } from 'react';
import { calculateEMI } from '../../utils/goldPrice';
import {
  CurrencyDollarIcon,
  CalculatorIcon,
  DocumentCheckIcon,
} from '@heroicons/react/24/outline';

interface LoanApplicationProps {
  goldData: any;
  onSubmit: (loanData: any) => void;
}

export default function  LoanApplication({ goldData, onSubmit }: LoanApplicationProps) {
  const [loanAmount, setLoanAmount] = useState(goldData.totalValue);
  const [tenure, setTenure] = useState(12);
  const [interestRate] = useState(12);
  const [purpose, setPurpose] = useState('');
  const [emiAmount, setEmiAmount] = useState(0);

  useEffect(() => {
    const emi = calculateEMI(loanAmount, interestRate, tenure);
    setEmiAmount(emi);
  }, [loanAmount, tenure, interestRate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    console.log('🔵 LoanApplication - Preparing loan data');
    console.log('Gold data received:', goldData);
    console.log('Gold items:', goldData.items);
    if (goldData.items) {
      goldData.items.forEach((item: any, idx: number) => {
        console.log(`  Item ${idx + 1}:`, {
          type: item.type,
          photoCount: item.photos?.length || 0,
          hasPhotos: !!(item.photos && item.photos.length > 0)
        });
      });
    }
    
    const loanData = {
      goldItems: goldData.items,
      loanAmount,
      tenure,
      interestRate,
      emiAmount,
      purpose,
      applicationDate: new Date().toISOString(),
      status: 'pending',
    };
    
    console.log('🟢 LoanApplication - Submitting loan data');
    console.log('Total gold items:', loanData.goldItems?.length || 0);
    console.log('First item photos:', loanData.goldItems?.[0]?.photos?.length || 0);
    
    onSubmit(loanData);
  };

  const maxLoanAmount = goldData.totalValue;
  const totalPayable = emiAmount * tenure;
  const totalInterest = totalPayable - loanAmount;

  const loanSchemes = [
    {
      name: 'Quick Loan',
      maxAmount: 100000,
      interestRate: 12,
      maxTenure: 12,
      processingFee: 1,
      features: ['Quick approval', 'Minimal documentation', 'Flexible repayment'],
    },
    {
      name: 'Premium Loan',
      maxAmount: 500000,
      interestRate: 10,
      maxTenure: 24,
      processingFee: 0.5,
      features: ['Lower interest rate', 'Higher loan amount', 'Extended tenure'],
    },
    {
      name: 'Business Loan',
      maxAmount: 1000000,
      interestRate: 11,
      maxTenure: 36,
      processingFee: 1.5,
      features: ['Business purpose', 'Competitive rates', 'Long tenure'],
    },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="text-center">
        <CurrencyDollarIcon className="mx-auto h-16 w-16 text-yellow-600 mb-4" />
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Apply for Gold Loan</h1>
        <p className="text-gray-600">Choose your loan terms and submit your application</p>
      </div>

      {/* Loan Schemes */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {loanSchemes.map((scheme, index) => (
          <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-lg transition-shadow">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">{scheme.name}</h3>
            <div className="space-y-2 mb-4">
              <p className="text-sm text-gray-600">Max Amount: ₹{scheme.maxAmount.toLocaleString()}</p>
              <p className="text-sm text-gray-600">Interest Rate: {scheme.interestRate}% p.a.</p>
              <p className="text-sm text-gray-600">Max Tenure: {scheme.maxTenure} months</p>
              <p className="text-sm text-gray-600">Processing Fee: {scheme.processingFee}%</p>
            </div>
            <ul className="space-y-1">
              {scheme.features.map((feature, idx) => (
                <li key={idx} className="text-xs text-gray-500 flex items-center">
                  <span className="w-1.5 h-1.5 bg-yellow-400 rounded-full mr-2"></span>
                  {feature}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Loan Details */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Loan Details</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Loan Amount (₹)
              </label>
              <div className="relative">
                <input
                  type="number"
                  value={loanAmount}
                  onChange={(e) => setLoanAmount(Math.min(parseInt(e.target.value) || 0, maxLoanAmount))}
                  max={maxLoanAmount}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                  required
                />
                <div className="mt-1 text-xs text-gray-500">
                  Maximum: ₹{maxLoanAmount.toLocaleString()}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Loan Tenure (Months)
              </label>
              <select
                value={tenure}
                onChange={(e) => setTenure(parseInt(e.target.value))}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                required
              >
                {[6, 12, 18, 24, 30, 36].map(months => (
                  <option key={months} value={months}>{months} months</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Purpose of Loan
              </label>
              <select
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                required
              >
                <option value="">Select Purpose</option>
                <option value="personal">Personal Use</option>
                <option value="business">Business</option>
                <option value="education">Education</option>
                <option value="medical">Medical Emergency</option>
                <option value="home">Home Improvement</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Interest Rate
              </label>
              <div className="px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg">
                <span className="text-gray-900 font-medium">{interestRate}% per annum</span>
              </div>
            </div>
          </div>
        </div>

        {/* EMI Calculator */}
        <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl p-6 border border-blue-200">
          <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
            <CalculatorIcon className="w-6 h-6 mr-2 text-blue-600" />
            EMI Calculation
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white rounded-lg p-4 text-center">
              <p className="text-sm text-gray-600">Monthly EMI</p>
              <p className="text-2xl font-bold text-blue-600">₹{emiAmount.toLocaleString()}</p>
            </div>
            <div className="bg-white rounded-lg p-4 text-center">
              <p className="text-sm text-gray-600">Total Payable</p>
              <p className="text-2xl font-bold text-gray-900">₹{totalPayable.toLocaleString()}</p>
            </div>
            <div className="bg-white rounded-lg p-4 text-center">
              <p className="text-sm text-gray-600">Total Interest</p>
              <p className="text-2xl font-bold text-red-600">₹{totalInterest.toLocaleString()}</p>
            </div>
            <div className="bg-white rounded-lg p-4 text-center">
              <p className="text-sm text-gray-600">Processing Fee</p>
              <p className="text-2xl font-bold text-yellow-600">₹{Math.round(loanAmount * 0.01).toLocaleString()}</p>
            </div>
          </div>

          {/* EMI Schedule Preview */}
          <div className="mt-6">
            <h4 className="font-semibold text-gray-900 mb-3">EMI Schedule (First 6 months)</h4>
            <div className="bg-white rounded-lg overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left">Month</th>
                    <th className="px-4 py-2 text-left">EMI Amount</th>
                    <th className="px-4 py-2 text-left">Principal</th>
                    <th className="px-4 py-2 text-left">Interest</th>
                    <th className="px-4 py-2 text-left">Balance</th>
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: Math.min(6, tenure) }, (_, i) => {
                    const monthlyInterest = (loanAmount * interestRate) / (12 * 100);
                    const principal = emiAmount - monthlyInterest;
                    const balance = loanAmount - (principal * (i + 1));
                    
                    return (
                      <tr key={i} className="border-t">
                        <td className="px-4 py-2">{i + 1}</td>
                        <td className="px-4 py-2">₹{emiAmount.toLocaleString()}</td>
                        <td className="px-4 py-2">₹{Math.round(principal).toLocaleString()}</td>
                        <td className="px-4 py-2">₹{Math.round(monthlyInterest).toLocaleString()}</td>
                        <td className="px-4 py-2">₹{Math.max(0, Math.round(balance)).toLocaleString()}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Gold Items Summary */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">Pledged Gold Items</h3>
          <div className="space-y-3">
            {goldData.items.map((item: any, index: number) => (
              <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">{item.type}</p>
                  <p className="text-sm text-gray-600">{item.weight}g • {item.purity}K • {item.images.length} images</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">
                    ₹{Math.round((parseFloat(item.weight) * parseFloat(item.purity) / 24 * goldData.goldPrice * 0.75)).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Terms and Conditions */}
        <div className="bg-yellow-50 rounded-xl p-6 border border-yellow-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Terms and Conditions</h3>
          <div className="space-y-2 text-sm text-gray-700">
            <p>• Gold items will be securely stored in our vault during the loan tenure</p>
            <p>• EMI payments must be made on or before the due date to avoid penalties</p>
            <p>• Late payment charges: 2% per month on overdue amount</p>
            <p>• Gold can be redeemed upon full loan repayment</p>
            <p>• In case of default, gold may be auctioned after due notice</p>
            <p>• Processing fee is non-refundable</p>
          </div>
          <label className="flex items-center mt-4">
            <input type="checkbox" className="mr-2" required />
            <span className="text-sm text-gray-700">I agree to the terms and conditions</span>
          </label>
        </div>

        <div className="flex justify-center">
          <button
            type="submit"
            className="px-8 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white font-semibold rounded-lg hover:from-green-600 hover:to-green-700 transition-all duration-300 transform hover:scale-[1.02]"
          >
            <DocumentCheckIcon className="w-5 h-5 inline mr-2" />
            Submit Loan Application
          </button>
        </div>
      </form>
    </div>
  );
}