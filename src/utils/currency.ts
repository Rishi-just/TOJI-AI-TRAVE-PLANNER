// Currency Utilities for Aura Travel Planner

export interface CurrencyDetails {
  symbol: string;
  code: string;
  defaultBudget: number;
}

export function getCurrencyForDestination(destination: string): CurrencyDetails {
  if (!destination) {
    return { symbol: '₹', code: 'INR', defaultBudget: 150000 };
  }

  const dest = destination.toLowerCase().trim();

  // India & major domestic spots
  if (
    dest.includes('india') ||
    dest.includes('jaipur') ||
    dest.includes('udaipur') ||
    dest.includes('jodhpur') ||
    dest.includes('jaisalmer') ||
    dest.includes('delhi') ||
    dest.includes('mumbai') ||
    dest.includes('goa') ||
    dest.includes('agra') ||
    dest.includes('bangalore') ||
    dest.includes('bengaluru') ||
    dest.includes('chennai') ||
    dest.includes('kolkata') ||
    dest.includes('hyderabad') ||
    dest.includes('kochi') ||
    dest.includes('shimla') ||
    dest.includes('manali') ||
    dest.includes('kerala') ||
    dest.includes('rajasthan') ||
    dest.includes('pune') ||
    dest.includes('amritsar') ||
    dest.includes('varanasi') ||
    dest.includes('taj mahal') ||
    dest.includes('leh') ||
    dest.includes('ladakh') ||
    dest.includes('srinagar') ||
    dest.includes('darjeeling') ||
    dest.includes('rishikesh') ||
    dest.includes('mysore') ||
    dest.includes('haridwar') ||
    dest.includes('hampi') ||
    dest.includes('ooty') ||
    dest.includes('alleppey')
  ) {
    return { symbol: '₹', code: 'INR', defaultBudget: 150000 };
  }

  // USA
  if (
    dest.includes('usa') ||
    dest.includes('united states') ||
    dest.includes('new york') ||
    dest.includes('nyc') ||
    dest.includes('boston') ||
    dest.includes('chicago') ||
    dest.includes('los angeles') ||
    dest.includes('san francisco') ||
    dest.includes('miami') ||
    dest.includes('las vegas') ||
    dest.includes('seattle') ||
    dest.includes('hawaii') ||
    dest.includes('california') ||
    dest.includes('florida')
  ) {
    return { symbol: '$', code: 'USD', defaultBudget: 2000 };
  }

  // UK
  if (
    dest.includes('london') ||
    dest.includes('uk') ||
    dest.includes('united kingdom') ||
    dest.includes('scotland') ||
    dest.includes('edinburgh') ||
    dest.includes('england') ||
    dest.includes('manchester')
  ) {
    return { symbol: '£', code: 'GBP', defaultBudget: 1800 };
  }

  // Eurozone countries
  if (
    dest.includes('europe') ||
    dest.includes('france') ||
    dest.includes('paris') ||
    dest.includes('germany') ||
    dest.includes('berlin') ||
    dest.includes('munich') ||
    dest.includes('italy') ||
    dest.includes('rome') ||
    dest.includes('milan') ||
    dest.includes('venice') ||
    dest.includes('florence') ||
    dest.includes('spain') ||
    dest.includes('madrid') ||
    dest.includes('barcelona') ||
    dest.includes('netherlands') ||
    dest.includes('amsterdam') ||
    dest.includes('belgium') ||
    dest.includes('brussels') ||
    dest.includes('austria') ||
    dest.includes('vienna') ||
    dest.includes('greece') ||
    dest.includes('athens') ||
    dest.includes('santorini') ||
    dest.includes('portugal') ||
    dest.includes('lisbon') ||
    dest.includes('dublin') ||
    dest.includes('ireland') ||
    dest.includes('finland') ||
    dest.includes('helsinki')
  ) {
    return { symbol: '€', code: 'EUR', defaultBudget: 2000 };
  }

  // Japan
  if (
    dest.includes('japan') ||
    dest.includes('tokyo') ||
    dest.includes('kyoto') ||
    dest.includes('osaka') ||
    dest.includes('hokkaido') ||
    dest.includes('sapporo') ||
    dest.includes('okinawa') ||
    dest.includes('fukuoka')
  ) {
    return { symbol: '¥', code: 'JPY', defaultBudget: 300000 };
  }

  // Australia
  if (
    dest.includes('australia') ||
    dest.includes('sydney') ||
    dest.includes('melbourne') ||
    dest.includes('brisbane') ||
    dest.includes('cairns')
  ) {
    return { symbol: 'A$', code: 'AUD', defaultBudget: 3000 };
  }

  // Canada
  if (
    dest.includes('canada') ||
    dest.includes('toronto') ||
    dest.includes('vancouver') ||
    dest.includes('montreal') ||
    dest.includes('calgary') ||
    dest.includes('ottawa')
  ) {
    return { symbol: 'C$', code: 'CAD', defaultBudget: 2800 };
  }

  // Singapore
  if (dest.includes('singapore')) {
    return { symbol: 'S$', code: 'SGD', defaultBudget: 2800 };
  }

  // Switzerland
  if (
    dest.includes('switzerland') ||
    dest.includes('swiss') ||
    dest.includes('zurich') ||
    dest.includes('geneva')
  ) {
    return { symbol: 'CHF', code: 'CHF', defaultBudget: 2200 };
  }

  // Thailand
  if (
    dest.includes('thailand') ||
    dest.includes('bangkok') ||
    dest.includes('phuket') ||
    dest.includes('chiang mai') ||
    dest.includes('pattaya')
  ) {
    return { symbol: '฿', code: 'THB', defaultBudget: 70000 };
  }

  // Turkey
  if (
    dest.includes('turkey') ||
    dest.includes('istanbul') ||
    dest.includes('cappadocia') ||
    dest.includes('ankara')
  ) {
    return { symbol: '₺', code: 'TRY', defaultBudget: 60000 };
  }

  // South Korea
  if (
    dest.includes('korea') ||
    dest.includes('seoul') ||
    dest.includes('busan') ||
    dest.includes('jeju')
  ) {
    return { symbol: '₩', code: 'KRW', defaultBudget: 2500000 };
  }

  // UAE
  if (
    dest.includes('dubai') ||
    dest.includes('abu dhabi') ||
    dest.includes('uae') ||
    dest.includes('emirates')
  ) {
    return { symbol: 'AED', code: 'AED', defaultBudget: 7500 };
  }

  // Default to INR (Indian Rupees) as requested
  return { symbol: '₹', code: 'INR', defaultBudget: 150000 };
}

export function getCurrencyScale(code: string): number {
  switch (code) {
    case 'INR': return 80;
    case 'JPY': return 150;
    case 'KRW': return 1300;
    case 'THB': return 35;
    case 'TRY': return 30;
    case 'AED': return 3.67;
    case 'RUB': return 90;
    case 'ZAR': return 18;
    case 'MXN': return 17;
    case 'CNY': return 7.2;
    default: return 1;
  }
}

export function formatCurrency(amount: number, symbol: string = '₹', code: string = 'INR'): string {
  try {
    return new Intl.NumberFormat(code === 'INR' ? 'en-IN' : 'en-US', {
      style: 'currency',
      currency: code,
      maximumFractionDigits: 0
    }).format(amount);
  } catch (e) {
    return `${symbol}${amount.toLocaleString()}`;
  }
}

export function formatScaledPrice(baseUsdPrice: number, symbol: string = '₹', code: string = 'INR'): string {
  const scaledAmount = baseUsdPrice * getCurrencyScale(code);
  return formatCurrency(scaledAmount, symbol, code);
}
