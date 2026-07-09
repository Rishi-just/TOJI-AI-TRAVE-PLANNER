const fs = require('fs');
let content = fs.readFileSync('src/pages/TravelMap.tsx', 'utf8');

content = content.replace(
  'const res = await fetch(https://nominatim.openstreetmap.org/search?format=json&q={encodeURIComponent(query)});',
  'const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}`);'
);

content = content.replace(
  '{plannedTrip ? Exploring {plannedTrip.destination} : \'Navigate the battlefield.\'}',
  '{plannedTrip ? `Exploring ${plannedTrip.destination}` : \'Navigate the battlefield.\'}'
);

content = content.replace(
  '{plannedTrip ? Exploring \\${plannedTrip.destination} : \'Navigate the battlefield.\'}',
  '{plannedTrip ? `Exploring ${plannedTrip.destination}` : \'Navigate the battlefield.\'}'
);


fs.writeFileSync('src/pages/TravelMap.tsx', content);
