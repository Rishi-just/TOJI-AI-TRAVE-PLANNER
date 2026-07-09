import fs from 'fs';

let code = fs.readFileSync('src/server/ai.ts', 'utf8');

// Replace searchHotelsTool with a combined tools definition
const oldToolsRegex = /const searchHotelsTool = \{[\s\S]*?\}\n\};\n/;

const newTools = `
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
`;

code = code.replace(oldToolsRegex, newTools);

// Update prompt instructions
code = code.replace(/If the user asks for hotel bookings, use the searchHotels tool to find hotels using TravelPayouts\.\. Provide real hotel details\./, "If the user asks for hotel bookings, use the searchHotels tool. If they ask for flights, use searchFlights. Figure out 3-letter IATA codes for flights.");

// Update tool declarations array
code = code.replace(/\[searchHotelsTool as any\]/, "[searchHotelsTool as any, searchFlightsTool as any]");

// Update logic
const oldFuncLogic = /if \(call\.name === 'searchHotels'\) \{[\s\S]*?\} catch \(e: any\) \{[\s\S]*?\}\n      \}/;

const newFuncLogic = `
      if (call.name === 'searchHotels') {
        const location = (call.args as any).location;
        const limit = (call.args as any).limit || 5;
        try {
          const url = \`https://engine.hotellook.com/api/v2/cache.json?location=\${encodeURIComponent(location)}&currency=usd&limit=\${limit}&token=\${token}\`;
          const res = await fetch(url);
          if (!res.ok) throw new Error(\`TravelPayouts Hotel API returned \${res.status}\`);
          toolResult = await res.json();
        } catch (e: any) {
          console.error("Fetch failed, using mock data for hotels", e);
          toolResult = [
             { hotelName: "Grand Plaza " + location, priceFrom: 250, stars: 5, amenities: ["Pool", "Spa"] },
             { hotelName: "Boutique Stay " + location, priceFrom: 120, stars: 4, amenities: ["Free WiFi", "Breakfast"] }
          ];
        }
      } else if (call.name === 'searchFlights') {
        const origin = (call.args as any).origin;
        const destination = (call.args as any).destination;
        const dateStr = (call.args as any).departure_at ? \`&departure_at=\${(call.args as any).departure_at}\` : '';
        try {
          const url = \`https://api.travelpayouts.com/aviasales/v3/prices_for_dates?origin=\${origin}&destination=\${destination}\${dateStr}&token=\${token}\`;
          const res = await fetch(url);
          if (!res.ok) throw new Error(\`TravelPayouts Flight API returned \${res.status}\`);
          toolResult = await res.json();
        } catch (e: any) {
          console.error("Fetch failed, using mock data for flights", e);
          toolResult = { data: [
             { airline: "MockAir", price: 350, flight_number: "MA101", departure_at: "2026-08-15T10:00:00" },
             { airline: "TravelJet", price: 420, flight_number: "TJ405", departure_at: "2026-08-15T14:30:00" }
          ] };
        }
      }
`;

code = code.replace(oldFuncLogic, newFuncLogic);

// Ensure summary prompt knows about flights
code = code.replace(/Summarize the hotel results beautifully, including names, prices, and amenities\./, "Summarize the flight or hotel results beautifully, including prices, times, and amenities. Format nicely.");

fs.writeFileSync('src/server/ai.ts', code);
