const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf8');

// Disable OSRM
content = content.replace(/async function getOSRMRoute[\s\S]*?geometry: null,\n  };\n}/m, `async function getOSRMRoute(lat1: number, lon1: number, lat2: number, lon2: number) {
  const dist = haversineDistance(lat1, lon1, lat2, lon2);
  const drivingTime = Math.round(dist * 1.5 + 5);
  return {
    distance: dist.toFixed(1) + ' km',
    duration: drivingTime + ' mins',
    geometry: null,
  };
}`);

fs.writeFileSync('server.ts', content);
