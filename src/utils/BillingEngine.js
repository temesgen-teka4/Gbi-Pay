import { BILLING_RATES } from '../constants/Rates';

export const calculateUsage = (current, previous) => {
  return current - previous;
};

export const calculateTotalCost = (usage, rateType) => {
  const rate = rateType === 'water' 
    ? BILLING_RATES.WATER_PRICE_PER_UNIT 
    : BILLING_RATES.ELECTRIC_PRICE_PER_UNIT;

  const consumptionCost = usage * rate;
  const total = consumptionCost + BILLING_RATES.SERVICE_FEE;
  
  return total.toFixed(2);
};