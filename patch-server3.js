import fs from 'fs';

let content = fs.readFileSync('server.ts', 'utf8');

const regex = /\/\/ 5\. Post-process itinerary using OSRM to add routing details between activities and fetch Wikipedia images[\s\S]*?(?=const savedTrip: Trip = {)/;

const newCode = `// 5. Post-process itinerary using OSRM to add routing details between activities and fetch Wikipedia images
    const destinationImagePromise = fetchWikipediaImage(destination + " city landmarks");

    const enrichedItineraryPromises = result.itinerary.map(async (day: any) => {
      const enrichedActivitiesPromises = day.activities.map(async (curr: any, j: number) => {
        let routingPromise = Promise.resolve(null as any);
        if (j > 0) {
          const prev = day.activities[j - 1];
          routingPromise = getOSRMRoute(prev.latitude, prev.longitude, curr.latitude, curr.longitude);
        }

        const imagePromise = fetchWikipediaImage(curr.name + " " + destination);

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

    `;

content = content.replace(regex, newCode);

fs.writeFileSync('server.ts', content);
