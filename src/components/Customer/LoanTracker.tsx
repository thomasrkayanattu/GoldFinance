import { CheckCircleIcon, ClockIcon, XCircleIcon, CalendarIcon } from '@heroicons/react/24/outline';

interface LoanTrackerProps {
  status: 'pending' | 'approved' | 'rejected' | 'completed';
  createdAt: string;
  appointmentDetails?: {
    date: string;
    time: string;
    location: string;
    instructions?: string;
  };
  rejectionReason?: string;
}

export default function LoanTracker({ status, createdAt, appointmentDetails, rejectionReason }: LoanTrackerProps) {
  const steps = [
    {
      id: 1,
      name: 'Application Submitted',
      description: 'Your loan application has been received',
      status: 'completed',
      date: new Date(createdAt).toLocaleDateString(),
    },
    {
      id: 2,
      name: 'Under Review',
      description: 'Staff is reviewing your application',
      status: status === 'pending' ? 'current' : 'completed',
      date: status === 'pending' ? 'In Progress' : undefined,
    },
    {
      id: 3,
      name: status === 'rejected' ? 'Application Rejected' : 'Loan Approved',
      description: status === 'rejected' 
        ? 'Your application was not approved' 
        : status === 'approved' || status === 'completed'
        ? 'Your loan has been approved!'
        : 'Awaiting approval decision',
      status: status === 'approved' || status === 'completed' ? 'completed' : status === 'rejected' ? 'rejected' : 'upcoming',
      date: status !== 'pending' ? 'Completed' : undefined,
    },
  ];

  if ((status === 'approved' || status === 'completed') && appointmentDetails) {
    steps.push({
      id: 4,
      name: status === 'completed' ? 'Gold Verified ✓' : 'Gold Submission',
      description: status === 'completed' ? 'Gold items verified and loan activated' : 'Visit branch to submit gold items',
      status: status === 'completed' ? 'completed' : 'upcoming',
      date: new Date(appointmentDetails.date).toLocaleDateString(),
    });
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">Application Progress</h3>
      
      <div className="space-y-8">
        {steps.map((step, stepIdx) => (
          <div key={step.id} className="relative">
            {/* Connector Line */}
            {stepIdx !== steps.length - 1 && (
              <div
                className={`absolute left-4 top-10 -bottom-8 w-0.5 ${
                  step.status === 'completed' || step.status === 'current'
                    ? 'bg-yellow-600'
                    : step.status === 'rejected'
                    ? 'bg-red-300'
                    : 'bg-gray-300'
                }`}
              />
            )}

            <div className="flex items-start gap-4">
              {/* Icon */}
              <div
                className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                  step.status === 'completed'
                    ? 'bg-green-100'
                    : step.status === 'current'
                    ? 'bg-yellow-100'
                    : step.status === 'rejected'
                    ? 'bg-red-100'
                    : 'bg-gray-100'
                }`}
              >
                {step.status === 'completed' && (
                  <CheckCircleIcon className="h-5 w-5 text-green-600" />
                )}
                {step.status === 'current' && (
                  <ClockIcon className="h-5 w-5 text-yellow-600" />
                )}
                {step.status === 'rejected' && (
                  <XCircleIcon className="h-5 w-5 text-red-600" />
                )}
                {step.status === 'upcoming' && (
                  <CalendarIcon className="h-5 w-5 text-gray-400" />
                )}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <h4
                    className={`text-sm font-semibold ${
                      step.status === 'completed' || step.status === 'current'
                        ? 'text-gray-900'
                        : step.status === 'rejected'
                        ? 'text-red-900'
                        : 'text-gray-500'
                    }`}
                  >
                    {step.name}
                  </h4>
                  {step.date && (
                    <span className="text-xs text-gray-500">{step.date}</span>
                  )}
                </div>
                <p
                  className={`text-sm mt-1 ${
                    step.status === 'completed' || step.status === 'current'
                      ? 'text-gray-600'
                      : step.status === 'rejected'
                      ? 'text-red-600'
                      : 'text-gray-400'
                  }`}
                >
                  {step.description}
                </p>

                {/* Show rejection reason */}
                {step.status === 'rejected' && rejectionReason && (
                  <div className="mt-2 bg-red-50 border border-red-200 rounded p-2">
                    <p className="text-xs font-medium text-red-900">Reason:</p>
                    <p className="text-xs text-red-800">{rejectionReason}</p>
                  </div>
                )}

                {/* Show appointment details */}
                {step.id === 4 && appointmentDetails && (
                  <div className="mt-3 bg-green-50 border border-green-200 rounded-lg p-3 space-y-2">
                    <div className="flex items-center gap-2 text-sm">
                      <CalendarIcon className="h-4 w-4 text-green-600" />
                      <span className="font-medium text-green-900">
                        {new Date(appointmentDetails.date).toLocaleDateString('en-US', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </span>
                    </div>
                    <div className="text-sm text-green-800">
                      <strong>Time:</strong> {appointmentDetails.time}
                    </div>
                    <div className="text-sm text-green-800">
                      <strong>Location:</strong> {appointmentDetails.location}
                    </div>
                    {appointmentDetails.instructions && (
                      <div className="text-sm text-green-800">
                        <strong>Instructions:</strong> {appointmentDetails.instructions}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
