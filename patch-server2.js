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

if (!content.includes('fetchWikipediaImage')) {
  content = content.replace("export async function getOSRMRoute", helperCode + "\nexport async function getOSRMRoute");
}

let lines = content.split('\n');
let newLines = [];
let i = 0;
while (i < lines.length) {
  if (lines[i].includes('// 5. Post-process itinerary using OSRM')) {
    newLines.push('    // 5. Post-process itinerary using OSRM to add routing details between activities and fetch Wikipedia images');
    newLines.push('    const enrichedItinerary = [];');
    newLines.push('    const destinationImage = await fetchWikipediaImage(destination + " city landmarks");');
    
    // skip until we find `const savedTrip: Trip = {`
    while (i < lines.length && !lines[i].includes('const savedTrip: Trip = {')) {
      i++;
    }
    
    newLines.push(`
    for (const day of result.itinerary) {
      const enrichedActivities = [];
      for (let j = 0; j < day.activities.length; j++) {
        const curr = day.activities[j];
        
        let routing = null;
        if (j > 0) {
          const prev = day.activities[j - 1];
          routing = await getOSRMRoute(prev.latitude, prev.longitude, curr.latitude, curr.longitude);
        }

        const activityImage = await fetchWikipediaImage(curr.name + " " + destination);

        enrichedActivities.push({
          ...curr,
          id: 'activity-' + Math.random().toString(36).substring(2, 9),
          travelTimeFromPrev: routing ? routing.duration : undefined,
          distanceFromPrev: routing ? routing.distance : undefined,
          geometry: routing ? routing.geometry : undefined,
          image: activityImage,
        });
      }
      enrichedItinerary.push({
        ...day,
        activities: enrichedActivities
      });
    }

    const savedTrip: Trip = {
`);
    
    // now we need to continue but inject `image: destinationImage || '...'` at the end of the object
    while (i < lines.length && !lines[i].includes('createdAt: new Date().toISOString()')) {
      i++;
      newLines.push(lines[i]);
    }
    
    // now we added `createdAt: new Date().toISOString()`
    // next line should be `chatHistory` stuff... wait, `createdAt` is the last one
    newLines.pop(); // remove `createdAt: new Date().toISOString()`
    newLines.push('      createdAt: new Date().toISOString(),');
    newLines.push("      image: destinationImage || 'https://images.unsplash.com/photo-1500835556837-99ac94a94552?auto=format&fit=crop&q=80&w=1200'");
    
    i++;
  } else {
    newLines.push(lines[i]);
    i++;
  }
}

fs.writeFileSync('server.ts', newLines.join('\n'));
