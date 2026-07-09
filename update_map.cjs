const fs = require('fs');
let content = fs.readFileSync('src/pages/TravelMap.tsx', 'utf8');

const newUseEffect = `  // Load trip
  useEffect(() => {
    const loadTrip = async () => {
      const tripStr = localStorage.getItem('planned_trip');
      if (tripStr) {
        try {
          const trip = JSON.parse(tripStr);
          setPlannedTrip(trip);
          
          if (trip.itinerary && trip.itinerary.length > 0) {
            const newMarkers = [];
            let firstLat = null;
            let firstLon = null;
            
            trip.itinerary.forEach((day) => {
              day.activities.forEach((activity) => {
                if (activity.latitude && activity.longitude) {
                  if (firstLat === null) {
                    firstLat = activity.latitude;
                    firstLon = activity.longitude;
                  }
                  
                  let type = 'attraction';
                  if (activity.timeSlot === 'dinner' || activity.timeSlot === 'lunch' || activity.name.toLowerCase().includes('restaurant')) {
                    type = 'food';
                  } else if (activity.name.toLowerCase().includes('hotel') || activity.name.toLowerCase().includes('resort')) {
                    type = 'hotel';
                  }
                  
                  newMarkers.push({
                    id: activity.id || Math.random().toString(),
                    lat: activity.latitude,
                    lon: activity.longitude,
                    name: activity.name,
                    type
                  });
                }
              });
            });
            
            if (newMarkers.length > 0) {
              setMarkers(newMarkers);
              if (firstLat !== null && firstLon !== null) {
                setMapCenter([firstLat, firstLon]);
                setMapZoom(13);
              }
            } else if (trip.destination) {
              handleSearch(trip.destination);
            }
          } else if (trip.destination && markers.length === 0) {
            handleSearch(trip.destination);
          }
        } catch (e) {}
      }
    };
    loadTrip();
  }, []);`;

content = content.replace(/  \/\/ Load trip\s+useEffect\(\(\) => {[\s\S]*?    }\s+},\s*\[\]\);/m, newUseEffect);

fs.writeFileSync('src/pages/TravelMap.tsx', content);
