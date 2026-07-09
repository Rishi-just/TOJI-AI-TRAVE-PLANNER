import fs from 'fs';

let content = fs.readFileSync('server.ts', 'utf8');

const helperCode = `
async function fetchWikipediaImage(query: string): Promise<string | undefined> {
  try {
    const url = \`https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=\${encodeURIComponent(query)}&gsrlimit=1&prop=pageimages&piprop=original|thumbnail&pithumbsize=800&format=json&origin=*\`;
    const res = await fetch(url);
    const data = await res.json();
    if (data && data.query && data.query.pages) {
      const pages = Object.values(data.query.pages) as any[];
      if (pages.length > 0) {
        const page = pages[0];
        if (page.original && page.original.source) {
          return page.original.source;
        } else if (page.thumbnail && page.thumbnail.source) {
          return page.thumbnail.source;
        }
      }
    }
  } catch (err) {
    console.error("Wiki image error:", err);
  }
  return undefined;
}
`;

content = content.replace("export async function getOSRMRoute", helperCode + "\nexport async function getOSRMRoute");

const processCode = `
    // 5. Post-process itinerary using OSRM to add routing details between activities and fetch Wikipedia images
    const enrichedItinerary = [];
    const destinationImage = await fetchWikipediaImage(destination + " city landmarks");
    for (const day of result.itinerary) {
      const enrichedActivities = [];
      for (let i = 0; i < day.activities.length; i++) {
        const curr = day.activities[i];
        
        let routing = null;
        if (i > 0) {
          const prev = day.activities[i - 1];
          // Get directions from prev to curr
          routing = await getOSRMRoute(prev.latitude, prev.longitude, curr.latitude, curr.longitude);
        }

        const activityImage = await fetchWikipediaImage(curr.name + " " + destination);

        enrichedActivities.push({
          ...curr,
          id: 'activity-' + Math.random().toString(36).substring(2, 9),
          travelTimeFromPrev: routing ? routing.duration : undefined,
          distanceFromPrev: routing ? routing.distance : undefined,
          geometry: routing ? routing.geometry : undefined, // polyline path
          image: activityImage,
        });
      }
      enrichedItinerary.push({
        ...day,
        activities: enrichedActivities
      });
    }

    const savedTrip: Trip = {
      id: 'trip-' + Math.random().toString(36).substring(2, 9),
      userId,
      destination,
      startLocation: startLocation || 'Home',
      startDate,
      endDate,
      budget: budget || 1000,
      currencySymbol: currencySymbol || '₹',
      travelers: travelers || 1,
      interests: interests || [],
      foodPreferences: foodPreferences || '',
      accommodation: accommodation || 'Hotel',
      transportation: transportation || 'Transit',
      travelStyle: travelStyle || 'Standard',
      preferredPace: preferredPace || 'Moderate',
      accessibilityNeeds: accessibilityNeeds || '',
      itinerary: enrichedItinerary,
      packingList: result.packingList.map((p: any) => ({ ...p, id: 'pkg-' + Math.random().toString(36).substring(2, 9) })),
      expenses: [],
      chatHistory: [],
      createdAt: new Date().toISOString(),
      image: destinationImage || 'https://images.unsplash.com/photo-1500835556837-99ac94a94552?auto=format&fit=crop&q=80&w=1200'
    };
`;

content = content.replace(/\/\/ 5\. Post-process itinerary using OSRM.*createdAt: new Date\(\)\.toISOString\(\),\n    \};/s, processCode.trim());

fs.writeFileSync('server.ts', content);
