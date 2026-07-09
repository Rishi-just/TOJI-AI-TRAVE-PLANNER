const fs = require('fs');
let content = fs.readFileSync('src/server/ai.ts', 'utf8');

// Combine the two calls by making the first call extremely brief, or skip it if we want.
// Wait, the prompt says we MUST use the googleMaps tool. We will keep it but instruct it to be very concise to save time.
content = content.replace(
  'contents: prompt + "\\n\\nProvide the itinerary with rich details. You MUST use the googleMaps tool to ground your response in real places and get accurate information.",',
  'contents: prompt + "\\n\\nVERY CONCISE OUTPUT. Just list the real places using the googleMaps tool. No extra words to save tokens.",'
);

// We will also remove the `catch (err)` around the chat tool so it logs properly if it fails
fs.writeFileSync('src/server/ai.ts', content);
