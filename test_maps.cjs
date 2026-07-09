(async () => {
  const { GoogleGenAI, Type } = require('@google/genai');
  require('dotenv').config();
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  
  const response1 = await ai.models.generateContent({
    model: 'gemini-3.5-flash',
    contents: "Create a 1 day itinerary for Paris.",
    config: {
      tools: [{ googleMaps: {} }],
    }
  });
  
  console.log("Response text:", response1.text);
  console.log("Chunks:", JSON.stringify(response1.candidates?.[0]?.groundingMetadata?.groundingChunks, null, 2));
})();
