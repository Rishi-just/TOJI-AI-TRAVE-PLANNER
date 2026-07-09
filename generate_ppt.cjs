const pptxgen = require('pptxgenjs');

let pres = new pptxgen();
pres.layout = 'LAYOUT_16x9';

const addTitleSlide = (title, subtitle) => {
    let slide = pres.addSlide();
    slide.background = { color: "08070B" };
    slide.addText(title, { x: 1, y: 2.5, w: 8, h: 1, fontSize: 44, color: "A78BFA", align: "center", bold: true });
    slide.addText(subtitle, { x: 1, y: 3.5, w: 8, h: 1, fontSize: 24, color: "CBD5E1", align: "center" });
};

const addSlide = (title, contentArray) => {
    let slide = pres.addSlide();
    slide.background = { color: "08070B" };
    slide.addText(title, { x: 0.5, y: 0.5, w: 9, h: 0.8, fontSize: 32, color: "A78BFA", bold: true });
    let textObjects = contentArray.map(item => ({ text: item, options: { bullet: true, breakLine: true } }));
    slide.addText(textObjects, { x: 0.5, y: 1.5, w: 9, h: 3.5, fontSize: 20, color: "E2E8F0" });
};

// 0. Project Title
addTitleSlide("TOJI AI TRAVEL PLANNER", "A Smart, All-In-One Travel Companion\n\nDeveloped in AI Studio");

// 1. Problem Statement
addSlide("1. Problem Statement", [
    "Travel planning is often fragmented and overwhelming.",
    "Travelers juggle multiple tools for itineraries, weather, packing, and budgets.",
    "Lack of personalized, context-aware suggestions (weather, culture).",
    "Managing bookings and expenses across different platforms leads to confusion."
]);

// 2. Project Overview
addSlide("2. Project Overview", [
    "An AI-powered, full-stack travel planning application.",
    "Unifies all travel necessities into a single intuitive dashboard.",
    "Generates smart itineraries, dynamic packing lists, and visual travel maps.",
    "Streamlines budget tracking and bookings management.",
    "Uses advanced AI to customize trips based on traveler interests and travel style."
]);

// 3. Tech Stack
addSlide("3. Tech Stack", [
    "Frontend: React 18, Vite, TypeScript",
    "Styling: Tailwind CSS, Lucide React (Icons)",
    "Map Integration: React Leaflet, OpenStreetMap",
    "Backend: Node.js, Express",
    "AI Engine: Google Gemini API",
    "Persistence: Local Storage & JSON-based server DB"
]);

// 4. Architecture and Workflow
addSlide("4. Architecture and Workflow", [
    "Client-Server Architecture.",
    "Frontend sends user preferences and constraints to Backend via API.",
    "Backend interfaces with Gemini AI to generate structured itineraries and insights.",
    "State is managed in React and persisted across sessions using LocalStorage.",
    "Express backend serves both the React application and API endpoints."
]);

// 5. Key Features
addSlide("5. Key Features", [
    "AI Trip Planner: Context-aware itinerary generation.",
    "Interactive Travel Map: Visualizing destinations and custom markers.",
    "Smart Packing Suggestions: Culturally and weather-appropriate packing lists.",
    "Budget Planner: Track expenses and manage travel funds.",
    "Weather Tracker: Real-time and forecasted conditions.",
    "Bookings & Journal: Centralized reservation storage and personal travel diary."
]);

// 6. Demo / Sample Output
addSlide("6. Demo / Sample Output", [
    "User selects destination: 'Tokyo, Japan', Travel Style: 'Balanced', Interests: 'Local Food, History'.",
    "AI generates a day-by-day itinerary with specific locations.",
    "Packing feature suggests modest clothing for temples and adapters for electronics.",
    "Map feature automatically centers on Tokyo and plots points of interest.",
    "Dashboard displays trip progress, upcoming events, and weather."
]);

// 7. Future Enhancements
addSlide("7. Future Enhancements", [
    "Real-time collaborative planning with multiple users.",
    "Direct API integrations with airlines and hotel booking platforms.",
    "Live flight tracking and push notifications for delays.",
    "Mobile applications for iOS and Android.",
    "Multi-language support for international travelers."
]);

// 8. Project Structure
addSlide("8. Project Structure", [
    "src/pages/: Contains distinct views (Dashboard, AI Trip Planner, Travel Map, etc.)",
    "src/server/: Backend Express logic and AI integration",
    "src/App.tsx: Main application layout and sidebar navigation",
    "server.ts: Full-stack entry point combining Vite middleware and API routes",
    "package.json & vite.config.ts: Build and dependency management"
]);

// 9. Conclusion
addSlide("9. Conclusion", [
    "Toji AI Travel Planner redefines the travel planning experience.",
    "Eliminates the friction of context-switching between different travel apps.",
    "Empowers users to travel smarter, with culturally and geographically aware insights.",
    "Demonstrates the power of integrating Generative AI into practical utility applications."
]);

// 10. Thank You
addTitleSlide("Thank You", "Any Questions?\n\nEnjoy Your Next Trip with Toji!");

pres.writeFile({ fileName: "public/Toji_AI_Travel_Planner_Presentation.pptx" }).then(() => {
    console.log("PPT generated successfully!");
}).catch(err => {
    console.error("Error generating PPT:", err);
});
