const fs = require('fs');
let content = fs.readFileSync('src/pages/TravelMap.tsx', 'utf8');

content = content.replace(
`type MapMarker = {
  id: string;
  lat: number;
  lon: number;
  name: string;
  type: 'default' | 'hotel' | 'food' | 'attraction';
};`,
`type MapMarker = {
  id: string;
  lat: number;
  lon: number;
  name: string;
  type: 'default' | 'hotel' | 'food' | 'attraction';
  image?: string;
  rating?: number;
  reviews?: string[];
  website?: string;
  address?: string;
  estimatedCost?: number;
};`);

content = content.replace(
`                  newMarkers.push({
                    id: activity.id || Math.random().toString(),
                    lat: activity.latitude,
                    lon: activity.longitude,
                    name: activity.name,
                    type
                  });`,
`                  newMarkers.push({
                    id: activity.id || Math.random().toString(),
                    lat: activity.latitude,
                    lon: activity.longitude,
                    name: activity.name,
                    type,
                    image: activity.image,
                    rating: activity.rating,
                    reviews: activity.reviews,
                    website: activity.website,
                    address: activity.address,
                    estimatedCost: activity.estimatedCost
                  });`);

content = content.replace(
`            <Marker key={marker.id} position={[marker.lat, marker.lon]} icon={getCustomIcon(marker.type)}>
              <Popup className="custom-popup">
                <div className="p-1">
                  <div className="font-bold text-slate-800 mb-2">{marker.name}</div>
                  <div className="flex gap-2 mb-3">
                    <button onClick={() => updateMarkerType(marker.id, 'hotel')} className={\`p-1.5 rounded \${marker.type === 'hotel' ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}\`} title="Hotel"><Home size={14} /></button>
                    <button onClick={() => updateMarkerType(marker.id, 'food')} className={\`p-1.5 rounded \${marker.type === 'food' ? 'bg-orange-100 text-orange-600' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}\`} title="Food"><Coffee size={14} /></button>
                    <button onClick={() => updateMarkerType(marker.id, 'attraction')} className={\`p-1.5 rounded \${marker.type === 'attraction' ? 'bg-green-100 text-green-600' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}\`} title="Attraction"><Camera size={14} /></button>
                  </div>
                  <button onClick={() => removeMarker(marker.id)} className="text-xs text-rose-500 flex items-center gap-1 hover:text-rose-700 font-medium">
                    <Trash2 size={12} /> Remove Pin
                  </button>
                </div>
              </Popup>
            </Marker>`,
`            <Marker key={marker.id} position={[marker.lat, marker.lon]} icon={getCustomIcon(marker.type)}>
              <Popup className="custom-popup" minWidth={250}>
                <div className="p-0 overflow-hidden rounded-lg flex flex-col">
                  {marker.image && (
                    <img src={marker.image} alt={marker.name} className="w-full h-32 object-cover" />
                  )}
                  <div className="p-3">
                    <div className="font-bold text-slate-800 mb-1 leading-tight">{marker.name}</div>
                    
                    {(marker.rating || marker.estimatedCost) && (
                      <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                        {marker.rating && <span>⭐ {marker.rating}/5</span>}
                        {marker.estimatedCost && <span>\${marker.estimatedCost}</span>}
                      </div>
                    )}
                    
                    {marker.address && (
                      <p className="text-xs text-slate-500 mb-2 truncate" title={marker.address}>
                        {marker.address}
                      </p>
                    )}

                    {marker.reviews && marker.reviews.length > 0 && (
                      <div className="text-xs italic text-slate-600 mb-3 border-l-2 border-slate-200 pl-2">
                        "{marker.reviews[0]}"
                      </div>
                    )}
                    
                    <div className="flex gap-2 mb-3">
                      {marker.website && (
                        <a href={marker.website} target="_blank" rel="noreferrer" className="flex-1 bg-violet-100 text-violet-700 py-1.5 px-2 rounded font-medium text-xs text-center hover:bg-violet-200 transition-colors">
                          Visit Site
                        </a>
                      )}
                      <button onClick={() => updateMarkerType(marker.id, 'hotel')} className={\`p-1.5 rounded \${marker.type === 'hotel' ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}\`} title="Hotel"><Home size={14} /></button>
                      <button onClick={() => updateMarkerType(marker.id, 'food')} className={\`p-1.5 rounded \${marker.type === 'food' ? 'bg-orange-100 text-orange-600' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}\`} title="Food"><Coffee size={14} /></button>
                      <button onClick={() => updateMarkerType(marker.id, 'attraction')} className={\`p-1.5 rounded \${marker.type === 'attraction' ? 'bg-green-100 text-green-600' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}\`} title="Attraction"><Camera size={14} /></button>
                    </div>
                    
                    <button onClick={() => removeMarker(marker.id)} className="text-xs text-rose-500 flex items-center justify-center gap-1 hover:text-rose-700 font-medium w-full pt-2 border-t border-slate-100">
                      <Trash2 size={12} /> Remove Pin
                    </button>
                  </div>
                </div>
              </Popup>
            </Marker>`);

fs.writeFileSync('src/pages/TravelMap.tsx', content);
