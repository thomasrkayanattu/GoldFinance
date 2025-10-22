import { useState, useEffect } from 'react';
import {
  ClockIcon,
  CheckCircleIcon,
  CalendarIcon,
  MapPinIcon,
} from '@heroicons/react/24/outline';

interface LoanStatusProps {
  loanData: any;
}

export default function LoanStatus({ loanData }: LoanStatusProps) {
  const [currentStatus, setCurrentStatus] = useState('pending');
  const [appointmentDate, setAppointmentDate] = useState<string | null>(null);
  const [appointmentLocation, setAppointmentLocation] = useState<string | null>(null);

  // Simulate status updates
  useEffect(() => {
    const statusFlow = ['pending', 'kyc_verified', 'gold_verified', 'approved', 'appointment_scheduled'];
    let currentIndex = 0;

    const interval = setInterval(() => {
      if (currentIndex < statusFlow.length - 1) {
        currentIndex++;
        setCurrentStatus(statusFlow[currentIndex]);
        
        if (statusFlow[currentIndex] === 'appointment_scheduled') {
          // Set appointment 3 days from now
          const appointmentDate = new Date();
          appointmentDate.setDate(appointmentDate.getDate() + 3);
          setAppointmentDate(appointmentDate.toISOString().split('T')[0]);
          setAppointmentLocation('GoldFinance Branch - MG Road, Bangalore');
        }
      } else {
        clearInterval(interval);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const statusSteps = [
    {
      id: 'pending',
      name: 'Application Submitted',
      description: 'Your loan application has been received',
      icon: ClockIcon,
      color: 'text-blue-600 bg-blue-100',
    },
    {
      id: 'kyc_verified',
      name: 'KYC Verified',
      description: 'Your documents have been verified',
      icon: CheckCircleIcon,
      color: 'text-green-600 bg-green-100',
    },
    {
      id: 'gold_verified',
      name: 'Gold Verified',
      description: 'Your gold items have been verified',
      icon: CheckCircleIcon,
      color: 'text-green-600 bg-green-100',
    },
    {
      id: 'approved',
      name: 'Loan Approved',
      description: 'Your loan has been approved by admin',
      icon: CheckCircleIcon,
      color: 'text-green-600 bg-green-100',
    },
    {
      id: 'appointment_scheduled',
      name: 'Appointment Scheduled',
      description: 'Visit our branch to submit gold and receive funds',
      icon: CalendarIcon,
      color: 'text-yellow-600 bg-yellow-100',
    },
  ];

  const getStepStatus = (stepId: string) => {
    const currentIndex = statusSteps.findIndex(step => step.id === currentStatus);
    const stepIndex = statusSteps.findIndex(step => step.id === stepId);
    
    if (stepIndex < currentIndex) return 'completed';
    if (stepIndex === currentIndex) return 'current';
    return 'pending';
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Loan Application Status</h1>
        <p className="text-gray-600">Track your loan application progress</p>
      </div>

      {/* Loan Summary */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Loan Summary</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600">Loan Amount</p>
            <p className="text-xl font-bold text-gray-900">₹{loanData.loanAmount.toLocaleString()}</p>
          </div>
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600">Tenure</p>
            <p className="text-xl font-bold text-gray-900">{loanData.tenure} months</p>
          </div>
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600">Interest Rate</p>
            <p className="text-xl font-bold text-gray-900">{loanData.interestRate}% p.a.</p>
          </div>
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600">Monthly EMI</p>
            <p className="text-xl font-bold text-gray-900">₹{loanData.emiAmount.toLocaleString()}</p>
          </div>
        </div>
      </div>

      {/* Status Timeline */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Application Progress</h2>
        <div className="space-y-6">
          {statusSteps.map((step, index) => {
            const status = getStepStatus(step.id);
            return (
              <div key={step.id} className="flex items-start">
                <div className="flex-shrink-0">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    status === 'completed' ? 'bg-green-100' :
                    status === 'current' ? step.color :
                    'bg-gray-100'
                  }`}>
                    <step.icon className={`w-5 h-5 ${
                      status === 'completed' ? 'text-green-600' :
                      status === 'current' ? step.color.split(' ')[0] :
                      'text-gray-400'
                    }`} />
                  </div>
                </div>
                <div className="ml-4 flex-1">
                  <div className="flex items-center">
                    <h3 className={`text-sm font-medium ${
                      status === 'completed' || status === 'current' ? 'text-gray-900' : 'text-gray-500'
                    }`}>
                      {step.name}
                    </h3>
                    {status === 'completed' && (
                      <CheckCircleIcon className="ml-2 w-4 h-4 text-green-600" />
                    )}
                    {status === 'current' && (
                      <div className="ml-2 w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></div>
                    )}
                  </div>
                  <p className={`text-sm ${
                    status === 'completed' || status === 'current' ? 'text-gray-600' : 'text-gray-400'
                  }`}>
                    {step.description}
                  </p>
                  {status === 'current' && step.id === 'pending' && (
                    <div className="mt-2 p-3 bg-blue-50 rounded-lg">
                      <p className="text-sm text-blue-800">
                        <ClockIcon className="w-4 h-4 inline mr-1" />
                        Estimated processing time: 2-3 business days
                      </p>
                    </div>
                  )}
                </div>
                {index < statusSteps.length - 1 && (
                  <div className={`absolute left-5 mt-10 w-0.5 h-6 ${
                    status === 'completed' ? 'bg-green-200' : 'bg-gray-200'
                  }`} style={{ marginLeft: '-1px' }}></div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Appointment Details */}
      {currentStatus === 'appointment_scheduled' && appointmentDate && (
        <div className="bg-gradient-to-r from-yellow-50 to-yellow-100 rounded-xl p-6 border border-yellow-200">
          <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
            <CalendarIcon className="w-6 h-6 mr-2 text-yellow-600" />
            Appointment Scheduled
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg p-4">
              <h3 className="font-semibold text-gray-900 mb-2">Date & Time</h3>
              <p className="text-gray-700">{new Date(appointmentDate).toLocaleDateString('en-IN', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}</p>
              <p className="text-gray-700">10:00 AM - 11:00 AM</p>
            </div>
            <div className="bg-white rounded-lg p-4">
              <h3 className="font-semibold text-gray-900 mb-2">Location</h3>
              <p className="text-gray-700 flex items-start">
                <MapPinIcon className="w-4 h-4 mr-1 mt-0.5 text-gray-500" />
                {appointmentLocation}
              </p>
            </div>
          </div>
          <div className="mt-4 p-4 bg-white rounded-lg">
            <h3 className="font-semibold text-gray-900 mb-2">What to bring:</h3>
            <ul className="space-y-1 text-sm text-gray-700">
              <li>• Original gold items for verification</li>
              <li>• Original KYC documents (PAN, Aadhaar)</li>
              <li>• Bank account details for loan disbursement</li>
              <li>• This appointment confirmation</li>
            </ul>
          </div>
          <div className="mt-4 flex space-x-4">
            <button className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors">
              Confirm Appointment
            </button>
            <button className="px-4 py-2 border border-yellow-600 text-yellow-600 rounded-lg hover:bg-yellow-50 transition-colors">
              Reschedule
            </button>
          </div>
        </div>
      )}

      {/* Next Steps */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Next Steps</h2>
        {currentStatus === 'pending' && (
          <div className="space-y-3">
            <p className="text-gray-700">Your application is being reviewed by our team. You will be notified once the review is complete.</p>
            <div className="flex items-center text-sm text-blue-600">
              <ClockIcon className="w-4 h-4 mr-1" />
              Expected completion: 2-3 business days
            </div>
          </div>
        )}
        {currentStatus === 'appointment_scheduled' && (
          <div className="space-y-3">
            <p className="text-gray-700">Please visit our branch on the scheduled date with your gold items and documents.</p>
            <p className="text-gray-700">After verification, your loan amount will be disbursed immediately.</p>
          </div>
        )}
      </div>
    </div>
  );
}