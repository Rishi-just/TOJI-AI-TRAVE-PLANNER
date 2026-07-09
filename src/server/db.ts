import fs from 'fs';
import path from 'path';

export interface User {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  avatar?: string;
  createdAt: string;
}

export interface Activity {
  id: string;
  name: string;
  timeSlot: 'morning' | 'afternoon' | 'evening' | 'night';
  address: string;
  coordinates: { lat: number; lng: number };
  rating?: number;
  reviews?: string[];
  openingHours?: string;
  website?: string;
  phone?: string;
  estimatedCost: number;
  duration: string;
  weatherRecommendation?: string;
  travelTimeFromPrev?: string;
  distanceFromPrev?: string;
  reason: string;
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

export interface AIMemory {
  favoriteDestinations: string[];
  foodPreferences: string[];
  budgetCategory: 'budget' | 'moderate' | 'luxury';
  walkingPreference: 'low' | 'medium' | 'high';
  travelPace: 'relaxed' | 'moderate' | 'fast';
  accommodationType: 'hostel' | 'hotel' | 'resort' | 'villa';
}

export interface Trip {
  id: string;
  userId: string;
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
  aiMemory?: AIMemory;
  createdAt: string;
  image?: string;
}

export interface DatabaseSchema {
  users: User[];
  trips: Trip[];
}

const DB_PATH = path.resolve('./db.json');

function initDb(): DatabaseSchema {
  if (!fs.existsSync(DB_PATH)) {
    const initialData: DatabaseSchema = {
      users: [
        {
          id: 'demo-user',
          email: 'demo@auratravel.com',
          passwordHash: 'e5e9fa1ba31ecd1ae84f75caaa474f3a663f05f4', // 'demo123' placeholder
          name: 'Demo Traveler',
          createdAt: new Date().toISOString(),
        }
      ],
      trips: []
    };
    fs.writeFileSync(DB_PATH, JSON.stringify(initialData, null, 2), 'utf-8');
    return initialData;
  }
  try {
    const data = fs.readFileSync(DB_PATH, 'utf-8');
    return JSON.parse(data);
  } catch (e) {
    console.error('Error reading DB, resetting', e);
    const fallback: DatabaseSchema = { users: [], trips: [] };
    fs.writeFileSync(DB_PATH, JSON.stringify(fallback, null, 2), 'utf-8');
    return fallback;
  }
}

export function readDb(): DatabaseSchema {
  return initDb();
}

export function writeDb(data: DatabaseSchema) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
}
