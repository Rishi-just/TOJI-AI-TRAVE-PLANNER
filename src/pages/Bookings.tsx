import React from 'react';
import { formatCurrency, formatScaledPrice, getCurrencyScale } from '../utils/currency';
import { 
  Plane, 
  Hotel, 
  CheckCircle2, 
  MapPin, 
  Clock, 
  ArrowRight, 
  User, 
  Calendar, 
  Check, 
  Info, 
  X, 
  DollarSign, 
  Sparkles, 
  Trash2, 
  AlertCircle,
  Car,
  Briefcase
} from 'lucide-react';

// Get traveling options tailored to transport mode, origin, and destination
const getTravelingOptions = (origin: string, destination: string, transportTo: string) => {
  let mode = transportTo || 'Flight';
  if (destination?.toLowerCase().includes('kota') && mode === 'Flight') {
    mode = 'Bus';
  }
  const startShort = origin ? origin.substring(0, 3).toUpperCase() : 'SFO';
  const destShort = destination ? destination.substring(0, 3).toUpperCase() : 'TYO';
  
  if (mode === 'Flight') {
    return [
      {
        id: 'travel-1',
        type: 'Flight',
        operator: 'Apex Airlines',
        code: 'AP-410',
        departureTime: '08:30 AM',
        arrivalTime: '11:45 AM',
        duration: '3h 15m',
        price: 320,
        details: 'Standard Economy Class • 1 cabin bag (7kg) included • Standard seat allocation • Non-refundable • Free water & tea.',
        seat: '14B',
        route: `${startShort} → ${destShort}`
      },
      {
        id: 'travel-2',
        type: 'Flight',
        operator: 'SkyWings International',
        code: 'SW-902',
        departureTime: '02:15 PM',
        arrivalTime: '05:40 PM',
        duration: '3h 25m',
        price: 450,
        details: 'Premium Cabin Class • 1 checked bag (23kg) + 1 cabin bag included • Free hot gourmet meal onboard • Semi-refundable up to 48h.',
        seat: '08C',
        route: `${startShort} → ${destShort}`
      },
      {
        id: 'travel-3',
        type: 'Flight',
        operator: 'Horizon Luxury Air',
        code: 'HZ-007',
        departureTime: '09:00 PM',
        arrivalTime: '12:10 AM',
        duration: '3h 10m',
        price: 780,
        details: 'First Class • 2 checked bags (32kg each) • Fully flat bed seat • Premium lounge access • Multi-course fine dining • Fully flexible.',
        seat: '02A',
        route: `${startShort} → ${destShort}`
      }
    ];
  } else if (mode === 'Train') {
    return [
      {
        id: 'travel-1',
        type: 'Train',
        operator: 'National Express Rail',
        code: 'NX-882',
        departureTime: '07:00 AM',
        arrivalTime: '11:30 AM',
        duration: '4h 30m',
        price: 75,
        details: 'Second Class Seat • Free onboard Wi-Fi • Power outlet at seat • Access to buffet & cafe carriage.',
        seat: 'Coach C, Seat 42',
        route: `${origin} Railway Station → ${destination} Central`
      },
      {
        id: 'travel-2',
        type: 'Train',
        operator: 'Rapid InterCity',
        code: 'RI-109',
        departureTime: '12:30 PM',
        arrivalTime: '04:15 PM',
        duration: '3h 45m',
        price: 110,
        details: 'First Class Quiet Carriage • Reclining leather seat • Complimentary daily newspaper & bottled water • Hot meal served at seat.',
        seat: 'Coach A, Seat 12',
        route: `${origin} Railway Station → ${destination} Central`
      },
      {
        id: 'travel-3',
        type: 'Train',
        operator: 'Starlight Sleeper',
        code: 'SS-004',
        departureTime: '10:00 PM',
        arrivalTime: '06:30 AM',
        duration: '8h 30m',
        price: 180,
        details: 'Private Single Sleeper Cabin • Complete bedding, pillow & towels provided • Breakfast box included in ticket price.',
        seat: 'Cabin 4, Berth B',
        route: `${origin} Railway Station → ${destination} Central`
      }
    ];
  } else if (mode === 'Bus') {
    return [
      {
        id: 'travel-1',
        type: 'Bus',
        operator: 'EcoLines Bus',
        code: 'EC-55',
        departureTime: '06:00 AM',
        arrivalTime: '12:30 PM',
        duration: '6h 30m',
        price: 25,
        details: 'Standard Reclining Seat • USB charging port available • One suitcase in luggage hold included • Shared entertainment system.',
        seat: 'Seat 18',
        route: `${origin} Bus Terminal → ${destination} InterChange`
      },
      {
        id: 'travel-2',
        type: 'Bus',
        operator: 'CityLink Premium',
        code: 'CL-32',
        departureTime: '01:30 PM',
        arrivalTime: '07:15 PM',
        duration: '5h 45m',
        price: 45,
        details: 'Luxury Single Row Seat • Personal entertainment screen • Extra legroom • Free beverage and snack pack included.',
        seat: 'Seat 04',
        route: `${origin} Bus Terminal → ${destination} InterChange`
      }
    ];
  } else {
    // Car Rental suggestions
    return [
      {
        id: 'travel-1',
        type: 'Car Rental',
        operator: 'Apex Rent-A-Car',
        code: 'Midsize Sedan',
        departureTime: '10:00 AM Pick up',
        arrivalTime: '10:00 AM Drop off',
        duration: 'Daily Rental',
        price: 55,
        details: 'Toyota Corolla or similar • Unlimited Mileage • Full-to-Full fuel policy • Basic collision damage waiver included.',
        seat: 'Class C4',
        route: `${destination} Airport Pickup`
      },
      {
        id: 'travel-2',
        type: 'Car Rental',
        operator: 'Vanguard Luxury Rent',
        code: 'Fullsize Premium SUV',
        departureTime: '10:00 AM Pick up',
        arrivalTime: '10:00 AM Drop off',
        duration: 'Daily Rental',
        price: 120,
        details: 'Jeep Grand Cherokee or similar • Luxury interior • High clearance • Zero excess insurance coverage included • GPS navigation system.',
        seat: 'Class S7',
        route: `${destination} Airport Pickup`
      }
    ];
  }
};

// Get accommodation options tailored to user preferred style and destination
const getHotelOptions = (destination: string, accommodationType: string) => {
  const type = accommodationType || 'Luxury Hotel';
  
  // Dynamic image helper
  const getHotelImage = (dest: string, t: string, optionIndex: number) => {
    const destLower = (dest || '').toLowerCase();
    
    if (destLower.includes('udaipur')) {
      return optionIndex === 0 
        ? "https://upload.wikimedia.org/wikipedia/commons/thumb/6/69/Udaipur_City_Palace.jpg/960px-Udaipur_City_Palace.jpg"
        : "https://upload.wikimedia.org/wikipedia/commons/thumb/8/83/Jag_Mandir%2C_Udaipur.jpg/960px-Jag_Mandir%2C_Udaipur.jpg";
    }
    if (destLower.includes('jaipur')) {
      return "https://upload.wikimedia.org/wikipedia/commons/thumb/4/41/East_facade_Hawa_Mahal_Jaipur_from_ground_level_%28July_2022%29_-_img_01.jpg/960px-East_facade_Hawa_Mahal_Jaipur_from_ground_level_%28July_2022%29_-_img_01.jpg";
    }
    if (destLower.includes('jodhpur')) {
      return "https://upload.wikimedia.org/wikipedia/commons/thumb/9/99/Mehrangarh_Fort_sanhita.jpg/960px-Mehrangarh_Fort_sanhita.jpg";
    }
    if (destLower.includes('jaisalmer')) {
      return "https://upload.wikimedia.org/wikipedia/commons/thumb/4/47/Jaisalmer_forteresse.jpg/960px-Jaisalmer_forteresse.jpg";
    }
    if (destLower.includes('agra')) {
      return "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1d/Taj_Mahal_%28Edited%29.jpeg/960px-Taj_Mahal_%28Edited%29.jpeg";
    }
    if (destLower.includes('munnar')) {
      return "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b9/Munnar_Overview.jpg/960px-Munnar_Overview.jpg";
    }
    if (destLower.includes('ladakh')) {
      return "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b2/Pangong_Tso_Pangong_Lake_15.jpg/960px-Pangong_Tso_Pangong_Lake_15.jpg";
    }
    if (destLower.includes('goa')) {
      return "https://upload.wikimedia.org/wikipedia/commons/thumb/f/fc/BeachFun.jpg/960px-BeachFun.jpg";
    }
    if (destLower.includes('varanasi')) {
      return "https://upload.wikimedia.org/wikipedia/commons/thumb/0/04/Ahilya_Ghat_by_the_Ganges%2C_Varanasi.jpg/960px-Ahilya_Ghat_by_the_Ganges%2C_Varanasi.jpg";
    }
    if (destLower.includes('ranthambore')) {
      return "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7f/Ranthambore_National_Park.JPG/960px-Ranthambore_National_Park.JPG";
    }

    if (t.includes('Luxury')) {
      return optionIndex === 0 
        ? "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=800&q=80"
        : "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80";
    }
    if (t.includes('Boutique')) {
      return optionIndex === 0 
        ? "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=800&q=80"
        : "https://images.unsplash.com/photo-1445019980597-93fa8acb246c?auto=format&fit=crop&w=800&q=80";
    }
    if (t.includes('Hostel')) {
      return optionIndex === 0 
        ? "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=800&q=80"
        : "https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?auto=format&fit=crop&w=800&q=80";
    }
    if (t.includes('Airbnb') || t.includes('Apartment')) {
      return optionIndex === 0 
        ? "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80"
        : "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80";
    }
    return optionIndex === 0 
      ? "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=800&q=80"
      : "https://images.unsplash.com/photo-1496417263034-38ec4f0b665a?auto=format&fit=crop&w=800&q=80";
  };

  if (type.includes('Luxury')) {
    return [
      {
        id: 'hotel-1',
        name: `${destination} Grand Palace & Spa`,
        rating: '4.9 ★ (1,520 reviews)',
        address: `100 Royal Crescent, Elite District, ${destination}`,
        pricePerNight: 350,
        details: 'Premium Club King Room • Private Balcony with Panoramic City View • Free Buffet Breakfast • Access to Thermal Spa & Infinity Pool.',
        image: getHotelImage(destination, type, 0)
      },
      {
        id: 'hotel-2',
        name: `The Ritz Landmark ${destination}`,
        rating: '4.8 ★ (980 reviews)',
        address: `1 Financial Plaza, Sky Heights, ${destination}`,
        pricePerNight: 480,
        details: 'Deluxe City View Room • 24/7 Personal Butler Service • Michelin Star restaurant in lobby • Marble bathroom with luxury soaking tub.',
        image: getHotelImage(destination, type, 1)
      }
    ];
  } else if (type.includes('Boutique')) {
    return [
      {
        id: 'hotel-1',
        name: `Aura Chic Boutique ${destination}`,
        rating: '4.7 ★ (620 reviews)',
        address: `14 Arts Avenue, Cultural Quarter, ${destination}`,
        pricePerNight: 160,
        details: 'Artisan Queen Room • Locally-sourced organic breakfast included • Evening rooftop wine tasting • Unique local artisan interior.',
        image: getHotelImage(destination, type, 0)
      },
      {
        id: 'hotel-2',
        name: `The Urban Loft ${destination}`,
        rating: '4.5 ★ (410 reviews)',
        address: `88 Industrial Lane, Trendy Hip District, ${destination}`,
        pricePerNight: 130,
        details: 'Studio Loft Apartment • Fully equipped kitchen • Exposed brick walls • Vintage record player with curated vinyl collection.',
        image: getHotelImage(destination, type, 1)
      }
    ];
  } else if (type.includes('Hostel')) {
    return [
      {
        id: 'hotel-1',
        name: `Backpackers Haven ${destination}`,
        rating: '4.4 ★ (1,150 reviews)',
        address: `4 Central Street, near Transit Hub, ${destination}`,
        pricePerNight: 22,
        details: 'Single Bed in 6-Bunk Mixed Dorm • High-security digital lockers included • Lively social lounge with weekly events • Fully equipped shared kitchen.',
        image: getHotelImage(destination, type, 0)
      },
      {
        id: 'hotel-2',
        name: `Nomad Social Hostel ${destination}`,
        rating: '4.6 ★ (780 reviews)',
        address: `33 Beachfront Road, ${destination}`,
        pricePerNight: 30,
        details: 'Single Bed in 4-Bunk Female Dorm • Co-working spaces with super high speed Wi-Fi • Free morning yoga sessions • 2 mins walk to the beach.',
        image: getHotelImage(destination, type, 1)
      }
    ];
  } else if (type.includes('Airbnb') || type.includes('Apartment')) {
    return [
      {
        id: 'hotel-1',
        name: `Charming Sunlit Penthouse in ${destination}`,
        rating: '4.85 ★ (140 reviews)',
        address: `Residential Quarter, ${destination}`,
        pricePerNight: 110,
        details: 'Entire Penthouse Apartment • 1 Bed, 1 Bath • Private terrace with panoramic city skyline views • Nespresso machine • Washer inside.',
        image: getHotelImage(destination, type, 0)
      },
      {
        id: 'hotel-2',
        name: `Modern Minimalist Studio Loft ${destination}`,
        rating: '4.72 ★ (230 reviews)',
        address: `Tech Hub Square, ${destination}`,
        pricePerNight: 95,
        details: 'Entire Studio • High ceilings • Smart Lock self check-in • Fast fiber Wi-Fi • Dedicated work desk • Washer & Dryer in unit.',
        image: getHotelImage(destination, type, 1)
      }
    ];
  } else {
    // Standard Hotel / fallback
    return [
      {
        id: 'hotel-1',
        name: `City Plaza Hotel ${destination}`,
        rating: '4.3 ★ (2,450 reviews)',
        address: `50 Commerce Way, Central Business District, ${destination}`,
        pricePerNight: 120,
        details: 'Standard Double Room • City views • Modern fitness gym and sauna access • Complimentary high speed Wi-Fi • In-room coffee maker.',
        image: getHotelImage(destination, type, 0)
      },
      {
        id: 'hotel-2',
        name: `${destination} Express Suites`,
        rating: '4.1 ★ (850 reviews)',
        address: `10 Airport Boulevard, ${destination}`,
        pricePerNight: 85,
        details: 'Standard Queen Room • Well-lit desk workspace • Free 24/7 airport shuttle service • Soundproof dual-pane windows.',
        image: getHotelImage(destination, type, 1)
      }
    ];
  }
};

const getDaysBetween = (start: string, end: string) => {
  if (!start || !end) return 1;
  const s = new Date(start);
  const e = new Date(end);
  const diff = e.getTime() - s.getTime();
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
  return days > 0 ? days : 1;
};

const formatDateNice = (dateStr: string) => {
  if (!dateStr) return 'N/A';
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch (e) {
    return dateStr;
  }
};

export default function Bookings() {
  const [plannedTrip, setPlannedTrip] = React.useState<any>(null);
  
  const symbol = plannedTrip?.currencySymbol || '₹';
  const code = plannedTrip?.currencyCode || 'INR';
  
  // Suggestion UI expansions
  const [expandedTravelId, setExpandedTravelId] = React.useState<string | null>(null);
  const [expandedHotelId, setExpandedHotelId] = React.useState<string | null>(null);
  
  // Booking modal/form states
  const [bookingTarget, setBookingTarget] = React.useState<{ type: 'travel' | 'hotel', item: any } | null>(null);
  const [passengerName, setPassengerName] = React.useState('Toji Fushiguro');
  
  // Success notification
  const [showSuccessToast, setShowSuccessToast] = React.useState<string | null>(null);

  React.useEffect(() => {
    const tripStr = localStorage.getItem('planned_trip');
    if (tripStr) {
      try {
        setPlannedTrip(JSON.parse(tripStr));
      } catch (e) {}
    }
  }, []);

  const handleOpenBookingModal = (type: 'travel' | 'hotel', item: any) => {
    setBookingTarget({ type, item });
  };

  const handleConfirmBooking = () => {
    if (!bookingTarget || !plannedTrip) return;
    
    const updatedTrip = { ...plannedTrip };
    if (!updatedTrip.bookings) {
      updatedTrip.bookings = {};
    }

    const calculatedNights = getDaysBetween(plannedTrip.startDate, plannedTrip.endDate);
    const travelersCount = plannedTrip.travelers || 1;

    const scale = getCurrencyScale(code);
    if (bookingTarget.type === 'travel') {
      const isDaily = bookingTarget.item.duration === 'Daily Rental';
      const travelTotalRaw = isDaily 
        ? bookingTarget.item.price * calculatedNights 
        : bookingTarget.item.price * travelersCount;
      const travelTotal = travelTotalRaw * scale;

      updatedTrip.bookings.travel = {
        ...bookingTarget.item,
        passengerName,
        totalPrice: travelTotal,
        bookedAt: new Date().toISOString()
      };
      setShowSuccessToast(`Successfully booked your ${bookingTarget.item.type}!`);
    } else {
      const hotelTotalRaw = bookingTarget.item.pricePerNight * calculatedNights;
      const hotelTotal = hotelTotalRaw * scale;
      updatedTrip.bookings.hotel = {
        ...bookingTarget.item,
        passengerName,
        checkIn: plannedTrip.startDate + ' 15:00',
        checkOut: plannedTrip.endDate + ' 11:00',
        totalPrice: hotelTotal,
        bookedAt: new Date().toISOString()
      };
      setShowSuccessToast(`Successfully confirmed your room at ${bookingTarget.item.name}!`);
    }

    localStorage.setItem('planned_trip', JSON.stringify(updatedTrip));
    setPlannedTrip(updatedTrip);
    setBookingTarget(null);

    // Auto-clear toast after 4 seconds
    setTimeout(() => {
      setShowSuccessToast(null);
    }, 4000);
  };

  const handleCancelBooking = (type: 'travel' | 'hotel') => {
    if (!plannedTrip) return;
    const updatedTrip = { ...plannedTrip };
    if (updatedTrip.bookings) {
      delete updatedTrip.bookings[type];
      localStorage.setItem('planned_trip', JSON.stringify(updatedTrip));
      setPlannedTrip(updatedTrip);
    }
  };

  if (!plannedTrip) {
    return (
      <main className="flex-1 flex flex-col p-8 z-10 overflow-y-auto">
        <header className="mb-10">
          <h2 className="text-3xl font-bold text-white tracking-tight">Your Bookings</h2>
          <p className="text-slate-400 text-sm mt-1">Confirmed reservations and tickets.</p>
        </header>
        
        <div className="flex-1 flex flex-col items-center justify-center max-w-3xl mx-auto w-full text-center mt-20">
          <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-6 border border-white/10 animate-pulse">
            <Plane className="text-violet-400" size={32} />
          </div>
          <h3 className="text-2xl font-bold text-white mb-3">No Active Trip Found</h3>
          <p className="text-slate-400 mb-8 max-w-md">
            You need to plan a trip first using the AI Trip Planner to unlock personalized travel and accommodation suggestions.
          </p>
          <button 
            onClick={() => {
              window.dispatchEvent(new CustomEvent('navigate', { detail: 'AI Trip Planner' }));
            }}
            className="flex items-center gap-2 bg-white text-black px-8 py-3.5 rounded-full font-bold hover:bg-slate-200 transition-colors shadow-lg"
          >
            <Sparkles size={18} />
            Start Planning Now
          </button>
        </div>
      </main>
    );
  }

  let travelMode = plannedTrip.transportTo || 'Flight';
  const isKota = plannedTrip.destination?.toLowerCase().includes('kota');
  let showKotaFlightWarning = false;
  if (isKota && (travelMode === 'Flight' || !plannedTrip.transportTo)) {
    travelMode = 'Bus';
    showKotaFlightWarning = true;
  }
  const hotelStyle = plannedTrip.accommodation || 'Luxury Hotel';
  const travelersCount = plannedTrip.travelers || 1;
  const nightsCount = getDaysBetween(plannedTrip.startDate, plannedTrip.endDate);

  const travelSuggestions = getTravelingOptions(plannedTrip.origin, plannedTrip.destination, travelMode);
  const hotelSuggestions = getHotelOptions(plannedTrip.destination, hotelStyle);

  const bookedTravel = plannedTrip.bookings?.travel;
  const bookedHotel = plannedTrip.bookings?.hotel;

  return (
    <main className="flex-1 flex flex-col p-8 z-10 overflow-y-auto">
      <header className="mb-10">
        <h2 className="text-3xl font-bold text-white tracking-tight">Your Bookings</h2>
        <p className="text-slate-400 text-sm mt-1">
          Explore rates, view realistic suggestions, and confirm bookings for your trip to {plannedTrip.destination}.
        </p>
      </header>

      {/* Success Notification */}
      {showSuccessToast && (
        <div className="mb-6 p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl flex items-center gap-3 text-emerald-200 animate-in fade-in slide-in-from-top-4">
          <CheckCircle2 size={20} className="text-emerald-400" />
          <span className="text-sm font-medium">{showSuccessToast}</span>
        </div>
      )}

      <div className="max-w-4xl space-y-12">
        
        {/* SECTION 1: TRAVEL BOOKING */}
        <section className="space-y-4">
          <div className="flex items-center justify-between border-b border-white/5 pb-2">
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <Plane className="text-violet-400" size={20} />
              {travelMode} Details
            </h3>
            {bookedTravel && (
              <span className="text-xs font-semibold bg-emerald-500/10 text-emerald-400 px-3 py-1 rounded-full flex items-center gap-1">
                <CheckCircle2 size={12} /> Confirmed
              </span>
            )}
          </div>

          {isKota && showKotaFlightWarning && (
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs sm:text-sm leading-relaxed flex items-start gap-3 shadow-md">
              <AlertCircle size={20} className="text-amber-400 shrink-0 mt-0.5" />
              <div>
                <strong className="text-amber-300 font-bold block mb-1">No Active Commercial Airport in Kota</strong>
                Kota doesn't have an active commercial flight connection. We have automatically adjusted your booking options to premium <span className="text-white font-semibold">Bus</span> services.
              </div>
            </div>
          )}

          {bookedTravel ? (
            /* CONFIRMED PASS / TICKET CARD */
            <div className="bg-[#110E18] border border-white/5 rounded-[24px] overflow-hidden flex flex-col md:flex-row shadow-lg animate-in fade-in duration-300">
              <div className="p-8 flex-1 border-b md:border-b-0 md:border-r border-white/5 border-dashed relative">
                <div className="flex items-center justify-between gap-2 text-violet-400 mb-6">
                  <span className="font-semibold tracking-wide text-xs bg-violet-500/10 px-3 py-1 rounded-full uppercase">
                    {bookedTravel.type} Boarding Pass
                  </span>
                  <span className="text-slate-500 text-xs font-mono">{bookedTravel.code}</span>
                </div>
                
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <div className="text-4xl font-black text-white">{plannedTrip.origin.substring(0, 3).toUpperCase()}</div>
                    <div className="text-xs text-slate-500 mt-1">{plannedTrip.origin}</div>
                    <div className="text-xs font-medium text-slate-400 mt-2">{bookedTravel.departureTime}</div>
                  </div>
                  
                  <div className="flex-1 px-6 flex flex-col items-center">
                    <div className="text-[10px] text-slate-500 mb-1">{bookedTravel.duration}</div>
                    <div className="w-full relative flex items-center">
                      <div className="h-px w-full bg-white/10" />
                      <Plane size={14} className="text-violet-500 absolute left-1/2 -translate-x-1/2 -mt-0.5" />
                    </div>
                    <div className="text-[10px] text-slate-500 mt-1">Direct</div>
                  </div>
                  
                  <div className="text-right">
                    <div className="text-4xl font-black text-white">{plannedTrip.destination.substring(0, 3).toUpperCase()}</div>
                    <div className="text-xs text-slate-500 mt-1">{plannedTrip.destination}</div>
                    <div className="text-xs font-medium text-slate-400 mt-2">{bookedTravel.arrivalTime}</div>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-white/5 rounded-xl p-4">
                  <div>
                    <div className="text-[10px] text-slate-500 mb-0.5">PASSENGER</div>
                    <div className="text-sm font-bold text-white truncate">{bookedTravel.passengerName}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-500 mb-0.5">OPERATOR</div>
                    <div className="text-sm font-bold text-white truncate">{bookedTravel.operator}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-500 mb-0.5">ASSIGNED</div>
                    <div className="text-sm font-bold text-white">{bookedTravel.seat}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-500 mb-0.5">TOTAL PAID</div>
                    <div className="text-sm font-bold text-emerald-400">{formatCurrency(bookedTravel.totalPrice, symbol, code)}</div>
                  </div>
                </div>

                <div className="mt-4 flex justify-end">
                  <button 
                    onClick={() => handleCancelBooking('travel')}
                    className="flex items-center gap-1.5 text-xs text-rose-400 hover:text-rose-300 transition-colors font-medium bg-rose-500/5 px-3 py-1.5 rounded-lg border border-rose-500/10"
                  >
                    <Trash2 size={13} /> Cancel Travel
                  </button>
                </div>
              </div>
              
              <div className="p-8 md:w-64 flex flex-col justify-center items-center bg-[#1A1625] border-t md:border-t-0 border-white/5">
                <img src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(bookedTravel.code + '-' + bookedTravel.passengerName)}&color=a78bfa&bgcolor=1A1625`} alt="QR Ticket Code" className="w-28 h-28 rounded-lg opacity-80 mix-blend-screen" />
                <div className="mt-4 flex items-center gap-2 text-emerald-400">
                  <CheckCircle2 size={15} />
                  <span className="text-xs font-bold tracking-wider uppercase">Gate Confirmed</span>
                </div>
              </div>
            </div>
          ) : (
            /* SUGGESTIONS LIST */
            <div className="space-y-4">
              <p className="text-xs text-slate-400 bg-white/5 border border-white/5 rounded-xl px-4 py-2.5 inline-flex items-center gap-1.5">
                <Briefcase size={14} className="text-violet-400" />
                Select a departure tailored to your start location: <strong className="text-white">{plannedTrip.origin}</strong>
              </p>
              
              <div className="grid grid-cols-1 gap-4">
                {travelSuggestions.map((opt) => {
                  const isExpanded = expandedTravelId === opt.id;
                  const isDaily = opt.duration === 'Daily Rental';
                  const totalCost = isDaily ? opt.price * nightsCount : opt.price * travelersCount;

                  return (
                    <div 
                      key={opt.id} 
                      className="bg-[#110E18] border border-white/5 rounded-2xl p-5 hover:border-violet-500/20 transition-all shadow-md flex flex-col"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-violet-600/10 flex items-center justify-center text-violet-400 border border-violet-500/10">
                            {opt.type === 'Car Rental' ? <Car size={18} /> : <Plane size={18} />}
                          </div>
                          <div>
                            <h4 className="text-base font-bold text-white">{opt.operator}</h4>
                            <p className="text-xs text-slate-400 font-mono">{opt.code} • {opt.route}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 text-sm font-medium">
                          <div className="text-left sm:text-right">
                            <span className="text-xs text-slate-500 block">Departure</span>
                            <span className="text-white font-semibold">{opt.departureTime}</span>
                          </div>
                          <div className="text-left sm:text-right">
                            <span className="text-xs text-slate-500 block">Arrival</span>
                            <span className="text-white font-semibold">{opt.arrivalTime}</span>
                          </div>
                        </div>

                        <div className="flex sm:flex-col items-baseline sm:items-end justify-between sm:justify-center border-t sm:border-t-0 pt-3 sm:pt-0 border-white/5">
                          <div className="text-right">
                            <span className="text-xs text-slate-500 block">
                              {isDaily ? `${formatScaledPrice(opt.price, symbol, code)}/day` : `${formatScaledPrice(opt.price, symbol, code)} / person`}
                            </span>
                            <span className="text-lg font-extrabold text-emerald-400">{formatScaledPrice(totalCost, symbol, code)} <span className="text-xs font-normal text-slate-400">total</span></span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 self-stretch sm:self-auto">
                          <button 
                            onClick={() => setExpandedTravelId(isExpanded ? null : opt.id)}
                            className="flex-1 sm:flex-none p-2.5 rounded-xl bg-white/5 text-slate-300 hover:text-white hover:bg-white/10 transition-colors flex items-center justify-center"
                            title="View Information"
                          >
                            <Info size={18} />
                          </button>
                          <button 
                            onClick={() => handleOpenBookingModal('travel', opt)}
                            className="flex-2 sm:flex-none bg-violet-600 hover:bg-violet-500 text-white font-bold px-5 py-2.5 rounded-xl text-xs transition-colors shadow-[0_0_15px_rgba(124,58,237,0.2)] flex items-center justify-center gap-1"
                          >
                            Book Option <ArrowRight size={14} />
                          </button>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="mt-4 pt-4 border-t border-white/5 text-xs text-slate-300 leading-relaxed bg-[#1A1625]/50 p-4 rounded-xl">
                          <p className="font-semibold text-violet-400 mb-1">Detailed Itinerary Info & Policy:</p>
                          <p className="mb-2">{opt.details}</p>
                          <p className="text-slate-400">
                            * Pricing is simulated in real-time based on active dates <span className="text-white font-mono">{plannedTrip.startDate}</span> to <span className="text-white font-mono">{plannedTrip.endDate}</span> ({nightsCount} days) and <span className="text-white">{travelersCount} travelers</span>.
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* SECTION 2: ACCOMMODATION BOOKING */}
        <section className="space-y-4">
          <div className="flex items-center justify-between border-b border-white/5 pb-2">
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <Hotel className="text-violet-400" size={20} />
              {hotelStyle} Suggestions
            </h3>
            {bookedHotel && (
              <span className="text-xs font-semibold bg-emerald-500/10 text-emerald-400 px-3 py-1 rounded-full flex items-center gap-1">
                <CheckCircle2 size={12} /> Confirmed
              </span>
            )}
          </div>

          {bookedHotel ? (
            /* CONFIRMED HOTEL VOUCHER CARD */
            <div className="bg-[#110E18] border border-white/5 rounded-[24px] overflow-hidden flex flex-col md:flex-row shadow-lg animate-in fade-in duration-300">
              <div className="md:w-56 h-48 md:h-auto overflow-hidden relative shrink-0">
                <img 
                  src={bookedHotel.image} 
                  alt="Booked Hotel" 
                  className="w-full h-full object-cover" 
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ae/Victoria_Memorial%2C_Kolkata.jpg/960px-Victoria_Memorial%2C_Kolkata.jpg";
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-black/80 to-transparent"></div>
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-violet-400 mb-2">
                    <Hotel size={15} />
                    <span className="font-semibold text-xs tracking-wider uppercase">Hotel Reservation Voucher</span>
                  </div>
                  <h3 className="text-xl font-bold text-white mb-1">{bookedHotel.name}</h3>
                  <p className="text-xs text-slate-400 flex items-center gap-1">
                    <MapPin size={12} /> {bookedHotel.address}
                  </p>
                </div>
                
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 border-t border-white/5 pt-4">
                  <div>
                    <div className="text-[10px] text-slate-500 mb-0.5">CHECK IN</div>
                    <div className="text-xs font-bold text-white">{formatDateNice(plannedTrip.startDate)}, 15:00</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-500 mb-0.5">CHECK OUT</div>
                    <div className="text-xs font-bold text-white">{formatDateNice(plannedTrip.endDate)}, 11:00</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-500 mb-0.5">GUEST NAME</div>
                    <div className="text-xs font-bold text-white truncate">{bookedHotel.passengerName}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-500 mb-0.5">TOTAL PRICE</div>
                    <div className="text-xs font-bold text-emerald-400 font-mono">{formatCurrency(bookedHotel.totalPrice, symbol, code)}</div>
                  </div>
                </div>

                <div className="mt-4 pt-3 flex justify-between items-center">
                  <span className="text-[10px] text-slate-400 leading-none">Rating: {bookedHotel.rating}</span>
                  <button 
                    onClick={() => handleCancelBooking('hotel')}
                    className="flex items-center gap-1 text-xs text-rose-400 hover:text-rose-300 transition-colors font-medium bg-rose-500/5 px-3 py-1.5 rounded-lg border border-rose-500/10"
                  >
                    <Trash2 size={13} /> Cancel Reservation
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* SUGGESTIONS LIST */
            <div className="space-y-4">
              <p className="text-xs text-slate-400 bg-white/5 border border-white/5 rounded-xl px-4 py-2.5 inline-flex items-center gap-1.5">
                <MapPin size={14} className="text-violet-400" />
                Select a room in your requested style: <strong className="text-white">{hotelStyle}</strong>
              </p>

              <div className="grid grid-cols-1 gap-4">
                {hotelSuggestions.map((opt) => {
                  const isExpanded = expandedHotelId === opt.id;
                  const totalCost = opt.pricePerNight * nightsCount;

                  return (
                    <div 
                      key={opt.id} 
                      className="bg-[#110E18] border border-white/5 rounded-2xl overflow-hidden hover:border-violet-500/20 transition-all shadow-md flex flex-col md:flex-row"
                    >
                      <div className="md:w-48 h-36 md:h-auto overflow-hidden relative shrink-0">
                        <img 
                          src={opt.image} 
                          alt={opt.name} 
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ae/Victoria_Memorial%2C_Kolkata.jpg/960px-Victoria_Memorial%2C_Kolkata.jpg";
                          }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-black/60 to-transparent"></div>
                      </div>
                      
                      <div className="p-5 flex-1 flex flex-col justify-between">
                        <div className="flex flex-col md:flex-row md:items-start justify-between gap-2">
                          <div>
                            <h4 className="text-base font-bold text-white">{opt.name}</h4>
                            <p className="text-xs text-violet-400 font-semibold mb-1">{opt.rating}</p>
                            <p className="text-xs text-slate-400 flex items-center gap-1"><MapPin size={12} /> {opt.address}</p>
                          </div>
                          <div className="text-left md:text-right mt-2 md:mt-0 shrink-0">
                            <span className="text-xs text-slate-500 block">{formatScaledPrice(opt.pricePerNight, symbol, code)} / night</span>
                            <span className="text-lg font-extrabold text-emerald-400">{formatScaledPrice(totalCost, symbol, code)} <span className="text-xs font-normal text-slate-400">for {nightsCount} nights</span></span>
                          </div>
                        </div>

                        <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between gap-4">
                          <button 
                            onClick={() => setExpandedHotelId(isExpanded ? null : opt.id)}
                            className="text-xs text-slate-400 hover:text-white transition-colors flex items-center gap-1"
                          >
                            <Info size={14} /> {isExpanded ? 'Hide description' : 'View amenities & info'}
                          </button>
                          
                          <button 
                            onClick={() => handleOpenBookingModal('hotel', opt)}
                            className="bg-violet-600 hover:bg-violet-500 text-white font-bold px-4 py-2 rounded-xl text-xs transition-colors shadow-[0_0_15px_rgba(124,58,237,0.2)]"
                          >
                            Book Room
                          </button>
                        </div>

                        {isExpanded && (
                          <div className="mt-3 pt-3 border-t border-white/5 text-xs text-slate-300 leading-relaxed bg-[#1A1625]/50 p-3 rounded-lg">
                            <p className="font-semibold text-violet-400 mb-1">Included Amenities & Details:</p>
                            <p>{opt.details}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>

      </div>

      {/* DETAILED BOOKING DIALOG MODAL */}
      {bookingTarget && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#110E18] border border-white/10 rounded-[32px] p-8 max-w-md w-full shadow-2xl relative animate-in zoom-in-95 duration-200">
            <button 
              onClick={() => setBookingTarget(null)}
              className="absolute top-6 right-6 text-slate-400 hover:text-white transition-colors"
            >
              <X size={20} />
            </button>

            <h4 className="text-xl font-extrabold text-white mb-2 flex items-center gap-2">
              <Sparkles className="text-violet-400" size={20} />
              Confirm {bookingTarget.type === 'travel' ? 'Travel Booking' : 'Hotel Reservation'}
            </h4>
            <p className="text-xs text-slate-400 mb-6">
              Review real prices and provide guest details to finalize your reservation with our partners.
            </p>

            <div className="bg-[#1A1625] rounded-2xl p-5 mb-6 space-y-3 border border-white/5">
              <div>
                <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-wider">Item Name</span>
                <span className="text-sm font-semibold text-white">
                  {bookingTarget.type === 'travel' ? `${bookingTarget.item.operator} (${bookingTarget.item.code})` : bookingTarget.item.name}
                </span>
              </div>

              {bookingTarget.type === 'travel' ? (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-wider">Travelers</span>
                    <span className="text-sm font-semibold text-white">{travelersCount} traveler(s)</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-wider">Total Real Price</span>
                    <span className="text-sm font-bold text-emerald-400">
                      {formatScaledPrice(bookingTarget.item.duration === 'Daily Rental' ? bookingTarget.item.price * nightsCount : bookingTarget.item.price * travelersCount, symbol, code)}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-wider">Nights Count</span>
                    <span className="text-sm font-semibold text-white">{nightsCount} night(s)</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-wider">Total Real Price</span>
                    <span className="text-sm font-bold text-emerald-400">{formatScaledPrice(bookingTarget.item.pricePerNight * nightsCount, symbol, code)}</span>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-2 mb-6">
              <label className="text-xs font-semibold text-slate-300 block">Primary Passenger / Guest Name</label>
              <div className="relative">
                <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                <input 
                  type="text" 
                  value={passengerName}
                  onChange={(e) => setPassengerName(e.target.value)}
                  className="w-full bg-[#1A1625] border border-white/10 rounded-xl py-3 pl-11 pr-4 text-sm text-white focus:outline-none focus:ring-2 focus:ring-violet-500/50"
                  placeholder="Enter passenger name"
                />
              </div>
            </div>

            <div className="flex gap-4">
              <button 
                onClick={() => setBookingTarget(null)}
                className="flex-1 py-3 bg-white/5 hover:bg-white/10 text-slate-300 rounded-xl font-bold transition-all text-xs"
              >
                Cancel
              </button>
              <button 
                onClick={handleConfirmBooking}
                className="flex-1 py-3 bg-violet-600 hover:bg-violet-500 text-white rounded-xl font-bold transition-all text-xs shadow-lg shadow-violet-500/20"
              >
                Confirm Booking
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
