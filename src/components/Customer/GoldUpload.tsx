import React, { useState } from 'react';
import { getCurrentGoldPrice, calculateLoanValue } from '../../utils/goldPrice';
import {
  StarIcon,
  PhotoIcon,
  CalculatorIcon,
  CheckCircleIcon,
} from '@heroicons/react/24/outline';

interface GoldUploadProps {
  onComplete: (goldData: any) => void;
}

export default function GoldUpload({ onComplete }: GoldUploadProps) {
  const [goldItems, setGoldItems] = useState([
    {
      id: 1,
      type: '',
      weight: '',
      purity: '',
      description: '',
      images: [] as File[],
    }
  ]);

  const [currentGoldPrice, setCurrentGoldPrice] = useState(0);
  const [totalLoanValue, setTotalLoanValue] = useState(0);
  const [isCalculating, setIsCalculating] = useState(false);

  React.useEffect(() => {
    getCurrentGoldPrice().then(setCurrentGoldPrice);
  }, []);

  const addGoldItem = () => {
    setGoldItems([
      ...goldItems,
      {
        id: Date.now(),
        type: '',
        weight: '',
        purity: '',
        description: '',
        images: [],
      }
    ]);
  };

  const removeGoldItem = (id: number) => {
    setGoldItems(goldItems.filter(item => item.id !== id));
  };

  const updateGoldItem = (id: number, field: string, value: any) => {
    setGoldItems(goldItems.map(item => 
      item.id === id ? { ...item, [field]: value } : item
    ));
  };

  const handleImageUpload = (itemId: number, files: FileList) => {
    const newImages = Array.from(files);

    console.log(files)
    
    // Get existing images for this item
    const item = goldItems.find(i => i.id === itemId);
    const existingImages = item?.images || [];
    // Combine existing and new images (max 5 total)
    const allImages = [...existingImages, ...newImages].slice(0, 5);
    console.log(allImages)
    updateGoldItem(itemId, 'images', allImages);
  };

  const calculateTotalLoanValue = async () => {
    setIsCalculating(true);
    let total = 0;

    for (const item of goldItems) {
      if (item.weight && item.purity) {
        const loanValue = calculateLoanValue(
          parseFloat(item.weight),
          parseFloat(item.purity),
          currentGoldPrice
        );
        total += loanValue;
      }
    }

    setTimeout(() => {
      setTotalLoanValue(total);
      setIsCalculating(false);
    }, 1000);
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  };

  const handleSubmit = async () => {
    console.log('🔵 Starting photo conversion...');
    console.log('Gold items before conversion:', goldItems.map(item => ({
      type: item.type,
      imageCount: item.images.length,
      imageNames: item.images.map(img => img.name)
    })));
    
    // Convert all images to base64
    const itemsWithBase64Photos = await Promise.all(
      goldItems.map(async (item) => {
        console.log(`Converting photos for ${item.type}:`, item.images.length, 'images');
        const photos = await Promise.all(
          item.images.map(async (file) => {
            const base64 = await fileToBase64(file);
            console.log(`  - Converted ${file.name}: ${base64.length} chars`);
            return base64;
          })
        );
        return {
          ...item,
          photos,
          weight: parseFloat(item.weight),
          karat: parseFloat(item.purity),
        };
      })
    );

    const goldData = {
      items: itemsWithBase64Photos,
      totalValue: totalLoanValue,
      goldPrice: currentGoldPrice,
    };
    
    console.log('🟢 Gold data with photos ready:');
    console.log('  Items:', goldData.items.length);
    goldData.items.forEach((item, idx) => {
      console.log(`  Item ${idx + 1}:`, {
        type: item.type,
        photoCount: item.photos?.length || 0,
        firstPhotoLength: item.photos?.[0]?.length || 0
      });
    });
    
    onComplete(goldData);
  };

  const isFormValid = () => {
    return goldItems.every(item => 
      item.type && item.weight && item.purity && item.images.length > 0
    ) && totalLoanValue > 0;
  };

  const goldTypes = [
    'Ring', 'Necklace', 'Bracelet', 'Earrings', 'Chain', 'Bangle', 'Pendant', 'Coin', 'Bar', 'Other'
  ];

  const purityOptions = [
    { value: '24', label: '24K (99.9% Pure)' },
    { value: '22', label: '22K (91.6% Pure)' },
    { value: '18', label: '18K (75% Pure)' },
    { value: '14', label: '14K (58.3% Pure)' },
    { value: '10', label: '10K (41.7% Pure)' },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="text-center">
        <StarIcon className="mx-auto h-16 w-16 text-yellow-600 mb-4" />
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Upload Your Gold Items</h1>
        <p className="text-gray-600">Provide details of your gold jewelry to calculate loan amount</p>
        <div className="mt-4 p-4 bg-yellow-50 rounded-lg">
          <p className="text-sm text-yellow-800">
            Current Gold Price: <span className="font-semibold">₹{currentGoldPrice.toLocaleString()}/gram</span>
          </p>
        </div>
      </div>

      <div className="space-y-6">
        {goldItems.map((item, index) => (
          <div key={item.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Gold Item #{index + 1}</h3>
              {goldItems.length > 1 && (
                <button
                  onClick={() => removeGoldItem(item.id)}
                  className="text-red-600 hover:text-red-800 text-sm font-medium"
                >
                  Remove Item
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Gold Type</label>
                <select
                  value={item.type}
                  onChange={(e) => updateGoldItem(item.id, 'type', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                  required
                >
                  <option value="">Select Type</option>
                  {goldTypes.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Weight (grams)</label>
                <input
                  type="number"
                  step="0.01"
                  value={item.weight}
                  onChange={(e) => updateGoldItem(item.id, 'weight', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                  placeholder="0.00"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Purity</label>
                <select
                  value={item.purity}
                  onChange={(e) => updateGoldItem(item.id, 'purity', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                  required
                >
                  <option value="">Select Purity</option>
                  {purityOptions.map(option => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Estimated Value</label>
                <div className="px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg">
                  <span className="text-gray-900 font-medium">
                    {item.weight && item.purity ? 
                      `₹${calculateLoanValue(parseFloat(item.weight), parseFloat(item.purity), currentGoldPrice).toLocaleString()}` 
                      : '₹0'
                    }
                  </span>
                </div>
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Description (Optional)</label>
              <input
                type="text"
                value={item.description}
                onChange={(e) => updateGoldItem(item.id, 'description', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                placeholder="Additional details about the item"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Upload Images</label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-yellow-400 transition-colors">
                {item.images.length > 0 ? (
                  <div className="space-y-2">
                    <CheckCircleIcon className="mx-auto h-12 w-12 text-green-500" />
                    <p className="text-center text-sm font-medium text-green-600">
                      {item.images.length} image(s) uploaded
                    </p>
                    <div className="flex flex-wrap gap-2 justify-center">
                      {item.images.map((image, idx) => (
                        <span key={idx} className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                          {image.name}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="text-center">
                    <PhotoIcon className="mx-auto h-12 w-12 text-gray-400" />
                    <p className="text-sm font-medium text-gray-900 mt-2">Upload clear images of your gold item</p>
                    <p className="text-xs text-gray-500">Select multiple files at once (up to 5 photos)</p>
                    <p className="text-xs text-yellow-600 mt-1">Tip: Hold Ctrl/Cmd to select multiple files</p>
                  </div>
                )}
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={(e) => e.target.files && handleImageUpload(item.id, e.target.files)}
                  className="hidden"
                  id={`images-${item.id}`}
                />
                <label
                  htmlFor={`images-${item.id}`}
                  className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-yellow-600 hover:bg-yellow-700 cursor-pointer transition-colors mx-auto block w-fit"
                >
                  {item.images.length > 0 ? 'Add More Images' : 'Upload Images'}
                </label>
              </div>
            </div>
          </div>
        ))}

        <div className="text-center">
          <button
            onClick={addGoldItem}
            className="px-6 py-3 border-2 border-dashed border-yellow-400 text-yellow-600 font-medium rounded-lg hover:bg-yellow-50 transition-colors"
          >
            + Add Another Gold Item
          </button>
        </div>
      </div>

      {/* Loan Calculation */}
      <div className="bg-gradient-to-r from-yellow-50 to-yellow-100 rounded-xl p-6 border border-yellow-200">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-semibold text-gray-900 flex items-center">
            <CalculatorIcon className="w-6 h-6 mr-2 text-yellow-600" />
            Loan Calculation
          </h3>
          <button
            onClick={calculateTotalLoanValue}
            disabled={isCalculating || goldItems.some(item => !item.weight || !item.purity)}
            className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isCalculating ? 'Calculating...' : 'Calculate Loan Amount'}
          </button>
        </div>

        {totalLoanValue > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-lg p-4 text-center">
              <p className="text-sm text-gray-600">Total Gold Value</p>
              <p className="text-2xl font-bold text-gray-900">₹{Math.round(totalLoanValue / 0.75).toLocaleString()}</p>
            </div>
            <div className="bg-white rounded-lg p-4 text-center">
              <p className="text-sm text-gray-600">Loan Amount (75% LTV)</p>
              <p className="text-2xl font-bold text-yellow-600">₹{totalLoanValue.toLocaleString()}</p>
            </div>
            <div className="bg-white rounded-lg p-4 text-center">
              <p className="text-sm text-gray-600">Interest Rate</p>
              <p className="text-2xl font-bold text-green-600">12% p.a.</p>
            </div>
          </div>
        )}
      </div>

      <div className="flex justify-center">
        <button
          onClick={handleSubmit}
          disabled={!isFormValid()}
          className="px-8 py-3 bg-gradient-to-r from-yellow-500 to-yellow-600 text-white font-semibold rounded-lg hover:from-yellow-600 hover:to-yellow-700 transition-all duration-300 transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
        >
          Proceed to Loan Application
        </button>
      </div>
    </div>
  );
}