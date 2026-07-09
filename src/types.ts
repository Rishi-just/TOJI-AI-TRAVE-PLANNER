// Shared TypeScript Types for Aura Travel Planner

export interface Activity {
  id: string;
  name: string;
  timeSlot: 'morning' | 'afternoon' | 'evening' | 'night';
  address: string;
  latitude: number;
  longitude: number;
  rating?: number;
  reviews?: string[];
  openingHours?: string;
  website?: string;
  phone?: string;
  estimatedCost: number;
  duration: string;
  reason: string;
  weatherRecommendation?: string;
  travelTimeFromPrev?: string;
  distanceFromPrev?: string;
  geometry?: any;
  image?: string;
}

export interface DayItinerary {
  day: number;
  date: string;
  activities: Activity[];
}

export interface PackingItem {
  id: string;
  name: string;
  category: string;
  packed: boolean;
}

export interface Expense {
  id: string;
  category: string;
  amount: number;
  description: string;
  date: string;
}

export interface ChatMessage {
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

export interface Trip {
  id: string;
  destination: string;
  startLocation: string;
  startDate: string;
  endDate: string;
  budget: number;
  currencySymbol?: string;
  currencyCode?: string;
  travelers: number;
  interests: string[];
  foodPreferences: string;
  accommodation: string;
  transportation: string;
  transportTo?: string;
  travelStyle: string;
  preferredPace: string;
  accessibilityNeeds: string;
  itinerary: DayItinerary[];
  packingList: PackingItem[];
  expenses: Expense[];
  chatHistory: ChatMessage[];
  image?: string;
}
