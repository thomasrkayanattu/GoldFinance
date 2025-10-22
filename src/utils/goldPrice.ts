// Mock gold price API - in real app, integrate with actual gold price API
export const getCurrentGoldPrice = async (): Promise<number> => {
  // Mock current gold price per gram in INR
  return 6200;
};

export const calculateLoanValue = (weight: number, purity: number, goldPrice: number): number => {
  const purityMultiplier = purity / 24; // Convert karat to decimal
  const goldValue = weight * goldPrice * purityMultiplier;
  const loanToValueRatio = 0.75; // 75% LTV ratio
  return Math.floor(goldValue * loanToValueRatio);
};

export const calculateEMI = (principal: number, interestRate: number, tenure: number): number => {
  const monthlyRate = interestRate / (12 * 100);
  const emi = (principal * monthlyRate * Math.pow(1 + monthlyRate, tenure)) / 
              (Math.pow(1 + monthlyRate, tenure) - 1);
  return Math.ceil(emi);
};