const fs = require('fs');

function replaceFile(path, replacements) {
    let file = fs.readFileSync(path, 'utf8');
    for (const [search, replace] of replacements) {
        file = file.split(search).join(replace);
    }
    fs.writeFileSync(path, file);
}

replaceFile('src/pages/Itineraries.tsx', [
    ['Tactical Operations', 'Trip Overview'],
    ['Tactical Packing Manifest', 'Packing List'],
    ['Generate Strategic PDF', 'Download PDF'],
    ['Strategic Day-by-Day Schedule', 'Day-by-Day Itinerary']
]);

replaceFile('src/pages/BudgetPlanner.tsx', [
    ['Tactical Financial Analysis', 'Financial Breakdown']
]);

replaceFile('src/pages/Dashboard.tsx', [
    ['Tactical Conditions: Favorable', 'Weather: Good'],
    ['Syncing tactical meteorology...', 'Loading weather data...']
]);

replaceFile('src/utils/pdfGenerator.ts', [
    ['strategic brief', 'itinerary'],
    ["OPERATIONAL SECURITY SYSTEM (OSS)  |  TOJI'S TACTICAL SUITE", 'Aura AI Travel Planner'],
    ["TOJI'S STRATEGIC INTEL BRIEFING", 'Travel Itinerary'],
    ['TACTICAL METADATA', 'TRIP DETAILS'],
    ['Strategic Style', 'Travel Style'],
    ['TACTICAL GEAR & MANIFEST', 'PACKING LIST'],
    ['Tactical Gear & Packing Manifest', 'Packing List'],
    ['Tactical Packing Manifest', 'Packing List'],
    ['Strategic packing lists and gear inventories have been excluded from this briefing package.', 'The packing list has been excluded from this document.'],
    ['Strategic Day-by-Day Schedule', 'Day-by-Day Itinerary'],
    ['EMERGENCY PROTOCOLS & TACTICAL BACKUP', 'Emergency Contacts & Helpful Info'],
    ['Toji_Strategic_Plan_', 'Aura_Itinerary_']
]);

replaceFile('src/server/ai.ts', [
    ['executive, tactical explanation', 'clear explanation']
]);

