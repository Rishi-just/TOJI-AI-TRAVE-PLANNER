import React, { useState, useEffect, useRef } from 'react';
import { Search, Layers, Crosshair, Map as MapIcon, Route, Trash2, Home, Coffee, Camera } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents, ZoomControl, Polyline } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useFirebase } from '../context/FirebaseContext';
import { saveEntity } from '../lib/firebase';

// Fix for leaflet markers
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Map View Changer
function ChangeView({ center, zoom }: { center: [number, number], zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [center, zoom, map]);
  return null;
}

// Map Click Handler for adding markers
function MapClickHandler({ onAddMarker }: { onAddMarker: (latlng: L.LatLng) => void }) {
  useMapEvents({
    contextmenu(e) {
      onAddMarker(e.latlng);
    }
  });
  return null;
}

type MapMarker = {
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
};

const MAP_STYLES = {
  voyager: { name: 'Voyager', url: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png' },
  dark: { name: 'Dark Matter', url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png' },
  street: { name: 'Street', url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png' }
};

export default function TravelMap() {
  const { user } = useFirebase();
  const [plannedTrip, setPlannedTrip] = useState<any>(null);
  const [mapCenter, setMapCenter] = useState<[number, number]>([35.6762, 139.6503]); 
  const [mapZoom, setMapZoom] = useState(12);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [markers, setMarkers] = useState<MapMarker[]>(() => {
    const saved = localStorage.getItem('map_markers');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return [];
  });
  
  const [isSearching, setIsSearching] = useState(false);
  const [mapStyle, setMapStyle] = useState<keyof typeof MAP_STYLES>('voyager');
  const [showRoute, setShowRoute] = useState(true);

  const isFirstRender = useRef(true);

  // Save markers
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    saveEntity('map_markers', markers, user?.uid);
  }, [markers, user?.uid]);

  // Sync state on firebase load/unload
  useEffect(() => {
    const handleSync = () => {
      const saved = localStorage.getItem('map_markers');
      if (saved) {
        try { setMarkers(JSON.parse(saved)); } catch (e) {}
      } else {
        setMarkers([]);
      }

      const tripStr = localStorage.getItem('planned_trip');
      if (tripStr) {
        try { setPlannedTrip(JSON.parse(tripStr)); } catch (e) {}
      } else {
        setPlannedTrip(null);
      }
    };

    window.addEventListener('local-storage-sync', handleSync);
    return () => window.removeEventListener('local-storage-sync', handleSync);
  }, []);

  // Load trip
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
                    type,
                    image: activity.image,
                    rating: activity.rating,
                    reviews: activity.reviews,
                    website: activity.website,
                    address: activity.address,
                    estimatedCost: activity.estimatedCost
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
  }, []);

  const getCustomIcon = (type: string) => {
    let color = 'violet';
    if (type === 'hotel') color = 'blue';
    if (type === 'food') color = 'orange';
    if (type === 'attraction') color = 'green';
    
    return new L.Icon({
      iconUrl: `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-${color}.png`,
      shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [1, -34],
      shadowSize: [41, 41]
    });
  };

  const handleSearch = async (query: string) => {
    if (!query) return;
    setIsSearching(true);
    try {
      const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1&language=en&format=json`);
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
        };
        setMarkers(prev => [...prev, newMarker]);
      }
    } catch (e) {
      console.error("Geocoding failed", e);
    } finally {
      setIsSearching(false);
    }
  };

  const onSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSearch(searchQuery);
  };

  const locateUser = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        const { latitude, longitude } = pos.coords;
        setMapCenter([latitude, longitude]);
        setMapZoom(14);
        setMarkers(prev => [...prev, {
          id: 'user-loc-' + Date.now(),
          lat: latitude,
          lon: longitude,
          name: 'Your Location',
          type: 'default'
        }]);
      });
    }
  };

  const addMarkerFromClick = (latlng: L.LatLng) => {
    setMarkers(prev => [...prev, {
      id: Date.now().toString(),
      lat: latlng.lat,
      lon: latlng.lng,
      name: 'Custom Location',
      type: 'default'
    }]);
  };

  const updateMarkerType = (id: string, type: MapMarker['type']) => {
    setMarkers(prev => prev.map(m => m.id === id ? { ...m, type } : m));
  };
  
  const removeMarker = (id: string) => {
    setMarkers(prev => prev.filter(m => m.id !== id));
  };

  const routePositions: [number, number][] = markers.map(m => [m.lat, m.lon]);

  return (
    <main className="flex-1 flex flex-col p-8 z-10 h-screen relative">
      <header className="mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight">Interactive Map</h2>
          <p className="text-slate-400 text-sm mt-1">
            {plannedTrip ? `Exploring ${plannedTrip.destination}` : 'Navigate the battlefield.'}
          </p>
          <p className="text-xs text-violet-400 mt-2">Right-click on the map to drop a custom pin.</p>
        </div>
        
        <form onSubmit={onSearchSubmit} className="flex items-center gap-2">
          <div className="relative w-[280px] flex items-center bg-[#13141F] border border-white/5 rounded-xl h-11 shadow-inner">
            <Search className="absolute left-4 text-slate-500" size={16} />
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search places..." 
              className="w-full bg-transparent border-none h-full pl-11 pr-4 text-sm text-slate-200 focus:outline-none placeholder:text-slate-600"
            />
            {isSearching && (
              <div className="absolute right-4 w-4 h-4 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
            )}
          </div>
          <button type="button" onClick={locateUser} className="h-11 px-4 rounded-xl bg-[#13141F] border border-white/5 flex items-center gap-2 text-slate-400 hover:text-violet-400 transition-colors shadow-lg">
            <Crosshair size={18} />
          </button>
        </form>
      </header>

      <div className="flex-1 rounded-[32px] border border-white/10 bg-[#110E18] overflow-hidden relative shadow-2xl z-0">
        <MapContainer 
          center={mapCenter} 
          zoom={mapZoom} 
          zoomControl={false}
          style={{ height: '100%', width: '100%', zIndex: 0 }}
        >
          <TileLayer
            attribution='&copy; OpenStreetMap contributors'
            url={MAP_STYLES[mapStyle].url}
          />
          <ChangeView center={mapCenter} zoom={mapZoom} />
          <ZoomControl position="bottomright" />
          <MapClickHandler onAddMarker={addMarkerFromClick} />
          
          {showRoute && routePositions.length > 1 && (
            <Polyline positions={routePositions} color="#8b5cf6" weight={4} dashArray="10, 10" opacity={0.7} />
          )}
          
          {markers.map((marker) => (
            <Marker key={marker.id} position={[marker.lat, marker.lon]} icon={getCustomIcon(marker.type)}>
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
                        {marker.estimatedCost && <span>${marker.estimatedCost}</span>}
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
                      <button onClick={() => updateMarkerType(marker.id, 'hotel')} className={`p-1.5 rounded ${marker.type === 'hotel' ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`} title="Hotel"><Home size={14} /></button>
                      <button onClick={() => updateMarkerType(marker.id, 'food')} className={`p-1.5 rounded ${marker.type === 'food' ? 'bg-orange-100 text-orange-600' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`} title="Food"><Coffee size={14} /></button>
                      <button onClick={() => updateMarkerType(marker.id, 'attraction')} className={`p-1.5 rounded ${marker.type === 'attraction' ? 'bg-green-100 text-green-600' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`} title="Attraction"><Camera size={14} /></button>
                    </div>
                    
                    <button onClick={() => removeMarker(marker.id)} className="text-xs text-rose-500 flex items-center justify-center gap-1 hover:text-rose-700 font-medium w-full pt-2 border-t border-slate-100">
                      <Trash2 size={12} /> Remove Pin
                    </button>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
        
        {/* Floating Toolbar */}
        <div className="absolute top-6 left-6 z-[10] flex flex-col gap-2">
          <div className="bg-black/60 backdrop-blur-md rounded-2xl border border-white/10 p-4 shadow-xl w-48">
            <h4 className="text-white font-medium text-sm mb-3 flex items-center gap-2">
              <Layers size={16} className="text-violet-400" /> Map Style
            </h4>
            <div className="flex flex-col gap-1 mb-4 border-b border-white/10 pb-4">
              {Object.entries(MAP_STYLES).map(([key, style]) => (
                <button 
                  key={key}
                  onClick={() => setMapStyle(key as any)}
                  className={`text-left px-3 py-2 text-xs font-medium rounded-lg transition-colors ${mapStyle === key ? 'bg-violet-500/20 text-violet-300' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'}`}
                >
                  {style.name}
                </button>
              ))}
            </div>
            
            <h4 className="text-white font-medium text-sm mb-3 flex items-center gap-2">
              <Route size={16} className="text-violet-400" /> Itinerary
            </h4>
            <div className="space-y-1">
              <button 
                onClick={() => setShowRoute(!showRoute)}
                className={`w-full text-left px-3 py-2 text-xs font-medium rounded-lg transition-colors ${showRoute ? 'bg-emerald-500/20 text-emerald-400' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'}`}
              >
                {showRoute ? 'Hide Route Line' : 'Show Route Line'}
              </button>
              <button 
                onClick={() => setMarkers([])}
                className="w-full text-left px-3 py-2 text-xs font-medium text-rose-400 hover:bg-white/5 hover:text-rose-300 rounded-lg transition-colors"
              >
                Clear All Markers
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
