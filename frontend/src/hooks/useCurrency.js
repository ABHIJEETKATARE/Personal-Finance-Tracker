import { useAuth } from '../contexts/AuthContext';

// Currency symbols mapping
export const CURRENCY_SYMBOLS = {
  'INR': '₹',
  'USD': '$',
  'EUR': '€',
  'GBP': '£',
  'JPY': '¥',
  'AUD': 'A$'
};

// Locales mapping for correct formatting
const CURRENCY_LOCALES = {
  'INR': 'en-IN',
  'USD': 'en-US',
  'EUR': 'de-DE',
  'GBP': 'en-GB',
  'JPY': 'ja-JP',
  'AUD': 'en-AU'
};

export function useCurrency() {
  const { user } = useAuth();
  
  // Default to INR if user or currency is not set
  const currencyCode = user?.currency || 'INR';
  const locale = CURRENCY_LOCALES[currencyCode] || 'en-IN';

  const formatCurrency = (value) => {
    if (!value && value !== 0) return `${CURRENCY_SYMBOLS[currencyCode] || currencyCode}0`;
    
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currencyCode,
      minimumFractionDigits: 0,
      maximumFractionDigits: 2
    }).format(value);
  };

  return { formatCurrency, currencyCode };
}
