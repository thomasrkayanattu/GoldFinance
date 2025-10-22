import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { apiPost } from '../../utils/api';
import {
  DocumentTextIcon,
  PhotoIcon,
  CheckCircleIcon,
} from '@heroicons/react/24/outline';

interface KYCFormProps {
  onComplete: () => void;
}

export default function KYCForm({ onComplete }: KYCFormProps) {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    panNumber: '',
    aadhaarNumber: '',
    fullName: '',
    dateOfBirth: '',
    address: '',
    phoneNumber: user?.phone || '',
    email: user?.email || '',
    occupation: '',
    monthlyIncome: '',
  });

  const [documents, setDocuments] = useState({
    panCard: null as File | null,
    aadhaarCard: null as File | null,
    photo: null as File | null,
    incomeProof: null as File | null,
  });

  const [uploadProgress, setUploadProgress] = useState({
    panCard: 0,
    aadhaarCard: 0,
    photo: 0,
    incomeProof: 0,
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleFileUpload = (documentType: keyof typeof documents, file: File) => {
    setDocuments({
      ...documents,
      [documentType]: file,
    });

    // Simulate upload progress
    let progress = 0;
    const interval = setInterval(() => {
      progress += 10;
      setUploadProgress(prev => ({
        ...prev,
        [documentType]: progress,
      }));

      if (progress >= 100) {
        clearInterval(interval);
      }
    }, 100);
  };

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    try {
      console.log('Converting documents to base64...');
      // Convert documents to base64
      const documentsBase64: any = {};
      if (documents.panCard) {
        documentsBase64.panCard = await fileToBase64(documents.panCard);
        console.log('PAN card converted, size:', documentsBase64.panCard.length);
      }
      if (documents.aadhaarCard) {
        documentsBase64.aadhaarCard = await fileToBase64(documents.aadhaarCard);
        console.log('Aadhaar card converted, size:', documentsBase64.aadhaarCard.length);
      }
      if (documents.photo) {
        documentsBase64.photo = await fileToBase64(documents.photo);
        console.log('Photo converted, size:', documentsBase64.photo.length);
      }
      if (documents.incomeProof) {
        documentsBase64.incomeProof = await fileToBase64(documents.incomeProof);
        console.log('Income proof converted, size:', documentsBase64.incomeProof.length);
      }

      console.log('Submitting KYC to backend...');
      // Submit KYC to backend
      await apiPost('/kyc/submit', {
        fullName: formData.fullName,
        panNumber: formData.panNumber,
        aadhaarNumber: formData.aadhaarNumber,
        address: formData.address,
        documents: documentsBase64,
      });

      console.log('KYC submitted successfully!');
      // Success - call onComplete
      onComplete();
    } catch (err: any) {
      console.error('KYC submission error:', err);
      setError(err.message || 'Failed to submit KYC. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const DocumentUpload = ({ 
    type, 
    title, 
    description 
  }: { 
    type: keyof typeof documents; 
    title: string; 
    description: string; 
  }) => (
    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-yellow-400 transition-colors">
      <div className="text-center">
        {documents[type] ? (
          <div className="space-y-2">
            <CheckCircleIcon className="mx-auto h-12 w-12 text-green-500" />
            <p className="text-sm font-medium text-green-600">{documents[type]!.name}</p>
            {uploadProgress[type] < 100 ? (
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-yellow-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${uploadProgress[type]}%` }}
                ></div>
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-xs text-green-500">Upload complete</p>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFileUpload(type, file);
                  }}
                  className="hidden"
                  id={`reupload-${type}`}
                />
                <label
                  htmlFor={`reupload-${type}`}
                  className="inline-flex items-center px-3 py-1 border border-yellow-600 text-sm font-medium rounded-md text-yellow-600 bg-white hover:bg-yellow-50 cursor-pointer transition-colors"
                >
                  Change File
                </label>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-2">
            <PhotoIcon className="mx-auto h-12 w-12 text-gray-400" />
            <div>
              <p className="text-sm font-medium text-gray-900">{title}</p>
              <p className="text-xs text-gray-500">{description}</p>
            </div>
            <input
              type="file"
              accept="image/*,.pdf"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileUpload(type, file);
              }}
              className="hidden"
              id={`upload-${type}`}
            />
            <label
              htmlFor={`upload-${type}`}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-yellow-600 hover:bg-yellow-700 cursor-pointer transition-colors"
            >
              Upload File
            </label>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center">
        <DocumentTextIcon className="mx-auto h-16 w-16 text-yellow-600 mb-4" />
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Complete Your KYC</h1>
        <p className="text-gray-600">Please provide your details and upload required documents to proceed</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Personal Information */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Personal Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Date of Birth</label>
              <input
                type="date"
                name="dateOfBirth"
                value={formData.dateOfBirth}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">PAN Number</label>
              <input
                type="text"
                name="panNumber"
                value={formData.panNumber}
                onChange={handleInputChange}
                placeholder="ABCDE1234F"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Aadhaar Number</label>
              <input
                type="text"
                name="aadhaarNumber"
                value={formData.aadhaarNumber}
                onChange={handleInputChange}
                placeholder="1234 5678 9012"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                required
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Occupation</label>
              <select
                name="occupation"
                value={formData.occupation}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                required
              >
                <option value="">Select Occupation</option>
                <option value="salaried">Salaried Employee</option>
                <option value="business">Business Owner</option>
                <option value="professional">Professional</option>
                <option value="retired">Retired</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Monthly Income (₹)</label>
              <input
                type="number"
                name="monthlyIncome"
                value={formData.monthlyIncome}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                required
              />
            </div>
          </div>
        </div>

        {/* Document Upload */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Document Upload</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <DocumentUpload
              type="panCard"
              title="PAN Card"
              description="Upload clear image of PAN card"
            />
            <DocumentUpload
              type="aadhaarCard"
              title="Aadhaar Card"
              description="Upload clear image of Aadhaar card"
            />
            <DocumentUpload
              type="photo"
              title="Passport Photo"
              description="Upload recent passport size photo"
            />
            <DocumentUpload
              type="incomeProof"
              title="Income Proof"
              description="Salary slip, ITR, or bank statement"
            />
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        <div className="flex justify-center">
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-8 py-3 bg-gradient-to-r from-yellow-500 to-yellow-600 text-white font-semibold rounded-lg hover:from-yellow-600 hover:to-yellow-700 transition-all duration-300 transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
          >
            {isSubmitting ? 'Submitting...' : 'Submit KYC Application'}
          </button>
        </div>
      </form>
    </div>
  );
}