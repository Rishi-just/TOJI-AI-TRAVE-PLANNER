const fs = require('fs');
let content = fs.readFileSync('src/pages/TravelMap.tsx', 'utf8');

content = content.replace(
  /const res = await fetch\(`https:\/\/nominatim\.openstreetmap\.org\/search\?format=json&q=\$\{encodeURIComponent\(query\)\}`\);\s+const data = await res\.json\(\);\s+if \(data && data\.length > 0\) \{\s+const lat = parseFloat\(data\[0\]\.lat\);\s+const lon = parseFloat\(data\[0\]\.lon\);\s+setMapCenter\(\[lat, lon\]\);\s+setMapZoom\(13\);\s+const newMarker: MapMarker = \{\s+id: Date\.now\(\)\.toString\(\),\s+lat,\s+lon,\s+name: data\[0\]\.display_name\.split\(','\)\[0\],\s+type: 'default'\s+\};/m,
  `const res = await fetch(\`https://geocoding-api.open-meteo.com/v1/search?name=\${encodeURIComponent(query)}&count=1&language=en&format=json\`);
      const data = await res.json();
      if (data && data.results && data.results.length > 0) {
        const lat = parseFloat(data.results[0].latitude);
        const lon = parseFloat(data.results[0].longitude);
        setMapCenter([lat, lon]);
        setMapZoom(13);
        
        const newMarker: MapMarker = {
          id: Date.now().toString(),
          lat,
          lon,
          name: data.results[0].name,
          type: 'default'
        };`
);

fs.writeFileSync('src/pages/TravelMap.tsx', content);
