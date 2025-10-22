import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  CreditCardIcon,
  ShieldCheckIcon,
  XMarkIcon,
  CheckCircleIcon,
  BanknotesIcon,
  DevicePhoneMobileIcon,
  BuildingLibraryIcon,
  WalletIcon,
} from '@heroicons/react/24/outline';

type PaymentMethod = 'upi' | 'card' | 'netbanking' | 'wallet';

export default function Payment() {
  const navigate = useNavigate();
  const location = useLocation();
  const { loanId, amount, emiMonth } = location.state || {};

  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>('upi');
  const [isProcessing, setIsProcessing] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);
  const [paymentDetails, setPaymentDetails] = useState({
    transactionId: '',
    timestamp: '',
    method: '',
  });
  const [isAlreadyPaid, setIsAlreadyPaid] = useState(false);
  const [nextUnpaidMonth, setNextUnpaidMonth] = useState<number | null>(null);

  // Form states
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [selectedBank, setSelectedBank] = useState('');
  const [selectedWallet, setSelectedWallet] = useState('');

  useEffect(() => {
    if (!loanId || !amount) {
      navigate('/customer/my-loans');
      return;
    }

    // Check if current EMI month is already paid
    const checkPaymentStatus = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`http://localhost:5000/api/loans/${loanId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.ok) {
          const loanData = await response.json();
          const isPaid = loanData.payments?.some((p: any) => p.emiMonth === emiMonth);
          
          if (isPaid) {
            setIsAlreadyPaid(true);
            // Find next unpaid month
            const tenure = loanData.tenure || 12;
            let nextMonth = null;
            for (let i = 1; i <= tenure; i++) {
              if (!loanData.payments?.some((p: any) => p.emiMonth === i)) {
                nextMonth = i;
                break;
              }
            }
            setNextUnpaidMonth(nextMonth);
          }
        }
      } catch (error) {
        console.error('Error checking payment status:', error);
      }
    };

    checkPaymentStatus();
  }, [loanId, amount, emiMonth, navigate]);

  const handlePayment = async () => {
    setIsProcessing(true);

    // Simulate payment processing
    await new Promise((resolve) => setTimeout(resolve, 2000));

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/loans/payment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          loanId,
          amount,
          emiMonth,
          paymentMethod: selectedMethod,
        }),
      });

      if (response.ok) {
        await response.json();
        
        // Generate transaction details
        const transactionId = `TXN${Date.now()}${Math.floor(Math.random() * 1000)}`;
        const timestamp = new Date().toISOString();

        setPaymentDetails({
          transactionId,
          timestamp,
          method: selectedMethod.toUpperCase(),
        });

        setShowReceipt(true);
      } else {
        alert('Payment failed. Please try again.');
      }
    } catch (error) {
      console.error('Payment error:', error);
      alert('Payment failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleClose = () => {
    navigate('/customer/my-loans');
  };

  const handleReceiptClose = () => {
    setShowReceipt(false);
    navigate('/customer/my-loans');
  };

  const handlePayNextMonth = () => {
    if (nextUnpaidMonth) {
      navigate('/customer/payment', { 
        state: { 
          loanId, 
          amount, 
          emiMonth: nextUnpaidMonth 
        } 
      });
      // Reset state
      setIsAlreadyPaid(false);
      setNextUnpaidMonth(null);
    }
  };

  // Show "Already Paid" screen
  if (isAlreadyPaid) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
          {/* Already Paid Header */}
          <div className="bg-gradient-to-r from-green-500 to-green-600 p-6 text-white text-center">
            <CheckCircleIcon className="h-16 w-16 mx-auto mb-3" />
            <h2 className="text-2xl font-bold mb-1">Payment Already Done!</h2>
            <p className="text-green-100 text-sm">This EMI has already been paid</p>
          </div>

          {/* Details */}
          <div className="p-6 space-y-4">
            <div className="text-center pb-4 border-b border-gray-200">
              <p className="text-sm text-gray-600 mb-1">EMI Month</p>
              <p className="text-3xl font-bold text-gray-900">Month {emiMonth}</p>
              <p className="text-sm text-green-600 font-semibold mt-2">✓ Paid</p>
            </div>

            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <p className="text-sm text-green-800 text-center">
                ✅ This EMI payment has already been completed
              </p>
            </div>

            {nextUnpaidMonth ? (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-800 text-center mb-3">
                  Your next unpaid EMI is <strong>Month {nextUnpaidMonth}</strong>
                </p>
                <button
                  onClick={handlePayNextMonth}
                  className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold py-3 rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all flex items-center justify-center gap-2"
                >
                  <BanknotesIcon className="h-5 w-5" />
                  Pay Month {nextUnpaidMonth}
                </button>
              </div>
            ) : (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <p className="text-sm text-yellow-800 text-center">
                  🎉 All EMIs have been paid! Your loan is fully settled.
                </p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3 mt-6">
              <button
                onClick={handleClose}
                className="flex-1 px-4 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
              >
                Go Back
              </button>
              <button
                onClick={() => navigate('/customer/loan-details')}
                className="flex-1 px-4 py-3 bg-gradient-to-r from-yellow-500 to-yellow-600 text-white rounded-lg hover:from-yellow-600 hover:to-yellow-700 transition-all font-medium"
              >
                View Loan Details
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (showReceipt) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
          {/* Success Header */}
          <div className="bg-gradient-to-r from-green-500 to-green-600 p-6 text-white text-center">
            <CheckCircleIcon className="h-16 w-16 mx-auto mb-3" />
            <h2 className="text-2xl font-bold mb-1">Payment Successful!</h2>
            <p className="text-green-100 text-sm">Your payment has been processed</p>
          </div>

          {/* Receipt Details */}
          <div className="p-6 space-y-4">
            <div className="text-center pb-4 border-b border-gray-200">
              <p className="text-sm text-gray-600 mb-1">Amount Paid</p>
              <p className="text-3xl font-bold text-gray-900">₹{amount.toLocaleString()}</p>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-gray-600">Transaction ID</span>
                <span className="font-semibold text-gray-900">{paymentDetails.transactionId}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-gray-600">Date & Time</span>
                <span className="font-semibold text-gray-900">
                  {new Date(paymentDetails.timestamp).toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-gray-600">Payment Method</span>
                <span className="font-semibold text-gray-900">{paymentDetails.method}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-gray-600">EMI Month</span>
                <span className="font-semibold text-gray-900">Month {emiMonth}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-gray-600">Status</span>
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-semibold">
                  <CheckCircleIcon className="h-4 w-4" />
                  Success
                </span>
              </div>
            </div>

            {/* Success Message */}
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mt-4">
              <p className="text-sm text-green-800 text-center">
                ✅ Your loan principal has been updated with this payment
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => window.print()}
                className="flex-1 px-4 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
              >
                Print Receipt
              </button>
              <button
                onClick={handleReceiptClose}
                className="flex-1 px-4 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 transition-all font-medium"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-6 text-white relative">
          <button
            onClick={handleClose}
            className="absolute top-4 right-4 p-2 hover:bg-white/20 rounded-full transition-colors"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-white/20 p-3 rounded-lg">
              <ShieldCheckIcon className="h-8 w-8" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Secure Payment</h2>
              <p className="text-blue-100 text-sm">Powered by GoldLoan Payment Gateway</p>
            </div>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
            <p className="text-sm text-blue-100 mb-1">Amount to Pay</p>
            <p className="text-3xl font-bold">₹{amount.toLocaleString()}</p>
            <p className="text-sm text-blue-100 mt-1">EMI Month {emiMonth}</p>
          </div>
        </div>

        <div className="p-6">
          {/* Payment Methods */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Select Payment Method</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <button
                onClick={() => setSelectedMethod('upi')}
                className={`p-4 rounded-xl border-2 transition-all ${
                  selectedMethod === 'upi'
                    ? 'border-blue-500 bg-blue-50 shadow-md'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <DevicePhoneMobileIcon className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                <p className="text-sm font-semibold text-gray-900">UPI</p>
              </button>
              <button
                onClick={() => setSelectedMethod('card')}
                className={`p-4 rounded-xl border-2 transition-all ${
                  selectedMethod === 'card'
                    ? 'border-blue-500 bg-blue-50 shadow-md'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <CreditCardIcon className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                <p className="text-sm font-semibold text-gray-900">Card</p>
              </button>
              <button
                onClick={() => setSelectedMethod('netbanking')}
                className={`p-4 rounded-xl border-2 transition-all ${
                  selectedMethod === 'netbanking'
                    ? 'border-blue-500 bg-blue-50 shadow-md'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <BuildingLibraryIcon className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                <p className="text-sm font-semibold text-gray-900">Net Banking</p>
              </button>
              <button
                onClick={() => setSelectedMethod('wallet')}
                className={`p-4 rounded-xl border-2 transition-all ${
                  selectedMethod === 'wallet'
                    ? 'border-blue-500 bg-blue-50 shadow-md'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <WalletIcon className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                <p className="text-sm font-semibold text-gray-900">Wallet</p>
              </button>
            </div>
          </div>

          {/* Payment Form */}
          <div className="bg-gray-50 rounded-xl p-6 mb-6">
            {selectedMethod === 'upi' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Enter UPI ID
                </label>
                <input
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="example@upi"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <p className="text-xs text-gray-500 mt-2">
                  Enter your UPI ID (e.g., yourname@paytm, yourname@gpay)
                </p>
              </div>
            )}

            {selectedMethod === 'card' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Card Number
                  </label>
                  <input
                    type="text"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    placeholder="1234 5678 9012 3456"
                    maxLength={19}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Cardholder Name
                  </label>
                  <input
                    type="text"
                    value={cardName}
                    onChange={(e) => setCardName(e.target.value)}
                    placeholder="Name on card"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Expiry Date
                    </label>
                    <input
                      type="text"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      placeholder="MM/YY"
                      maxLength={5}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      CVV
                    </label>
                    <input
                      type="password"
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value)}
                      placeholder="123"
                      maxLength={3}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>
            )}

            {selectedMethod === 'netbanking' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Your Bank
                </label>
                <select
                  value={selectedBank}
                  onChange={(e) => setSelectedBank(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Choose a bank</option>
                  <option value="sbi">State Bank of India</option>
                  <option value="hdfc">HDFC Bank</option>
                  <option value="icici">ICICI Bank</option>
                  <option value="axis">Axis Bank</option>
                  <option value="kotak">Kotak Mahindra Bank</option>
                  <option value="pnb">Punjab National Bank</option>
                </select>
              </div>
            )}

            {selectedMethod === 'wallet' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Wallet
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {['Paytm', 'PhonePe', 'Google Pay', 'Amazon Pay'].map((wallet) => (
                    <button
                      key={wallet}
                      onClick={() => setSelectedWallet(wallet)}
                      className={`p-4 rounded-lg border-2 transition-all ${
                        selectedWallet === wallet
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <p className="font-semibold text-gray-900">{wallet}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Security Info */}
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
            <div className="flex items-start gap-3">
              <ShieldCheckIcon className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-green-900">Secure Payment</p>
                <p className="text-xs text-green-700 mt-1">
                  Your payment information is encrypted and secure. We never store your card details.
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <button
              onClick={handleClose}
              className="flex-1 px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
            >
              Cancel
            </button>
            <button
              onClick={handlePayment}
              disabled={isProcessing}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isProcessing ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  Processing...
                </>
              ) : (
                <>
                  <BanknotesIcon className="h-5 w-5" />
                  Pay ₹{amount.toLocaleString()}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
