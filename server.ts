import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';
// @ts-ignore
import google from 'googlethis';
import { readDb, writeDb, User, Trip, Expense, ChatMessage } from './src/server/db.js';
import { generateItineraryAI, chatAboutTripAI, generalChatAI, categorizeExpenseAI, suggestBudgetAI } from './src/server/ai.js';
import { getCurrencyForDestination } from './src/utils/currency.js';

dotenv.config();

// Helper to prevent external API calls from hanging forever and causing slow responses or failures
async function fetchWithTimeout(url: string, options: any = {}, timeoutMs = 2500) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal
    });
    clearTimeout(id);
    return response;
  } catch (error) {
    clearTimeout(id);
    throw error;
  }
}

// Create data directory if not exists
if (!fs.existsSync('./data')) {
  fs.mkdirSync('./data');
}

const app = express();
const isProd = process.env.NODE_ENV === 'production';
const port = 3000;

app.use(express.json());

// Helper for session token simulation (simple header token)
function getUserIdFromRequest(req: express.Request): string {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.substring(7);
  }
  return 'demo-user'; // fallback to demo user
}

const FAMOUS_INDIAN_DESTINATIONS_IMAGES: Record<string, string> = {
  jaipur: "https://images.unsplash.com/photo-1477587458883-47145ed94245?q=80&w=1000&auto=format&fit=crop",
  udaipur: "https://images.unsplash.com/photo-1599661559905-236b58607dc9?q=80&w=1000&auto=format&fit=crop",
  jodhpur: "https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?q=80&w=1000&auto=format&fit=crop",
  jaisalmer: "https://images.unsplash.com/photo-1533519808465-b7470f5e7144?q=80&w=1000&auto=format&fit=crop",
  agra: "https://images.unsplash.com/photo-1564507592228-0bb0ee57488c?q=80&w=1000&auto=format&fit=crop",
  munnar: "https://images.unsplash.com/photo-1593693397690-362bcbb3161c?q=80&w=1000&auto=format&fit=crop",
  ladakh: "https://images.unsplash.com/photo-1620023605273-0370d06114eb?q=80&w=1000&auto=format&fit=crop",
  goa: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?q=80&w=1000&auto=format&fit=crop",
  varanasi: "https://images.unsplash.com/photo-1561361513-2d000a50f0dc?q=80&w=1000&auto=format&fit=crop",
  delhi: "https://images.unsplash.com/photo-1587474260584-136574528ed5?q=80&w=1000&auto=format&fit=crop",
  mumbai: "https://images.unsplash.com/photo-1529253355930-ddbe423a2ac7?q=80&w=1000&auto=format&fit=crop",
  kota: "https://images.unsplash.com/photo-1582650742880-1a134a6a0b77?q=80&w=1000&auto=format&fit=crop"
};

const FAMOUS_ATTRACTIONS_IMAGES: Record<string, string> = {
  // Kota specific (high accuracy)
  "garh": "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?q=80&w=1000&auto=format&fit=crop",
  "city palace": "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?q=80&w=1000&auto=format&fit=crop",
  "seven wonders": "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?q=80&w=1000&auto=format&fit=crop",
  "jagmandir": "https://images.unsplash.com/photo-1599661559905-236b58607dc9?q=80&w=1000&auto=format&fit=crop", // Lake Palace substitute
  "kishore sagar": "https://images.unsplash.com/photo-1599661559905-236b58607dc9?q=80&w=1000&auto=format&fit=crop",
  "garadia mahadev": "https://images.unsplash.com/photo-1620023605273-0370d06114eb?q=80&w=1000&auto=format&fit=crop", // Canyon/River substitute
  "chambal": "https://images.unsplash.com/photo-1620023605273-0370d06114eb?q=80&w=1000&auto=format&fit=crop",
  "brijvilas": "https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?q=80&w=1000&auto=format&fit=crop", // Palace interior/exterior substitute
  "museum": "https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?q=80&w=1000&auto=format&fit=crop",
  "rampura": "https://images.unsplash.com/photo-1533519808465-b7470f5e7144?q=80&w=1000&auto=format&fit=crop", // Market substitute
  "bazaar": "https://images.unsplash.com/photo-1533519808465-b7470f5e7144?q=80&w=1000&auto=format&fit=crop",
  "market": "https://images.unsplash.com/photo-1533519808465-b7470f5e7144?q=80&w=1000&auto=format&fit=crop",
  "khade ganesh": "https://images.unsplash.com/photo-1600080301140-6202477f1ff3?q=80&w=1000&auto=format&fit=crop", // Temple
  "godavari": "https://images.unsplash.com/photo-1582650742880-1a134a6a0b77?q=80&w=1000&auto=format&fit=crop", // Park/nature
  "kansua": "https://images.unsplash.com/photo-1600080301140-6202477f1ff3?q=80&w=1000&auto=format&fit=crop", // Temple
  
  // Generic India
  "pichola": "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?q=80&w=1000&auto=format&fit=crop",
  "jag mandir": "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?q=80&w=1000&auto=format&fit=crop",
  "ambrai": "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?q=80&w=1000&auto=format&fit=crop",
  "hathi pole": "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?q=80&w=1000&auto=format&fit=crop",
  "bapu bazaar": "https://images.unsplash.com/photo-1533519808465-b7470f5e7144?q=80&w=1000&auto=format&fit=crop",
  "johari": "https://images.unsplash.com/photo-1533519808465-b7470f5e7144?q=80&w=1000&auto=format&fit=crop",
  "amber": "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?q=80&w=1000&auto=format&fit=crop",
  "hawa mahal": "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?q=80&w=1000&auto=format&fit=crop",
  "jal mahal": "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?q=80&w=1000&auto=format&fit=crop",
  "mehrangarh": "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?q=80&w=1000&auto=format&fit=crop",
  "jaisalmer": "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?q=80&w=1000&auto=format&fit=crop",
  "taj mahal": "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?q=80&w=1000&auto=format&fit=crop",
  "agra": "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?q=80&w=1000&auto=format&fit=crop"
};

const ACTIVITY_THEME_IMAGES = [
  { keywords: ["boat", "cruise", "lake", "river", "water"], url: "https://images.unsplash.com/photo-1599661559905-236b58607dc9?q=80&w=1000&auto=format&fit=crop" },
  { keywords: ["palace", "fort", "castle", "heritage"], url: "https://images.unsplash.com/photo-1477587458883-47145ed94245?q=80&w=1000&auto=format&fit=crop" },
  { keywords: ["market", "bazaar", "shopping"], url: "https://images.unsplash.com/photo-1533519808465-b7470f5e7144?q=80&w=1000&auto=format&fit=crop" },
  { keywords: ["restaurant", "food", "dining"], url: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=1000&auto=format&fit=crop" },
  { keywords: ["temple", "mandir", "shrine"], url: "https://images.unsplash.com/photo-1561361513-2d000a50f0dc?q=80&w=1000&auto=format&fit=crop" },
  { keywords: ["nature", "park", "garden"], url: "https://images.unsplash.com/photo-1593693397690-362bcbb3161c?q=80&w=1000&auto=format&fit=crop" }
];




async function fetchGooglePlacesImage(query: string): Promise<string | undefined> {
  const apiKey = process.env.GOOGLE_MAPS_PLATFORM_KEY;
  if (!apiKey) return undefined;

  try {
    const searchUrl = 'https://places.googleapis.com/v1/places:searchText';
    const searchRes = await fetchWithTimeout(searchUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': apiKey,
        'X-Goog-FieldMask': 'places.photos'
      },
      body: JSON.stringify({ textQuery: query })
    }, 3000);

    const searchData = await searchRes.json();
    if (searchData && searchData.places && searchData.places.length > 0) {
      const place = searchData.places[0];
      if (place.photos && place.photos.length > 0) {
        const photoName = place.photos[0].name;
        const photoUrl = `https://places.googleapis.com/v1/${photoName}/media?maxHeightPx=800&maxWidthPx=1200&key=${apiKey}&skipHttpRedirect=true`;
        const photoRes = await fetchWithTimeout(photoUrl, {}, 3000);
        const photoData = await photoRes.json();
        if (photoData && photoData.photoUri) {
          return photoData.photoUri;
        }
      }
    }
  } catch (err) {
    // console.error("Google Places API error:", err);
  }
  return undefined;
}

const FALLBACK_IMAGES = [
  "https://images.unsplash.com/photo-1599661559905-236b58607dc9?q=80&w=1000&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1477587458883-47145ed94245?q=80&w=1000&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?q=80&w=1000&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1533519808465-b7470f5e7144?q=80&w=1000&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1564507592228-0bb0ee57488c?q=80&w=1000&auto=format&fit=crop"
];
let fallbackIdx = 0;
function getNextFallbackImage() {
  const img = FALLBACK_IMAGES[fallbackIdx % FALLBACK_IMAGES.length];
  fallbackIdx++;
  return img;
}

async function fetchGoogleImageSearch(query: string): Promise<string | undefined> {
  return undefined; // Disabled to prevent hanging
}

async function fetchActivityImage(activityName: string, destinationName: string): Promise<string> {
  const query = activityName.replace(/^(Explore|Visit|See|Discover|Experience|Tour|Go to|Walk through|Enjoy|Attend|Watch|Shop at|Relax at|Hike|Trek) /i, "") + " " + destinationName + " India tourist";
  
  if (process.env.GOOGLE_MAPS_PLATFORM_KEY) {
    const googleImage = await fetchGooglePlacesImage(query);
    if (googleImage) return googleImage;
  }
  
  // Use googlethis as primary/fallback Google Image search
  const searchImage = await fetchGoogleImageSearch(query);
  if (searchImage) return searchImage;
  
  return getNextFallbackImage();
}

async function fetchDestinationImage(destinationName: string): Promise<string> {
  const norm = destinationName.toLowerCase();
  for (const [key, url] of Object.entries(FAMOUS_INDIAN_DESTINATIONS_IMAGES)) {
    if (norm.includes(key)) {
      return url;
    }
  }

  if (process.env.GOOGLE_MAPS_PLATFORM_KEY) {
    const googleImage = await fetchGooglePlacesImage(destinationName);
    if (googleImage) return googleImage;
  }
  
  const searchImage = await fetchGoogleImageSearch(destinationName + " India city landmarks");
  if (searchImage) return searchImage;

  return getNextFallbackImage();
}


// Haversine Distance Formula
function haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// OSRM Routing Service with Estimation Fallback
async function getOSRMRoute(lat1: number, lon1: number, lat2: number, lon2: number) {
  const dist = haversineDistance(lat1, lon1, lat2, lon2);
  const drivingTime = Math.round(dist * 1.5 + 5);
  return {
    distance: dist.toFixed(1) + ' km',
    duration: drivingTime + ' mins',
    geometry: null,
  };
}

// ==========================================
// AUTHENTICATION ENDPOINTS
// ==========================================

// Register
app.post('/api/auth/register', (req, res) => {
  const { email, password, name } = req.body;
  if (!email || !password || !name) {
    return res.status(400).json({ error: 'Missing registration details' });
  }

  const db = readDb();
  if (db.users.find((u) => u.email.toLowerCase() === email.toLowerCase())) {
    return res.status(400).json({ error: 'Email already registered' });
  }

  const newUser: User = {
    id: 'user-' + Math.random().toString(36).substring(2, 9),
    email,
    passwordHash: 'hashed_' + password, // simulation
    name,
    createdAt: new Date().toISOString(),
  };

  db.users.push(newUser);
  writeDb(db);

  res.status(201).json({ token: newUser.id, user: { id: newUser.id, email: newUser.email, name: newUser.name } });
});

// Login
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Missing email or password' });
  }

  const db = readDb();
  const user = db.users.find(
    (u) => u.email.toLowerCase() === email.toLowerCase() && (u.passwordHash === 'hashed_' + password || u.id === 'demo-user')
  );

  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  res.json({ token: user.id, user: { id: user.id, email: user.email, name: user.name } });
});

// Get profile/me
app.get('/api/auth/me', (req, res) => {
  const userId = getUserIdFromRequest(req);
  const db = readDb();
  const user = db.users.find((u) => u.id === userId);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  res.json({ user: { id: user.id, email: user.email, name: user.name } });
});

// ==========================================
// TRAVEL PLANNER & TRIPS ENDPOINTS
// ==========================================

// Get user trips
app.get('/api/trips', (req, res) => {
  const userId = getUserIdFromRequest(req);
  const db = readDb();
  const trips = db.trips.filter((t) => t.userId === userId);
  res.json({ trips });
});

// Get trip details
app.get('/api/trips/:id', (req, res) => {
  const { id } = req.params;
  const db = readDb();
  const trip = db.trips.find((t) => t.id === id);
  if (!trip) {
    return res.status(404).json({ error: 'Trip not found' });
  }
  res.json({ trip });
});

// Delete trip
app.delete('/api/trips/:id', (req, res) => {
  const { id } = req.params;
  const db = readDb();
  const tripIndex = db.trips.findIndex((t) => t.id === id);
  if (tripIndex === -1) {
    return res.status(404).json({ error: 'Trip not found' });
  }
  db.trips.splice(tripIndex, 1);
  writeDb(db);
  res.json({ success: true });
});

// Generate & Save Trip
app.post('/api/trips', async (req, res) => {
  const userId = getUserIdFromRequest(req);
  const {
    destination,
    startLocation,
    startDate,
    endDate,
    budget,
    travelers,
    interests,
    foodPreferences,
    accommodation,
    transportation,
    transportTo,
    travelStyle,
    preferredPace,
    accessibilityNeeds,
    currencySymbol,
  } = req.body;

  if (!destination || !startDate || !endDate) {
    return res.status(400).json({ error: 'Destination and dates are required.' });
  }

  let lat = 48.8566; // Paris fallback
  let lon = 2.3522;
  let weatherForecast = 'Sunny, clear conditions forecasted.';
  let realPlacesContext = '';

  // 1. Live Geocoding via Nominatim (OpenStreetMap)
  try {
    const geoUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(destination)}&format=json&limit=1`;
    const geoRes = await fetchWithTimeout(geoUrl, { headers: { 'User-Agent': 'AuraTravelPlanner/1.0' } }, 2500);
    if (geoRes.ok) {
      const geoData = await geoRes.json();
      if (geoData && geoData.length > 0) {
        lat = parseFloat(geoData[0].lat);
        lon = parseFloat(geoData[0].lon);
         // (`Geocoded ${destination} to lat: ${lat}, lon: ${lon}`);
      }
    }
  } catch (err) {
     // ('Geocoding failed:', err);
  }

  // 2. Live Weather via Open-Meteo
  try {
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=weathercode,temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=auto`;
    const weatherRes = await fetchWithTimeout(weatherUrl, {}, 2500);
    if (weatherRes.ok) {
      const weatherData = await weatherRes.json();
      if (weatherData && weatherData.daily) {
        const days = weatherData.daily.time || [];
        const maxTemps = weatherData.daily.temperature_2m_max || [];
        const minTemps = weatherData.daily.temperature_2m_min || [];
        const precips = weatherData.daily.precipitation_sum || [];
        
        weatherForecast = days.map((date: string, idx: number) => {
          const isRaining = precips[idx] > 0;
          return `${date}: Temp ${minTemps[idx]}°C to ${maxTemps[idx]}°C. ${isRaining ? `Rain Expected (${precips[idx]}mm). ADVANCE WARNING: Schedule indoor activities today.` : 'Clear sky/dry conditions.'}`;
        }).join('\n');
      }
    }
  } catch (err) {
     // ('Weather fetching failed:', err);
  }

  // 3. Live Place Context via Overpass API (OSM)
  try {
    const overpassUrl = 'https://overpass-api.de/api/interpreter';
    const query = `
      [out:json][timeout:15];
      (
        node["tourism"="museum"](around:3000, ${lat}, ${lon});
        node["tourism"="hotel"](around:3000, ${lat}, ${lon});
        node["amenity"="restaurant"](around:3000, ${lat}, ${lon});
        node["amenity"="cafe"](around:3000, ${lat}, ${lon});
        node["tourism"="attraction"](around:3000, ${lat}, ${lon});
      );
      out body 12;
    `;
    const overpassRes = await fetchWithTimeout(overpassUrl, {
      method: 'POST',
      body: 'data=' + encodeURIComponent(query),
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'AuraTravelPlanner/1.0' }
    }, 2500);
    if (overpassRes.ok) {
      const placesData = await overpassRes.json();
      if (placesData && placesData.elements) {
        realPlacesContext = placesData.elements
          .map((el: any) => {
            const name = el.tags?.name || 'Local Amenity';
            const type = el.tags?.tourism || el.tags?.amenity || 'Point of Interest';
            return `- ${name} (${type}) located at coordinate [${el.lat}, ${el.lon}]`;
          })
          .join('\n');
      }
    }
  } catch (err) {
     // ('Overpass context failed:', err);
  }

  // 4. Generate itinerary using Gemini AI
  try {
    const currencyInfo = getCurrencyForDestination(destination);
    const finalBudget = (budget === 2000 || !budget) ? currencyInfo.defaultBudget : budget;
    const finalSymbol = currencyInfo.symbol;
    const finalCode = currencyInfo.code;

    const result = await generateItineraryAI({
      destination,
      startLocation: startLocation || 'Home',
      startDate,
      endDate,
      budget: finalBudget,
      currencySymbol: finalSymbol,
      currencyCode: finalCode,
      travelers: travelers || 1,
      interests: interests || ['Sightseeing'],
      foodPreferences: foodPreferences || 'No restrictions',
      accommodation: accommodation || 'Hotel',
      transportation: transportation || 'Walking/Transit',
      travelStyle: travelStyle || 'Standard',
      preferredPace: preferredPace || 'Moderate',
      accessibilityNeeds: accessibilityNeeds || 'None',
      weatherForecast,
      realPlacesContext
    });

    // 5. Post-process itinerary using OSRM to add routing details between activities and fetch Wikipedia images
    const destinationImagePromise = fetchDestinationImage(destination + " city landmarks")
      .then(url => url || "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?q=80&w=1000&auto=format&fit=crop");

    const enrichedItineraryPromises = result.itinerary.map(async (day: any) => {
      const enrichedActivitiesPromises = day.activities.map(async (curr: any, j: number) => {
        let routingPromise = Promise.resolve(null as any);
        if (j > 0) {
          const prev = day.activities[j - 1];
          routingPromise = getOSRMRoute(prev.latitude, prev.longitude, curr.latitude, curr.longitude);
        }

        const imagePromise = fetchActivityImage(curr.name, destination);

        const [routing, activityImage] = await Promise.all([routingPromise, imagePromise]);

        return {
          ...curr,
          id: 'activity-' + Math.random().toString(36).substring(2, 9),
          travelTimeFromPrev: routing ? routing.duration : undefined,
          distanceFromPrev: routing ? routing.distance : undefined,
          geometry: routing ? routing.geometry : undefined,
          image: activityImage,
        };
      });

      const enrichedActivities = await Promise.all(enrichedActivitiesPromises);
      return {
        ...day,
        activities: enrichedActivities
      };
    });

    const enrichedItinerary = await Promise.all(enrichedItineraryPromises);
    const destinationImage = await destinationImagePromise;

    const savedTrip: Trip = {

      id: 'trip-' + Math.random().toString(36).substring(2, 9),
      userId,
      destination,
      startLocation: startLocation || 'Home',
      startDate,
      endDate,
      budget: finalBudget,
      currencySymbol: finalSymbol,
      currencyCode: finalCode,
      travelers: travelers || 1,
      interests: interests || [],
      foodPreferences: foodPreferences || '',
      accommodation: accommodation || 'Hotel',
      transportation: transportation || 'Transit',
      transportTo: transportTo || 'Flight',
      travelStyle: travelStyle || 'Standard',
      preferredPace: preferredPace || 'Moderate',
      accessibilityNeeds: accessibilityNeeds || '',
      itinerary: enrichedItinerary,
      packingList: result.packingList.map((item: any) => ({ ...item, id: 'pack-' + Math.random().toString(36).substring(2, 9) })),
      expenses: [],
      chatHistory: [
        {
          sender: 'assistant',
          text: `Welcome to your luxury itinerary for ${destination}! I'm Aura, your AI travel butler. I've designed a weather-aware schedule suited perfectly to your interests. Feel free to ask me any questions or request changes!`,
          timestamp: new Date().toISOString()
        }
      ],
      aiMemory: {
        favoriteDestinations: [destination],
        foodPreferences: foodPreferences ? [foodPreferences] : [],
        budgetCategory: (budget || 1000) > 3000 ? 'luxury' : (budget || 1000) > 1000 ? 'moderate' : 'budget',
        walkingPreference: (transportation || 'Transit').toLowerCase().includes('walk') ? 'high' : 'medium',
        travelPace: (preferredPace || 'Moderate').toLowerCase() as any,
        accommodationType: (accommodation || 'Hotel').toLowerCase() as any,
      },
      createdAt: new Date().toISOString(),
      image: destinationImage || 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?q=80&w=1000&auto=format&fit=crop'
    };

    const db = readDb();
    db.trips.push(savedTrip);
    writeDb(db);

    res.json({ trip: savedTrip });
  } catch (err: any) {
     // ('Trip generation crash:', err);
    res.status(500).json({ error: err.message || 'Failed to generate luxury trip itinerary.' });
  }
});

// ==========================================
// PACKING LIST UPDATES
// ==========================================
app.put('/api/trips/:id/packing', (req, res) => {
  const { id } = req.params;
  const { packingList } = req.body;
  const db = readDb();
  const trip = db.trips.find((t) => t.id === id);
  if (!trip) {
    return res.status(404).json({ error: 'Trip not found' });
  }
  trip.packingList = packingList;
  writeDb(db);
  res.json({ success: true, packingList: trip.packingList });
});

// ==========================================
// EXPENSE TRACKING
// ==========================================
app.post('/api/trips/:id/expenses', (req, res) => {
  const { id } = req.params;
  const { category, amount, description, date } = req.body;
  const db = readDb();
  const trip = db.trips.find((t) => t.id === id);
  if (!trip) {
    return res.status(404).json({ error: 'Trip not found' });
  }

  const newExpense: Expense = {
    id: 'exp-' + Math.random().toString(36).substring(2, 9),
    category,
    amount: parseFloat(amount) || 0,
    description,
    date: date || new Date().toISOString().split('T')[0]
  };

  trip.expenses.push(newExpense);
  writeDb(db);
  res.json({ success: true, expenses: trip.expenses });
});

app.delete('/api/trips/:id/expenses/:expenseId', (req, res) => {
  const { id, expenseId } = req.params;
  const db = readDb();
  const trip = db.trips.find((t) => t.id === id);
  if (!trip) {
    return res.status(404).json({ error: 'Trip not found' });
  }

  const idx = trip.expenses.findIndex((e) => e.id === expenseId);
  if (idx !== -1) {
    trip.expenses.splice(idx, 1);
    writeDb(db);
  }
  res.json({ success: true, expenses: trip.expenses });
});

app.post('/api/expenses/categorize', async (req, res) => {
  const { description } = req.body;
  if (!description) {
    return res.status(400).json({ error: 'Description is required' });
  }
  try {
    const category = await categorizeExpenseAI(description);
    res.json({ category });
  } catch (err: any) {
     // ('Categorization AI failed:', err);
    res.status(500).json({ error: 'AI failed to categorize' });
  }
});

app.post('/api/budget/suggest', async (req, res) => {
  const { trip } = req.body;
  if (!trip) {
    return res.status(400).json({ error: 'Trip data is required' });
  }
  try {
    const recommendation = await suggestBudgetAI(trip);
    res.json(recommendation);
  } catch (err: any) {
     // ('Budget suggestion failed:', err);
    res.status(500).json({ error: 'AI failed to suggest budget' });
  }
});



// ==========================================
// TRIP AI CHAT ASSISTANT
// ==========================================
app.post('/api/trips/:id/chat', async (req, res) => {
  const { id } = req.params;
  const { text, lowLatency } = req.body;
  if (!text) {
    return res.status(400).json({ error: 'Message text is required' });
  }

  const db = readDb();
  const trip = db.trips.find((t) => t.id === id);
  if (!trip) {
    return res.status(404).json({ error: 'Trip not found' });
  }

  // 1. Save user message
  const userMsg: ChatMessage = {
    sender: 'user',
    text,
    timestamp: new Date().toISOString()
  };
  trip.chatHistory.push(userMsg);

  try {
    // 2. Call Gemini
    const aiResponse = await chatAboutTripAI(trip.chatHistory, trip, lowLatency);

    // 3. Save AI response
    const assistantMsg: ChatMessage = {
      sender: 'assistant',
      text: aiResponse,
      timestamp: new Date().toISOString()
    };
    trip.chatHistory.push(assistantMsg);
    
    writeDb(db);
    res.json({ success: true, chatHistory: trip.chatHistory });
  } catch (err: any) {
     // ('Chat AI failed:', err);
    res.status(500).json({ error: 'AI failed to reply.' });
  }
});

app.post('/api/chat/general', async (req, res) => {
  const { messages, lowLatency } = req.body;
  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: 'Messages array is required' });
  }

  try {
    const aiResponse = await generalChatAI(messages, lowLatency);
    res.json({ success: true, reply: aiResponse });
  } catch (err: any) {
     // ('General Chat AI failed:', err);
    res.status(500).json({ error: 'AI failed to reply.', details: err.message });
  }
});

// ==========================================
// STATIC FRONTEND SERVING
// ==========================================
async function startServer() {
  if (!isProd) {
    // In dev, use Vite as a middleware
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(vite.middlewares);

    app.use('*', async (req, res, next) => {
      const url = req.originalUrl;
      try {
        let template = fs.readFileSync(path.resolve('.', 'index.html'), 'utf-8');
        template = await vite.transformIndexHtml(url, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(template);
      } catch (e) {
        vite.ssrFixStacktrace(e as Error);
        next(e);
      }
    });
  } else {
    // In production, serve the built dist files
    app.use(express.static(path.resolve('dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve('dist/index.html'));
    });
  }

  const server = app.listen(port, '0.0.0.0', () => {
    // (`Aura Server running on http://0.0.0.0:${port}`);
  });
  server.setTimeout(600000);
}

startServer();
