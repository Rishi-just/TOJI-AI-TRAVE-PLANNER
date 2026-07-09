const fs = require('fs');
let content = fs.readFileSync('src/server/ai.ts', 'utf8');

// The original generateItineraryAI starts at: export async function generateItineraryAI
// and ends at the next export async function chatAboutTripAI

const startIdx = content.indexOf('export async function generateItineraryAI');
const endIdx = content.indexOf('export async function chatAboutTripAI');

const originalFunc = content.substring(startIdx, endIdx);

const newFunc = `export async function generateItineraryAI(input: GenerationInput) {
  const ai = getGeminiClient();
  const symbol = input.currencySymbol || '₹';
  const code = input.currencyCode || 'INR';

  const prompt = \`
    Generate a highly customized, day-by-day travel itinerary for a trip to "\${input.destination}".
    
    Trip Details:
    - Starting From: \${input.startLocation}
    - Dates: \${input.startDate} to \${input.endDate}
    - Budget: \${symbol}\${input.budget} \${code} (Total)
    - Travelers: \${input.travelers} person(s)
    - Interests: \${input.interests.join(', ')}
    - Food Preferences: \${input.foodPreferences || 'None'}
    - Accommodation Preference: \${input.accommodation}
    - Transportation Style: \${input.transportation}
    - Travel Style: \${input.travelStyle}
    - Preferred Pace: \${input.preferredPace}
    - Accessibility Needs: \${input.accessibilityNeeds || 'None'}
    
    Real-Time Weather Context (from live forecast):
    \${input.weatherForecast || 'Sunny/mild conditions expected.'}
    
    IMPORTANT RULES:
    1. NEVER generate fake place names like "Morning Activity", "Local Spot", "Restaurant", "Cafe". Every single activity must use a real-world, specific name.
    2. If the weather forecast indicates RAIN or unfavorable weather on any day, adapt that day's schedule to emphasize indoor activities.
    3. Ensure the itinerary budget aligns with the user's budget. Keep estimated costs realistic.
  \`;

  // Step 1: Generate itinerary with Maps Grounding to get real places and URLs
  console.log("Generating itinerary with Maps Grounding...");
  let step1Text = "";
  let mapsGroundingContext = "";
  try {
    const response1 = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt + "\\n\\nProvide the itinerary with rich details. You MUST use the googleMaps tool to ground your response in real places and get accurate information.",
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
          return \`Place: \${c.maps.title}, Maps URI: \${c.maps.uri}\`;
        }
        return '';
      }).filter(Boolean).join('\\n');
    }
  } catch (err) {
    console.error("Step 1 (Maps Grounding) failed, proceeding directly to JSON:", err);
  }

  // Step 2: Parse into JSON schema
  console.log("Parsing itinerary into JSON...");
  const parsePrompt = step1Text ? 
    \`Parse the following travel itinerary into JSON according to the schema. 
    Ensure to capture all places, estimated costs, and durations. 
    Estimate latitude and longitude coordinates accurately for the real places if not provided.
    Map URLs from Google Maps:
    \${mapsGroundingContext}
    
    Itinerary:
    \${step1Text}\` : prompt;

  const response = await ai.models.generateContent({
    model: 'gemini-3.5-flash',
    contents: parsePrompt,
    config: {
      systemInstruction: \`You are a world-class luxury AI Travel Agent. You generate precise, beautifully structured, real-world travel itineraries in JSON. You strictly respect user budget, interests, pace, food preferences, and real-time weather constraints.\`,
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
`;

content = content.replace(originalFunc, newFunc);
fs.writeFileSync('src/server/ai.ts', content);
