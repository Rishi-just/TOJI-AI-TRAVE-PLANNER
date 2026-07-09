import React, { useState, useEffect, useRef } from 'react';
import { 
  Camera, MapPin, Share2, Trash2, Plus, X, Video, Image as ImageIcon, 
  Upload, AlertCircle, Calendar, Play, Pause, Search, Filter, AlertTriangle, Check, RefreshCw
} from 'lucide-react';

interface JournalEntry {
  id: string;
  title: string;
  text: string;
  location: string;
  mediaType: 'image' | 'video';
  mediaFile: Blob | File; // Stored as raw binary in IndexedDB
  mediaUrl?: string; // Generated dynamically as a Blob URL
  date: string;
}

// IndexedDB Helper Functions
const DB_NAME = 'TravelJournalDB';
const STORE_NAME = 'memories_v2';

function initDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 2);
    request.onupgradeneeded = (e) => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function saveMemoryToDB(memory: Omit<JournalEntry, 'mediaUrl'>): Promise<void> {
  return initDB().then(db => {
    return new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const request = store.put(memory);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  });
}

function getAllMemoriesFromDB(): Promise<Omit<JournalEntry, 'mediaUrl'>[]> {
  return initDB().then(db => {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  });
}

function deleteMemoryFromDB(id: string): Promise<void> {
  return initDB().then(db => {
    return new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const request = store.delete(id);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  });
}

export default function TravelJournal() {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'image' | 'video'>('all');
  
  // Modal toggle state
  const [isAdding, setIsAdding] = useState(false);
  
  // Form fields
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [mediaType, setMediaType] = useState<'image' | 'video'>('image');
  
  // File upload state
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [filePreviewUrl, setFilePreviewUrl] = useState<string>('');
  const [videoDuration, setVideoDuration] = useState<number | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  
  // UI status messages
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Active Lightbox detail view state
  const [activeLightbox, setActiveLightbox] = useState<JournalEntry | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Planned trip info from dashboard for helpful auto-population
  const [plannedTrip, setPlannedTrip] = useState<any>(null);

  // Temporary list of generated blob URLs to revoke on unmount
  const activeBlobUrlsRef = useRef<string[]>([]);

  // Load entries from IndexedDB on mount
  useEffect(() => {
    loadMemories();

    const tripStr = localStorage.getItem('planned_trip');
    if (tripStr) {
      try {
        const parsed = JSON.parse(tripStr);
        setPlannedTrip(parsed);
        setLocation(parsed.destination || '');
      } catch (e) {}
    }

    return () => {
      // Cleanup all blob URLs to prevent memory leaks
      activeBlobUrlsRef.current.forEach(url => URL.revokeObjectURL(url));
    };
  }, []);

  const loadMemories = async () => {
    try {
      const dbItems = await getAllMemoriesFromDB();
      
      // Cleanup any previous blob URLs
      activeBlobUrlsRef.current.forEach(url => URL.revokeObjectURL(url));
      activeBlobUrlsRef.current = [];

      // Create new blob URLs for rendering
      const enriched = dbItems.map(item => {
        const url = URL.createObjectURL(item.mediaFile);
        activeBlobUrlsRef.current.push(url);
        return {
          ...item,
          mediaUrl: url
        } as JournalEntry;
      });

      // Sort with newest first
      enriched.sort((a, b) => b.id.localeCompare(a.id));
      setEntries(enriched);
    } catch (err) {
      console.error('IndexedDB load failed, falling back to local memory storage', err);
    }
  };

  // Check uploaded video duration (must be <= 15s)
  const getDurationOfVideo = (file: File): Promise<number> => {
    return new Promise((resolve, reject) => {
      const video = document.createElement('video');
      video.preload = 'metadata';
      const url = URL.createObjectURL(file);
      video.src = url;
      video.onloadedmetadata = () => {
        URL.revokeObjectURL(url);
        resolve(video.duration);
      };
      video.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('Could not read video duration'));
      };
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setErrorMsg(null);
    setIsProcessing(true);
    setVideoDuration(null);

    // If there is an existing preview URL, revoke it
    if (filePreviewUrl) {
      URL.revokeObjectURL(filePreviewUrl);
    }

    try {
      const isVideoFile = file.type.startsWith('video/');
      const isImageFile = file.type.startsWith('image/');

      if (isVideoFile) {
        setMediaType('video');
        
        // Strict duration check (Must be <= 15 seconds)
        const duration = await getDurationOfVideo(file);
        setVideoDuration(duration);
        
        if (duration > 15.2) {
          setErrorMsg(`❌ Rejected: Video clip is too long (${duration.toFixed(1)}s). Videos MUST be 15 seconds or less.`);
          setUploadedFile(null);
          setFilePreviewUrl('');
          setIsProcessing(false);
          return;
        }

        // Create preview URL
        const previewUrl = URL.createObjectURL(file);
        setFilePreviewUrl(previewUrl);
        setUploadedFile(file);
      } else if (isImageFile) {
        setMediaType('image');
        // Create preview URL directly for raw high-quality rendering
        const previewUrl = URL.createObjectURL(file);
        setFilePreviewUrl(previewUrl);
        setUploadedFile(file);
      } else {
        setErrorMsg('❌ Unsupported file type. Please upload a valid image or video file.');
        setUploadedFile(null);
        setFilePreviewUrl('');
      }
    } catch (err: any) {
      setErrorMsg(`❌ Error analyzing media: ${err.message || 'Unknown error'}`);
      setUploadedFile(null);
      setFilePreviewUrl('');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSaveEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!title.trim()) {
      setErrorMsg('Please provide a title for your memory.');
      return;
    }
    if (!location.trim()) {
      setErrorMsg('Please specify a location.');
      return;
    }
    if (!text.trim()) {
      setErrorMsg('Please write a quick note of your memory.');
      return;
    }
    if (!uploadedFile) {
      setErrorMsg('Please upload a photo or a video clip.');
      return;
    }

    // Double check duration check for videos
    if (mediaType === 'video' && videoDuration && videoDuration > 15.2) {
      setErrorMsg(`❌ Cannot save: Video exceeds the 15-second duration limit (${videoDuration.toFixed(1)}s).`);
      return;
    }

    try {
      const newEntryId = 'journal-' + Date.now();
      const newEntry: Omit<JournalEntry, 'mediaUrl'> = {
        id: newEntryId,
        title: title.trim(),
        text: text.trim(),
        location: location.trim(),
        mediaType,
        mediaFile: uploadedFile,
        date: date || new Date().toISOString().split('T')[0]
      };

      await saveMemoryToDB(newEntry);
      
      // Reload memories
      await loadMemories();

      // Clear Form state & close modal
      setTitle('');
      setText('');
      setLocation(plannedTrip ? plannedTrip.destination : '');
      setDate(new Date().toISOString().split('T')[0]);
      setUploadedFile(null);
      setFilePreviewUrl('');
      setVideoDuration(null);
      setIsAdding(false);

      setSuccessMsg('✨ Memory logged successfully to your Travel Journal!');
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err: any) {
      setErrorMsg(`❌ Failed to save memory: ${err.message || 'Unknown error'}`);
    }
  };

  const handleDeleteEntry = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this memory from your travel journal?')) {
      try {
        await deleteMemoryFromDB(id);
        await loadMemories();
        if (activeLightbox?.id === id) {
          setActiveLightbox(null);
        }
      } catch (err: any) {
        alert('Could not delete entry: ' + err.message);
      }
    }
  };

  const handleLoadSamples = async () => {
    if (window.confirm('Load preset scenic samples into your journal for preview?')) {
      try {
        setIsProcessing(true);

        // Canvas helper for robust offline & CORS fallback
        const createGradientPlaceholder = (text: string, startColor: string, endColor: string): Promise<Blob> => {
          return new Promise((resolve) => {
            const canvas = document.createElement('canvas');
            canvas.width = 1000;
            canvas.height = 600;
            const ctx = canvas.getContext('2d');
            if (ctx) {
              const grad = ctx.createLinearGradient(0, 0, 1000, 600);
              grad.addColorStop(0, startColor);
              grad.addColorStop(1, endColor);
              ctx.fillStyle = grad;
              ctx.fillRect(0, 0, 1000, 600);

              ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
              ctx.beginPath();
              ctx.arc(200, 150, 120, 0, Math.PI * 2);
              ctx.fill();
              ctx.beginPath();
              ctx.arc(800, 450, 200, 0, Math.PI * 2);
              ctx.fill();

              ctx.fillStyle = '#FFFFFF';
              ctx.font = 'bold 44px sans-serif';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText(text, 500, 300);
            }
            canvas.toBlob((blob) => {
              resolve(blob || new Blob());
            }, 'image/jpeg', 0.85);
          });
        };

        const fetchAsBlob = async (url: string, title: string, c1: string, c2: string) => {
          try {
            const res = await fetch(url, { mode: 'cors' });
            if (!res.ok) throw new Error();
            return await res.blob();
          } catch (err) {
            console.log('Using local canvas placeholder for:', title);
            return await createGradientPlaceholder(title, c1, c2);
          }
        };

        const sample1 = {
          id: 'sample-1',
          title: 'Taj Mahal Golden Sunrise',
          location: 'Agra, India',
          text: 'Woke up at 5:00 AM to see the sun rising behind the Taj Mahal. The soft pink hue hitting the marble is purely magical.',
          mediaType: 'image' as const,
          mediaFile: await fetchAsBlob(
            'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1000&q=80',
            'Taj Mahal Golden Sunrise',
            '#F59E0B',
            '#EF4444'
          ),
          date: '2026-06-15'
        };

        const sample2 = {
          id: 'sample-2',
          title: 'Lake Pichola Evening Cruise',
          location: 'Udaipur, Rajasthan',
          text: 'Rented a small boat during sunset. The City Palace lit up against the twilight sky is a sight I will cherish forever.',
          mediaType: 'image' as const,
          mediaFile: await fetchAsBlob(
            'https://images.unsplash.com/photo-1595658658481-d53d3f999875?auto=format&fit=crop&w=1000&q=80',
            'Lake Pichola Evening Cruise',
            '#6366F1',
            '#4F46E5'
          ),
          date: '2026-06-18'
        };

        await saveMemoryToDB(sample1);
        await saveMemoryToDB(sample2);
        await loadMemories();
        
        setSuccessMsg('✨ Scenic sample entries added to your journal!');
        setTimeout(() => setSuccessMsg(null), 4000);
      } catch (e: any) {
        alert('Failed to load samples: ' + e.message);
      } finally {
        setIsProcessing(false);
      }
    }
  };

  const filteredEntries = entries.filter(entry => {
    const matchesSearch = 
      entry.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.text.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesType = typeFilter === 'all' ? true : entry.mediaType === typeFilter;
    
    return matchesSearch && matchesType;
  });

  const handleVideoTimeUpdate = (e: React.SyntheticEvent<HTMLVideoElement>) => {
    const video = e.currentTarget;
    if (video.currentTime > 15.0) {
      video.currentTime = 0; // Bound loop strictly at 15.0s
    }
  };

  return (
    <main className="flex-1 flex flex-col p-6 sm:p-8 z-10 overflow-y-auto max-w-7xl mx-auto w-full">
      {/* Toast message */}
      {successMsg && (
        <div className="fixed top-6 right-6 bg-emerald-500/95 text-white font-semibold text-sm px-5 py-3 rounded-2xl shadow-xl z-50 flex items-center gap-2.5 backdrop-blur-md border border-emerald-400/20 animate-in fade-in slide-in-from-top duration-300">
          <Check size={18} className="stroke-[3]" />
          <span>{successMsg}</span>
        </div>
      )}

      <header className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-6">
        <div>
          <h2 className="text-3xl font-black italic text-white tracking-wider uppercase flex items-center gap-3">
            <Camera size={28} className="text-violet-400" />
            Travel Journal
          </h2>
          <p className="text-slate-400 text-xs mt-1 font-semibold tracking-widest uppercase">
            Capture the Moment • Photos & 15-Sec Scenic Snaps
          </p>
        </div>
        
        <div className="flex gap-2.5 self-start sm:self-center">
          {entries.length === 0 && (
            <button 
              onClick={handleLoadSamples}
              disabled={isProcessing}
              className="flex items-center gap-1.5 bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 px-4 py-3 rounded-2xl font-bold text-xs uppercase tracking-wider transition-all cursor-pointer"
            >
              <RefreshCw size={14} className={isProcessing ? 'animate-spin' : ''} />
              Load Samples
            </button>
          )}
          <button 
            onClick={() => {
              setIsAdding(true);
              if (plannedTrip) {
                setLocation(plannedTrip.destination || '');
              }
            }}
            className="flex items-center justify-center gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white px-5 py-3 rounded-2xl font-bold text-sm uppercase tracking-wider transition-all duration-300 shadow-[0_0_20px_rgba(124,58,237,0.3)] hover:shadow-[0_0_30px_rgba(124,58,237,0.5)] cursor-pointer"
          >
            <Plus size={16} />
            Log Memory
          </button>
        </div>
      </header>

      {/* SEARCH AND FILTERS */}
      <div className="flex flex-col md:flex-row gap-4 mb-8 bg-[#110E18]/60 border border-white/5 rounded-3xl p-4 backdrop-blur-md">
        <div className="flex-1 relative">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
          <input 
            type="text" 
            placeholder="Search memories by title, text, or location..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#1A1625]/80 border border-white/5 focus:border-violet-500/50 hover:border-white/10 text-white rounded-2xl py-3 pl-12 pr-4 text-sm font-medium outline-none transition-all"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter size={16} className="text-violet-400 shrink-0 ml-1" />
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mr-2 hidden sm:inline">Filter:</span>
          <div className="bg-[#1A1625]/80 rounded-2xl p-1 border border-white/5 flex gap-1">
            <button 
              onClick={() => setTypeFilter('all')}
              className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${typeFilter === 'all' ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              All
            </button>
            <button 
              onClick={() => setTypeFilter('image')}
              className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 ${typeFilter === 'image' ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              <ImageIcon size={12} />
              Photos
            </button>
            <button 
              onClick={() => setTypeFilter('video')}
              className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 ${typeFilter === 'video' ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              <Video size={12} />
              Videos
            </button>
          </div>
        </div>
      </div>

      {/* JOURNAL ENTRIES GRID */}
      {filteredEntries.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center py-20 bg-[#110E18]/40 border border-white/5 rounded-[32px] p-8">
          <Camera size={56} className="text-violet-500/20 mb-4 animate-pulse" />
          <h3 className="text-xl font-bold text-white mb-2">No Memories Logged</h3>
          <p className="text-slate-400 max-w-md text-sm leading-relaxed mb-6">
            {searchTerm || typeFilter !== 'all' 
              ? "No memories match your active filters or searches."
              : "Capture your authentic journey. Click the Log Memory button above to upload your own photographs or scenic video clips (strictly limited to 15 seconds) directly from your device!"}
          </p>
          {searchTerm || typeFilter !== 'all' ? (
            <button 
              onClick={() => { setSearchTerm(''); setTypeFilter('all'); }}
              className="bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 text-white font-bold text-xs uppercase tracking-wider px-5 py-2.5 rounded-xl cursor-pointer"
            >
              Reset Filters
            </button>
          ) : (
            <button 
              onClick={() => {
                setIsAdding(true);
                if (plannedTrip) {
                  setLocation(plannedTrip.destination || '');
                }
              }}
              className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold text-xs uppercase tracking-wider px-6 py-3 rounded-xl cursor-pointer shadow-lg"
            >
              Add Your First Memory
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEntries.map(entry => (
            <div 
              key={entry.id} 
              onClick={() => {
                setActiveLightbox(entry);
                setIsPlaying(true);
              }}
              className="bg-[#110E18]/80 border border-white/5 rounded-[28px] overflow-hidden shadow-lg group hover:border-violet-500/30 transition-all duration-500 flex flex-col cursor-pointer relative"
            >
              <div className="h-60 overflow-hidden relative bg-black flex items-center justify-center">
                {entry.mediaType === 'image' ? (
                  <img 
                    src={entry.mediaUrl} 
                    alt={entry.title} 
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
                    referrerPolicy="no-referrer"
                    loading="lazy"
                  />
                ) : (
                  <div className="w-full h-full relative">
                    <video 
                      src={entry.mediaUrl} 
                      className="w-full h-full object-cover"
                      muted
                      loop
                      playsInline
                      autoPlay
                      onTimeUpdate={handleVideoTimeUpdate}
                    />
                    <div className="absolute top-3 left-3 bg-violet-600/90 text-white text-[9px] font-black tracking-widest uppercase px-2.5 py-1 rounded-md border border-violet-500/30 flex items-center gap-1 shadow-md">
                      <Video size={10} />
                      15s Clip
                    </div>
                  </div>
                )}
                
                <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-md text-[10px] text-slate-300 font-bold px-3 py-1 rounded-full border border-white/5">
                  {entry.date}
                </div>

                <div className="absolute inset-0 bg-violet-950/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                  <div className="w-12 h-12 rounded-full bg-violet-600/95 flex items-center justify-center text-white shadow-lg border border-violet-400/30 scale-75 group-hover:scale-100 transition-transform duration-300">
                    <Plus size={20} className="stroke-[3]" />
                  </div>
                </div>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-1.5 text-violet-400 text-xs font-bold tracking-widest uppercase mb-2">
                    <MapPin size={12} />
                    {entry.location}
                  </div>
                  <h4 className="text-lg font-extrabold text-white mb-2 tracking-tight group-hover:text-violet-400 transition-colors">
                    {entry.title}
                  </h4>
                  <p className="text-slate-400 text-xs sm:text-sm leading-relaxed mb-4 line-clamp-3">
                    "{entry.text}"
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-white/5 pt-4">
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      navigator.clipboard.writeText(`Travel Memory: "${entry.title}" in ${entry.location}. Logged on ${entry.date}!`);
                      alert('Copied memory details to clipboard! 📋');
                    }}
                    className="text-slate-500 hover:text-white transition-colors flex items-center gap-1 text-xs font-bold uppercase tracking-wider cursor-pointer"
                  >
                    <Share2 size={13} />
                    Share
                  </button>
                  <button 
                    onClick={(e) => handleDeleteEntry(entry.id, e)}
                    className="text-slate-600 hover:text-rose-400 transition-all flex items-center gap-1 text-xs font-bold uppercase tracking-wider cursor-pointer p-1 rounded-md hover:bg-rose-500/10"
                    title="Delete Memory"
                  >
                    <Trash2 size={13} />
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* LOG MEMORY DIALOG/MODAL */}
      {isAdding && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-300">
          <div className="bg-[#0F0D15] border border-white/10 rounded-[32px] w-full max-w-xl overflow-hidden shadow-2xl relative my-8">
            <button 
              onClick={() => {
                setIsAdding(false);
                setErrorMsg(null);
                setUploadedFile(null);
                setFilePreviewUrl('');
                setVideoDuration(null);
              }}
              className="absolute top-6 right-6 text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 p-2.5 rounded-full transition-all border border-white/5 cursor-pointer"
            >
              <X size={16} />
            </button>

            <div className="p-6 sm:p-8">
              <div className="mb-6 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-violet-600/10 border border-violet-500/30 flex items-center justify-center text-violet-400">
                  <Camera size={20} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">Log Travel Memory</h3>
                  <p className="text-slate-400 text-xs">Upload your own scenic sights and 15s visual memories.</p>
                </div>
              </div>

              {errorMsg && (
                <div className="mb-6 p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs leading-relaxed flex items-start gap-3">
                  <AlertCircle size={18} className="text-rose-400 shrink-0 mt-0.5" />
                  <p className="flex-1">{errorMsg}</p>
                </div>
              )}

              <form onSubmit={handleSaveEntry} className="space-y-4">
                {/* Title */}
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">Memory Title</label>
                  <input 
                    type="text" 
                    required
                    placeholder="e.g. Majestic Camel Ride over Dunes" 
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full bg-[#1A1625] border border-white/5 focus:border-violet-500/50 hover:border-white/10 text-white rounded-xl py-3 px-4 text-sm outline-none transition-all"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Location */}
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">Location</label>
                    <input 
                      type="text" 
                      required
                      placeholder="e.g. Jaisalmer, Rajasthan" 
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="w-full bg-[#1A1625] border border-white/5 focus:border-violet-500/50 hover:border-white/10 text-white rounded-xl py-3 px-4 text-sm outline-none transition-all"
                    />
                  </div>
                  {/* Date */}
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">Date</label>
                    <input 
                      type="date" 
                      required
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full bg-[#1A1625] border border-white/5 focus:border-violet-500/50 hover:border-white/10 text-white rounded-xl py-3 px-4 text-sm outline-none transition-all"
                    />
                  </div>
                </div>

                {/* USER FILE UPLOAD ZONE */}
                <div className="bg-[#1A1625]/60 border border-white/5 rounded-2xl p-4">
                  <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block mb-3">Attach Media File</span>
                  
                  {!filePreviewUrl ? (
                    <label className="flex flex-col items-center justify-center border-2 border-dashed border-white/10 hover:border-violet-500/40 rounded-xl p-6 cursor-pointer bg-[#1A1625]/40 hover:bg-[#1A1625]/80 transition-all relative">
                      <input 
                        type="file" 
                        accept="image/*,video/*" 
                        onChange={handleFileChange}
                        className="hidden" 
                      />
                      {isProcessing ? (
                        <div className="flex flex-col items-center gap-2">
                          <div className="w-6 h-6 rounded-full border-2 border-violet-500 border-t-transparent animate-spin" />
                          <span className="text-xs text-slate-400 font-medium">Analyzing media file metadata...</span>
                        </div>
                      ) : (
                        <div className="text-center">
                          <Upload size={24} className="mx-auto text-violet-400 mb-2.5" />
                          <span className="text-xs font-bold text-white block">Select Photo or Video File</span>
                          <span className="text-[10px] text-slate-400 mt-1 block leading-relaxed">
                            Upload photos or videos. <br />
                            <strong className="text-violet-300 font-black uppercase">⚠️ Video Limit: 15 seconds max!</strong>
                          </span>
                        </div>
                      )}
                    </label>
                  ) : (
                    <div className="space-y-3">
                      <div className="relative rounded-xl overflow-hidden bg-black max-h-48 border border-white/10 flex items-center justify-center">
                        {mediaType === 'image' ? (
                          <img src={filePreviewUrl} alt="Upload Preview" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full relative">
                            <video 
                              src={filePreviewUrl} 
                              className="w-full h-full object-cover" 
                              controls 
                              muted 
                              onTimeUpdate={handleVideoTimeUpdate}
                            />
                            {videoDuration && (
                              <div className="absolute top-2.5 left-2.5 bg-black/75 backdrop-blur-md px-2.5 py-1 rounded-md text-[10px] font-bold text-slate-300 border border-white/5">
                                Duration: {videoDuration.toFixed(1)}s
                              </div>
                            )}
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setUploadedFile(null);
                            setFilePreviewUrl('');
                            setVideoDuration(null);
                            setErrorMsg(null);
                          }}
                          className="absolute top-2.5 right-2.5 bg-black/75 hover:bg-black/95 text-white p-1.5 rounded-full border border-white/10 transition-all cursor-pointer"
                          title="Remove file"
                        >
                          <X size={12} />
                        </button>
                      </div>

                      {mediaType === 'video' && videoDuration !== null && (
                        <div className={`p-3 rounded-xl text-xs flex items-center gap-2 border ${videoDuration <= 15.2 ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300' : 'bg-rose-500/10 border-rose-500/20 text-rose-300'}`}>
                          {videoDuration <= 15.2 ? (
                            <>
                              <Check size={14} className="stroke-[3] text-emerald-400" />
                              <span>✓ Video is within the 15-second limit ({videoDuration.toFixed(1)}s). Ready to save!</span>
                            </>
                          ) : (
                            <>
                              <AlertTriangle size={14} className="text-rose-400 shrink-0" />
                              <span>❌ Too Long: Video is {videoDuration.toFixed(1)}s. Please select a shorter 15s clip.</span>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                  
                  <p className="text-[10px] text-slate-500 mt-2.5 leading-relaxed">
                    ℹ️ High-capacity storage uses IndexedDB directly inside your browser. No files are uploaded to cloud servers, keeping your high-resolution travel clips completely private and saving local storage capacity!
                  </p>
                </div>

                {/* Thoughts description */}
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">Your Experience / Thoughts</label>
                  <textarea 
                    required
                    rows={3}
                    placeholder="Describe the atmosphere, local hospitality, tastes, or feelings of the moment..." 
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    className="w-full bg-[#1A1625] border border-white/5 focus:border-violet-500/50 hover:border-white/10 text-white rounded-xl py-3 px-4 text-sm outline-none transition-all resize-none leading-relaxed"
                  />
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-4 border-t border-white/5">
                  <button
                    type="button"
                    onClick={() => {
                      setIsAdding(false);
                      setErrorMsg(null);
                      setUploadedFile(null);
                      setFilePreviewUrl('');
                      setVideoDuration(null);
                    }}
                    className="flex-1 bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 text-white py-3.5 rounded-2xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer text-center"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isProcessing || !uploadedFile || (mediaType === 'video' && !!videoDuration && videoDuration > 15.2)}
                    className="flex-1 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white py-3.5 rounded-2xl text-xs font-bold uppercase tracking-wider transition-all duration-300 shadow-[0_0_15px_rgba(124,58,237,0.2)] cursor-pointer text-center"
                  >
                    Save Memory
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* FULL LIGHTBOX VIEWER */}
      {activeLightbox && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/95 backdrop-blur-md overflow-y-auto animate-in fade-in duration-300">
          <button 
            onClick={() => {
              setActiveLightbox(null);
              setIsPlaying(true);
            }}
            className="absolute top-6 right-6 text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 p-3 rounded-full transition-all border border-white/5 z-50 cursor-pointer"
            title="Close Lightbox"
          >
            <X size={18} />
          </button>

          <div className="bg-[#0B0A10] border border-white/10 rounded-[32px] w-full max-w-5xl overflow-hidden shadow-2xl flex flex-col lg:flex-row relative z-10 max-h-[90vh]">
            <div className="flex-1 bg-black flex items-center justify-center relative min-h-[300px] max-h-[50vh] lg:max-h-[90vh] overflow-hidden">
              {activeLightbox.mediaType === 'image' ? (
                <img 
                  src={activeLightbox.mediaUrl} 
                  alt={activeLightbox.title} 
                  className="w-full h-full object-contain max-h-[50vh] lg:max-h-[90vh]" 
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-full h-full relative flex items-center justify-center bg-black">
                  <video 
                    ref={(el) => {
                      videoRef.current = el;
                      if (el) {
                        if (isPlaying) el.play().catch(() => {});
                        else el.pause();
                      }
                    }}
                    src={activeLightbox.mediaUrl} 
                    className="w-full h-full object-contain max-h-[50vh] lg:max-h-[90vh]"
                    loop
                    playsInline
                    onTimeUpdate={handleVideoTimeUpdate}
                  />

                  <div className="absolute top-4 left-4 bg-violet-600/95 text-white text-[10px] font-black tracking-widest uppercase px-3 py-1.5 rounded-lg border border-violet-500/30 flex items-center gap-1.5 shadow-md">
                    <Video size={12} />
                    15s Bound Loop
                  </div>

                  <button 
                    onClick={() => {
                      if (videoRef.current) {
                        if (isPlaying) {
                          videoRef.current.pause();
                          setIsPlaying(false);
                        } else {
                          videoRef.current.play().catch(() => {});
                          setIsPlaying(true);
                        }
                      }
                    }}
                    className="absolute bottom-6 left-6 w-12 h-12 rounded-full bg-black/60 hover:bg-black/80 backdrop-blur-md flex items-center justify-center text-white border border-white/10 transition-all cursor-pointer"
                  >
                    {isPlaying ? <Pause size={18} /> : <Play size={18} className="translate-x-0.5" />}
                  </button>
                </div>
              )}
            </div>

            {/* Lightbox Sidebar Info */}
            <div className="w-full lg:w-[380px] p-6 sm:p-8 flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-white/10 overflow-y-auto bg-[#0F0D15]">
              <div className="space-y-6">
                <div>
                  <div className="flex items-center gap-1.5 text-violet-400 text-xs font-black tracking-widest uppercase mb-2">
                    <MapPin size={13} />
                    {activeLightbox.location}
                  </div>
                  <h3 className="text-2xl font-black italic text-white leading-tight tracking-tight uppercase">
                    {activeLightbox.title}
                  </h3>
                </div>

                <div className="flex items-center gap-2 text-slate-500 text-xs font-bold uppercase tracking-wider bg-white/5 px-3 py-2 rounded-xl border border-white/5 w-fit">
                  <Calendar size={13} className="text-violet-400" />
                  Logged: {activeLightbox.date}
                </div>

                <div className="text-slate-300 text-sm sm:text-base leading-relaxed italic border-l-2 border-violet-500 pl-4 py-1">
                  "{activeLightbox.text}"
                </div>
              </div>

              <div className="pt-8 border-t border-white/5 mt-8 flex items-center justify-between">
                <button 
                  onClick={() => {
                    navigator.clipboard.writeText(`Check out my travel memory in ${activeLightbox.location}: "${activeLightbox.title}"!`);
                    alert('Memory details copied! 📋');
                  }}
                  className="inline-flex items-center gap-1.5 bg-violet-600/10 hover:bg-violet-600/20 text-violet-300 border border-violet-500/20 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  <Share2 size={13} />
                  Share memory
                </button>
                
                <button 
                  onClick={(e) => {
                    handleDeleteEntry(activeLightbox.id, e);
                  }}
                  className="text-rose-400 hover:text-rose-300 text-xs font-bold uppercase tracking-wider transition-colors hover:bg-rose-500/10 p-2.5 rounded-xl border border-transparent hover:border-rose-500/20 cursor-pointer"
                >
                  Delete Log
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
