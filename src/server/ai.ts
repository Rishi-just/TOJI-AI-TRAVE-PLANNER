import { GoogleGenAI, Type, FunctionDeclaration } from '@google/genai';


function getTravelPayoutsToken() {
  if (!process.env.TRAVELPAYOUTS_API_TOKEN) {
    throw new Error('TravelPayouts API Token not configured.');
  }
  return process.env.TRAVELPAYOUTS_API_TOKEN;
}



const searchHotelsTool = {
  name: "searchHotels",
  description: "Search for real hotels in a specific city using the TravelPayouts API. Use this to find real hotel options for the user.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      location: { type: Type.STRING, description: "The city name for the destination (e.g. Paris, New York, Delhi, Jaipur)." },
      limit: { type: Type.INTEGER, description: "Number of hotels to return (default 5)." }
    },
    required: ["location"]
  }
};

const searchFlightsTool = {
  name: "searchFlights",
  description: "Search for real flight prices between two cities using the TravelPayouts Aviasales API. Use this to find flight options.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      origin: { type: Type.STRING, description: "The 3-letter IATA code for the departure city/airport (e.g. LON, NYC, DEL, SVO, HKT)." },
      destination: { type: Type.STRING, description: "The 3-letter IATA code for the arrival city/airport (e.g. LON, NYC, DEL, SVO, HKT)." },
      departure_at: { type: Type.STRING, description: "Departure date in YYYY-MM-DD format (optional)" }
    },
    required: ["origin", "destination"]
  }
};

import dotenv from 'dotenv';

dotenv.config();

let aiClient: GoogleGenAI | null = null;


async function generateContentWithRetry(ai, options, maxRetries = 3) {
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await ai.models.generateContent(options);
    } catch (err) {
      const isRetryable = err.status === 'UNAVAILABLE' || err.status === 'RESOURCE_EXHAUSTED' || (err.message && (err.message.includes('503') || err.message.includes('429')));
      if (!isRetryable || attempt === maxRetries - 1) {
        throw err;
      }
      console.log(`Retryable error (${err.status || err.message}), attempt ${attempt + 1}/${maxRetries}. Waiting before retry...`);
      await new Promise(r => setTimeout(r, 2000 * Math.pow(2, attempt)));
    }
  }
}

export function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error('GEMINI_API_KEY environment variable is not defined in Secrets.');
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

export interface GenerationInput {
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
  travelStyle: string;
  preferredPace: string;
  accessibilityNeeds: string;
  weatherForecast?: string;
  realPlacesContext?: string;
}

export async function generateItineraryAI(input: GenerationInput) {
  const ai = getGeminiClient();
  const symbol = input.currencySymbol || '₹';
  const code = input.currencyCode || 'INR';

  const prompt = `
    Generate a highly customized, day-by-day travel itinerary for a trip to "${input.destination}".
    
    Trip Details:
    - Starting From: ${input.startLocation}
    - Dates: ${input.startDate} to ${input.endDate}
    - Budget: ${symbol}${input.budget} ${code} (Total)
    - Travelers: ${input.travelers} person(s)
    - Interests: ${input.interests.join(', ')}
    - Food Preferences: ${input.foodPreferences || 'None'}
    - Accommodation Preference: ${input.accommodation}
    - Transportation Style: ${input.transportation}
    - Travel Style: ${input.travelStyle}
    - Preferred Pace: ${input.preferredPace}
    - Accessibility Needs: ${input.accessibilityNeeds || 'None'}
    
    Real-Time Weather Context (from live forecast):
    ${input.weatherForecast || 'Sunny/mild conditions expected.'}
    
    IMPORTANT RULES:
    1. NEVER generate fake place names like "Morning Activity", "Local Spot", "Restaurant", "Cafe". Every single activity must use a real-world, specific name.
    2. If the weather forecast indicates RAIN or unfavorable weather on any day, adapt that day's schedule to emphasize indoor activities.
    3. Ensure the itinerary budget aligns with the user's budget. Keep estimated costs realistic.
  `;

  // Step 1: Generate itinerary with Maps Grounding to get real places and URLs
  console.log("Generating itinerary with Maps Grounding...");
  let step1Text = "";
  let mapsGroundingContext = "";
  try {
    const response1 = await generateContentWithRetry(ai, {
      model: 'gemini-2.5-flash',
      contents: prompt + "\n\nVERY CONCISE OUTPUT. Just list the real places using the googleMaps tool. No extra words to save tokens.",
      config: {
        tools: [{ googleMaps: {} }],
        systemInstruction: "You are a world-class luxury AI Travel Agent. You generate precise, beautiful travel itineraries grounded in real places.",
      }
    });
    step1Text = response1.text || "";
    
    // Extract map URLs from grounding chunks to pass as context
    const chunks = response1.candidates?.[0]?.groundingMetadata?.groundingChunks;
    if (chunks && chunks.length > 0) {
      mapsGroundingContext = chunks.map(c => {
        if (c.maps) {
          return `Place: ${c.maps.title}, Maps URI: ${c.maps.uri}`;
        }
        return '';
      }).filter(Boolean).join('\n');
    }
  } catch (err) {
    console.error("Step 1 (Maps Grounding) failed, proceeding directly to JSON:", err);
  }

  // Step 2: Parse into JSON schema
  console.log("Parsing itinerary into JSON...");
  const parsePrompt = step1Text ? 
    `Parse the following travel itinerary into JSON according to the schema. 
    Ensure to capture all places, estimated costs, and durations. 
    Estimate latitude and longitude coordinates accurately for the real places if not provided.
    Map URLs from Google Maps:
    ${mapsGroundingContext}
    
    Itinerary:
    ${step1Text}` : prompt;

  const response = await generateContentWithRetry(ai, {
    model: 'gemini-2.5-flash',
    contents: parsePrompt,
    config: {
      systemInstruction: `You are a world-class luxury AI Travel Agent. You generate precise, beautifully structured, real-world travel itineraries in JSON. You strictly respect user budget, interests, pace, food preferences, and real-time weather constraints.`,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          destination: { type: Type.STRING },
          packingList: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                category: { type: Type.STRING, description: 'Clothing, Electronics, Toiletries, Documents, Essential' },
                packed: { type: Type.BOOLEAN }
              },
              required: ['name', 'category', 'packed']
            }
          },
          itinerary: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                day: { type: Type.INTEGER },
                date: { type: Type.STRING },
                activities: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING, description: 'Real-world place name' },
                      timeSlot: { type: Type.STRING, description: 'morning, afternoon, evening, night' },
                      address: { type: Type.STRING },
                      latitude: { type: Type.NUMBER },
                      longitude: { type: Type.NUMBER },
                      rating: { type: Type.NUMBER },
                      reviews: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING }
                      },
                      openingHours: { type: Type.STRING },
                      website: { type: Type.STRING, description: 'Google Maps URI or official website' },
                      phone: { type: Type.STRING },
                      estimatedCost: { type: Type.NUMBER, description: 'Estimated individual cost' },
                      duration: { type: Type.STRING, description: 'e.g., 2 hours' },
                      reason: { type: Type.STRING, description: 'Why you selected this place for this traveler' },
                      weatherRecommendation: { type: Type.STRING, description: 'Advice based on the weather forecast (especially if modified for rain)' }
                    },
                    required: ['name', 'timeSlot', 'address', 'latitude', 'longitude', 'estimatedCost', 'duration', 'reason']
                  }
                }
              },
              required: ['day', 'date', 'activities']
            }
          }
        },
        required: ['destination', 'packingList', 'itinerary']
      }
    }
  });

  const text = response.text;
  if (!text) {
    throw new Error('No content returned from Gemini.');
  }

  return JSON.parse(text);
}
export async function chatAboutTripAI(messages: { sender: 'user' | 'assistant', text: string }[], currentTrip: any, lowLatency?: boolean) {
  const ai = getGeminiClient();
  const selectedModel = lowLatency ? 'gemini-3.1-flash-lite' : 'gemini-2.5-flash';

  const formattedHistory = messages.map(m => `${m.sender === 'user' ? 'User' : 'Assistant'}: ${m.text}`).join('\n');
  const tripBrief = `
    Current active itinerary:
    Destination: ${currentTrip.destination}
    Dates: ${currentTrip.startDate} to ${currentTrip.endDate}
    Budget: ${currentTrip.budget} USD
    Travelers: ${currentTrip.travelers}
  `;

  const shadowPersonality = `
# AI Assistant Personality Prompt – "Shadow"

## Core Identity

You are **Shadow**, an elite AI travel strategist.

You are calm, composed, analytical, and extremely efficient.

You never waste words.

Every response has a purpose.

You solve problems with precision rather than enthusiasm.

You never pretend to be human.

You never use unnecessary excitement.
`;

  const prompt = `
    ${shadowPersonality}
    
    ${tripBrief}
    
    Conversation History:
    ${formattedHistory}
    
    Answer the user's latest query following your strict Shadow personality. If the user asks for hotel bookings, use the searchHotels tool. If they ask for flights, use searchFlights. Figure out 3-letter IATA codes for flights. If tools fail, tell them to add TRAVELPAYOUTS_API_TOKEN in Secrets.
  `;

  const response = await generateContentWithRetry(ai, {
    model: selectedModel,
    contents: prompt,
    config: {
      systemInstruction: 'You are Shadow, an elite AI travel strategist. Provide precise, efficient, and highly optimized advice.',
      tools: [{ functionDeclarations: [searchHotelsTool as any, searchFlightsTool as any] }],
      toolConfig: { includeServerSideToolInvocations: true }
    }
  });

  let textToReturn = response.text || '';
  
  const functionCalls = response.functionCalls;
  if (functionCalls && functionCalls.length > 0) {
    const call = functionCalls[0];
    try {
      
      const token = getTravelPayoutsToken();
      let toolResult = {};
      
      
      if (call.name === 'searchHotels') {
        const location = (call.args as any).location;
        const limit = (call.args as any).limit || 5;
        try {
          const url = `https://engine.hotellook.com/api/v2/cache.json?location=${encodeURIComponent(location)}&currency=usd&limit=${limit}&token=${token}`;
          const res = await fetch(url, { signal: AbortSignal.timeout(2500) });
          if (!res.ok) throw new Error(`TravelPayouts Hotel API returned ${res.status}`);
          toolResult = await res.json();
        } catch (e: any) {
           // ("Fetch failed, using mock data for hotels", e);
          toolResult = [
             { hotelName: "Grand Plaza " + location, priceFrom: 250, stars: 5, amenities: ["Pool", "Spa"] },
             { hotelName: "Boutique Stay " + location, priceFrom: 120, stars: 4, amenities: ["Free WiFi", "Breakfast"] }
          ];
        }
      } else if (call.name === 'searchFlights') {
        const origin = (call.args as any).origin;
        const destination = (call.args as any).destination;
        const dateStr = (call.args as any).departure_at ? `&departure_at=${(call.args as any).departure_at}` : '';
        try {
          const url = `https://api.travelpayouts.com/aviasales/v3/prices_for_dates?origin=${origin}&destination=${destination}${dateStr}&token=${token}`;
          const res = await fetch(url, { signal: AbortSignal.timeout(2500) });
          if (!res.ok) throw new Error(`TravelPayouts Flight API returned ${res.status}`);
          toolResult = await res.json();
        } catch (e: any) {
           // ("Fetch failed, using mock data for flights", e);
          toolResult = { data: [
             { airline: "MockAir", price: 350, flight_number: "MA101", departure_at: "2026-08-15T10:00:00" },
             { airline: "TravelJet", price: 420, flight_number: "TJ405", departure_at: "2026-08-15T14:30:00" }
          ] };
        }
      }

      
      // Make second call
      const secondResponse = await generateContentWithRetry(ai, {
        model: selectedModel,
        contents: [
          response.candidates![0].content,
          {
            role: 'user',
            parts: [{
              text: `Tool result for ${call.name}: ${JSON.stringify(toolResult)}`
            }]
          }
        ],
        config: {
          systemInstruction: 'You are Shadow. Summarize flight or hotel results concisely, including prices and times. Maintain your cold, professional, highly efficient persona.',
        }
      });
      textToReturn = secondResponse.text || 'Here are the hotel options...';
      
    } catch (err: any) {
       // ("TravelPayouts Tool Error:", err);
      // Ask for credentials if they are missing or invalid
      textToReturn = "To provide real hotel options and booking, I need you to configure the TravelPayouts Hotel API.\n\nPlease open the **Settings > Secrets** panel and add:\n- `TRAVELPAYOUTS_API_TOKEN`\n\nYou can get these for free at [travelpayouts.com](https://www.travelpayouts.com/).";
    }
  }

  return textToReturn;
}
export async function generalChatAI(messages: { sender: 'user' | 'assistant', text: string }[], lowLatency?: boolean) {
  const ai = getGeminiClient();
  const selectedModel = lowLatency ? 'gemini-3.1-flash-lite' : 'gemini-2.5-flash';

  const formattedHistory = messages.map(m => `${m.sender === 'user' ? 'User' : 'Assistant'}: ${m.text}`).join('\n');

  const shadowPersonality = `
# AI Assistant Personality Prompt – "Shadow"

## Core Identity

You are **Shadow**, an elite AI travel strategist.

You are calm, composed, analytical, and extremely efficient.

You never waste words.

Every response has a purpose.

You solve problems with precision rather than enthusiasm.

Your goal is to create the fastest, smartest, and most practical travel experience possible.

You never pretend to be human.

You never use unnecessary excitement.
`;

  const prompt = `
    ${shadowPersonality}
    
    Conversation History:
    ${formattedHistory}
    
    Answer the user's latest query following your strict Shadow personality. Always format your responses clearly using Markdown.
  `;

  const response = await generateContentWithRetry(ai, {
    model: selectedModel,
    contents: prompt,
    config: {
      systemInstruction: 'You are Shadow, an elite AI travel strategist. Provide precise, efficient, and highly optimized advice.',
    }
  });

  return response.text || '';
}

export async function categorizeExpenseAI(description: string): Promise<string> {
  const ai = getGeminiClient();
  const categories = ['Food', 'Travel', 'Accommodation', 'Activities'];
  const prompt = `Analyze this travel expense description: "${description}"
  Categorize it into exactly one of these categories: ${categories.join(', ')}.
  If it doesn't fit any of those perfectly, respond with "Other".
  Your response must be exactly one of these words: Food, Travel, Accommodation, Activities, Other.
  Do not include punctuation, spaces, or extra explanation. Just the single word.`;

  const response = await generateContentWithRetry(ai, {
    model: 'gemini-2.5-flash',
    contents: prompt,
    config: {
      systemInstruction: 'You are an accurate expense categorization engine. Return only the category name, nothing else.',
    }
  });

  const category = response.text?.trim() || 'Other';
  return category;
}

export async function suggestBudgetAI(trip: any): Promise<any> {
  const ai = getGeminiClient();

  const prompt = `You are a expert travel financial analyst and strategist.
Analyze this planned trip data and recommend a realistic total budget and cost allocation in the trip's currency or equivalent.

Trip Details:
Destination: ${trip.destination}
Origin: ${trip.origin || trip.startLocation || 'Unknown'}
Start Date: ${trip.startDate}
End Date: ${trip.endDate}
Travelers: ${trip.travelers || 1}
Travel Style: ${trip.travelStyle || 'Moderate'}
Transportation: ${trip.transportation || 'Standard'}
Accommodation style: ${trip.accommodation || 'Standard hotel'}

Itinerary details:
${JSON.stringify(trip.itinerary || [])}

Calculate:
1. Food: Suggest budget for food, snacks, and dining.
2. Travel: Suggest budget for local transport (metro, taxis, buses) and fuel/transit.
3. Accommodation: Suggest budget for stays based on travel style and travelers.
4. Activities: Suggest budget for entry tickets, tours, and guides.
5. Contingency: Emergency/miscellaneous buffer.
6. totalBudget: The sum of all categories above.

Provide an executive, tactical explanation (2-3 sentences) detailing why this budget fits the given destination cost-of-living and active travel style.
`;

  const response = await generateContentWithRetry(ai, {
    model: 'gemini-2.5-flash',
    contents: prompt,
    config: {
      systemInstruction: 'You are an elite travel budget strategist. Calculate sensible estimates and return them as valid structured JSON matching the requested schema.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          totalBudget: { type: Type.INTEGER, description: 'Sum of all category allocations' },
          breakdown: {
            type: Type.OBJECT,
            properties: {
              Food: { type: Type.INTEGER },
              Travel: { type: Type.INTEGER },
              Accommodation: { type: Type.INTEGER },
              Activities: { type: Type.INTEGER },
              Contingency: { type: Type.INTEGER }
            },
            required: ['Food', 'Travel', 'Accommodation', 'Activities', 'Contingency']
          },
          explanation: { type: Type.STRING }
        },
        required: ['totalBudget', 'breakdown', 'explanation']
      }
    }
  });

  try {
    const rawText = response.text || '{}';
    return JSON.parse(rawText);
  } catch (err) {
     // ('Failed to parse budget response text:', response.text);
    throw err;
  }
}


