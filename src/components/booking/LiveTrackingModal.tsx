import React, { useEffect, useRef, useState, useCallback } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Booking, GeoCoords } from '@/types/database';
import { AgritracStore } from '@/lib/store';
import { useLanguage } from '@/context/LanguageContext';
import {
  X,
  Phone,
  ShieldCheck,
  Crosshair,
  ZoomIn,
  ZoomOut,
  MapPin,
  Tractor,
  Play,
  Square,
  Radio,
  KeyRound,
  Navigation,
  Clock,
  Info,
} from 'lucide-react';

// Fix default Leaflet marker icon paths for Vite production builds
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const AVERAGE_TRACTOR_SPEED_KMH = 22;

/**
 * Computes great-circle distance in kilometres using the Haversine formula.
 */
export function calculateHaversineKm(a: GeoCoords, b: GeoCoords): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lng - a.lng);
  const sinLat = Math.sin(dLat / 2);
  const sinLon = Math.sin(dLon / 2);
  const h =
    sinLat * sinLat +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLon * sinLon;
  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  return R * c;
}

/**
 * Generates a deterministic starting point ~3.1 km away from the farmer's field for repeatable demos.
 */
function getDeterministicSimStart(farmerCoords: GeoCoords): GeoCoords {
  return {
    lat: Number((farmerCoords.lat + 0.0235).toFixed(6)),
    lng: Number((farmerCoords.lng - 0.0175).toFixed(6)),
  };
}

interface LiveTrackingModalProps {
  bookingId: string;
  isOpen: boolean;
  onClose: () => void;
  defaultSimulate?: boolean;
}

export const LiveTrackingModal: React.FC<LiveTrackingModalProps> = ({
  bookingId,
  isOpen,
  onClose,
  defaultSimulate = false,
}) => {
  const { language } = useLanguage();
  const isHi = language === 'hi';

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const farmerMarkerRef = useRef<L.Marker | null>(null);
  const tractorMarkerRef = useRef<L.Marker | null>(null);
  const routeLineRef = useRef<L.Polyline | null>(null);
  const simTimerRef = useRef<number | null>(null);

  const [booking, setBooking] = useState<Booking | undefined>(() =>
    AgritracStore.getBookingById(bookingId)
  );
  const [locationState, setLocationState] = useState(() =>
    AgritracStore.getBookingLocation(bookingId)
  );

  // Separate simulated coordinates state so real store GPS is NEVER overwritten
  const [isSimulating, setIsSimulating] = useState<boolean>(defaultSimulate);
  const [simCoords, setSimCoords] = useState<GeoCoords | null>(null);
  const [simCompleted, setSimCompleted] = useState<boolean>(false);

  const syncFromStore = useCallback(() => {
    setBooking(AgritracStore.getBookingById(bookingId));
    setLocationState(AgritracStore.getBookingLocation(bookingId));
  }, [bookingId]);

  // Listen for same-device updates via storage & custom Agritrac events
  useEffect(() => {
    if (!isOpen) return;
    syncFromStore();

    const handleStorage = (e: StorageEvent) => {
      if (!e.key || e.key.includes('agritrac_bookings')) {
        syncFromStore();
      }
    };
    const handleCustom = (e: Event) => {
      const detail = (e as CustomEvent)?.detail;
      if (!detail?.bookingId || detail.bookingId === bookingId) {
        syncFromStore();
      }
    };

    window.addEventListener('storage', handleStorage);
    window.addEventListener('agritrac_booking_location_updated', handleCustom);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('agritrac_booking_location_updated', handleCustom);
    };
  }, [isOpen, bookingId, syncFromStore]);

  // Active tractor coordinates: simulated (local only) vs persisted store coordinates
  const activeTractorCoords: GeoCoords =
    isSimulating && simCoords ? simCoords : locationState.tractor_coords;
  const farmerCoords: GeoCoords = locationState.farmer_coords;

  // Compute distance & ETA using Haversine formula
  const distanceKm = calculateHaversineKm(activeTractorCoords, farmerCoords);
  const etaMinutes =
    distanceKm <= 0.05
      ? 0
      : Math.max(1, Math.round((distanceKm / AVERAGE_TRACTOR_SPEED_KMH) * 60));

  // Stop simulation cleanly
  const stopSimulation = useCallback(() => {
    if (simTimerRef.current !== null) {
      window.clearInterval(simTimerRef.current);
      simTimerRef.current = null;
    }
    setIsSimulating(false);
    setSimCoords(null);
    setSimCompleted(false);
  }, []);

  // Deterministic demo simulation loop
  const startSimulation = useCallback(() => {
    if (simTimerRef.current !== null) {
      window.clearInterval(simTimerRef.current);
      simTimerRef.current = null;
    }

    const start = getDeterministicSimStart(farmerCoords);
    const totalSteps = 24;
    let step = 0;

    setSimCompleted(false);
    setIsSimulating(true);
    setSimCoords(start);

    simTimerRef.current = window.setInterval(() => {
      step += 1;
      const progress = Math.min(1, step / totalSteps);
      const nextCoords: GeoCoords = {
        lat: Number((start.lat + (farmerCoords.lat - start.lat) * progress).toFixed(6)),
        lng: Number((start.lng + (farmerCoords.lng - start.lng) * progress).toFixed(6)),
      };
      setSimCoords(nextCoords);

      if (step >= totalSteps) {
        if (simTimerRef.current !== null) {
          window.clearInterval(simTimerRef.current);
          simTimerRef.current = null;
        }
        setSimCompleted(true);
      }
    }, 550);
  }, [farmerCoords]);

  // Trigger defaultSimulate on open if requested, and ALWAYS clear timers when modal closes
  useEffect(() => {
    if (isOpen && defaultSimulate) {
      startSimulation();
    }
    if (!isOpen) {
      stopSimulation();
    }
    return () => {
      if (simTimerRef.current !== null) {
        window.clearInterval(simTimerRef.current);
        simTimerRef.current = null;
      }
    };
  }, [isOpen, defaultSimulate, startSimulation, stopSimulation]);

  // Initialize Leaflet Map once when modal opens
  useEffect(() => {
    if (!isOpen || !mapContainerRef.current) return;

    if (mapRef.current) {
      mapRef.current.remove();
      mapRef.current = null;
    }

    const map = L.map(mapContainerRef.current, {
      center: [farmerCoords.lat, farmerCoords.lng],
      zoom: 13,
      zoomControl: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const farmerIcon = L.divIcon({
      className: 'agritrac-farmer-pin',
      html: `<div style="display:flex;flex-direction:column;align-items:center;">
        <div style="width:32px;height:32px;border-radius:9999px;background:#15803d;border:3px solid #ffffff;box-shadow:0 4px 12px rgba(0,0,0,0.35);display:flex;align-items:center;justify-content:center;color:#fff;font-size:15px;">📍</div>
        <span style="margin-top:2px;background:#14532d;color:#fff;font-size:10px;font-weight:800;padding:1px 6px;border-radius:6px;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,0.25);">${
          isHi ? 'आपका खेत' : 'Your Farm'
        }</span>
      </div>`,
      iconSize: [70, 52],
      iconAnchor: [35, 32],
    });

    const tractorIcon = L.divIcon({
      className: 'agritrac-tractor-pin',
      html: `<div style="display:flex;flex-direction:column;align-items:center;">
        <div style="width:36px;height:36px;border-radius:9999px;background:#F4C542;border:3px solid #143D24;box-shadow:0 4px 14px rgba(0,0,0,0.38);display:flex;align-items:center;justify-content:center;font-size:18px;">🚜</div>
        <span style="margin-top:2px;background:#143D24;color:#F4C542;font-size:10px;font-weight:900;padding:1px 6px;border-radius:6px;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,0.25);">${
          isHi ? 'ट्रैक्टर' : 'Tractor'
        }</span>
      </div>`,
      iconSize: [70, 56],
      iconAnchor: [35, 36],
    });

    const farmerMarker = L.marker([farmerCoords.lat, farmerCoords.lng], {
      icon: farmerIcon,
    }).addTo(map);

    const tractorMarker = L.marker(
      [activeTractorCoords.lat, activeTractorCoords.lng],
      { icon: tractorIcon }
    ).addTo(map);

    const polyline = L.polyline(
      [
        [activeTractorCoords.lat, activeTractorCoords.lng],
        [farmerCoords.lat, farmerCoords.lng],
      ],
      {
        color: '#15803d',
        weight: 4,
        opacity: 0.85,
        dashArray: '8, 10',
      }
    ).addTo(map);

    farmerMarkerRef.current = farmerMarker;
    tractorMarkerRef.current = tractorMarker;
    routeLineRef.current = polyline;
    mapRef.current = map;

    // Fit map bounds to show both markers cleanly
    const bounds = L.latLngBounds([
      [farmerCoords.lat, farmerCoords.lng],
      [activeTractorCoords.lat, activeTractorCoords.lng],
    ]);
    map.fitBounds(bounds, { padding: [55, 55], maxZoom: 15 });

    // Ensure tiles render properly inside modal animation
    setTimeout(() => {
      map.invalidateSize();
    }, 150);

    return () => {
      map.remove();
      mapRef.current = null;
      farmerMarkerRef.current = null;
      tractorMarkerRef.current = null;
      routeLineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, bookingId]);

  // Smoothly update tractor marker and dashed route polyline whenever coordinates change
  useEffect(() => {
    if (!mapRef.current || !tractorMarkerRef.current || !routeLineRef.current || !farmerMarkerRef.current) {
      return;
    }
    farmerMarkerRef.current.setLatLng([farmerCoords.lat, farmerCoords.lng]);
    tractorMarkerRef.current.setLatLng([activeTractorCoords.lat, activeTractorCoords.lng]);
    routeLineRef.current.setLatLngs([
      [activeTractorCoords.lat, activeTractorCoords.lng],
      [farmerCoords.lat, farmerCoords.lng],
    ]);
  }, [activeTractorCoords, farmerCoords]);

  if (!isOpen || !booking) return null;

  const tractor = booking.tractor || AgritracStore.getTractorById(booking.tractor_id);
  const isInProgress = booking.status === 'in_progress';

  const handleRecenter = () => {
    if (!mapRef.current) return;
    const bounds = L.latLngBounds([
      [farmerCoords.lat, farmerCoords.lng],
      [activeTractorCoords.lat, activeTractorCoords.lng],
    ]);
    mapRef.current.fitBounds(bounds, { padding: [55, 55], maxZoom: 15 });
  };

  const handleFocusFarmer = () => {
    mapRef.current?.setView([farmerCoords.lat, farmerCoords.lng], 15, { animate: true });
  };

  const handleFocusTractor = () => {
    mapRef.current?.setView([activeTractorCoords.lat, activeTractorCoords.lng], 15, { animate: true });
  };

  const handleZoomIn = () => mapRef.current?.zoomIn();
  const handleZoomOut = () => mapRef.current?.zoomOut();

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-0 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Live Tractor Tracking Map"
    >
      <div className="bg-white sm:rounded-3xl max-w-3xl w-full h-full sm:h-auto sm:max-h-[92vh] shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
        {/* Top Header */}
        <div className="px-4 py-3.5 bg-[#143D24] text-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-emerald-800 flex items-center justify-center shrink-0">
              <Navigation className="w-4 h-4 text-[#F4C542]" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-black text-sm sm:text-base truncate">
                  {isHi ? 'लाइव ट्रैक्टर ट्रैकिंग' : 'Live Tractor Tracking'}
                </h2>
                {isSimulating ? (
                  <span className="px-2 py-0.5 rounded-full bg-[#F4C542] text-slate-950 text-[10px] font-black uppercase tracking-wider">
                    DEMO MODE
                  </span>
                ) : locationState.is_live_sharing ? (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500 text-white text-[10px] font-black uppercase tracking-wider flex items-center gap-1">
                    <Radio className="w-3 h-3 animate-pulse" />
                    <span>{isHi ? 'लाइव GPS चालू' : 'LIVE GPS'}</span>
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full bg-slate-700 text-slate-200 text-[10px] font-bold uppercase tracking-wider">
                    {isHi ? 'अंतिम ज्ञात स्थान' : 'Last Known Location'}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-emerald-200 truncate">
                #{booking.id.toUpperCase().slice(-6)} • {booking.work_location}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              stopSimulation();
              onClose();
            }}
            aria-label="Close Live Tracking"
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Map Canvas + Floating Controls */}
        <div className="relative w-full h-72 sm:h-80 bg-slate-100 shrink-0">
          <div ref={mapContainerRef} className="w-full h-full z-0" />

          {/* Top-Left Simulation Toggle */}
          <div className="absolute top-3 left-3 z-[400] flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => (isSimulating ? stopSimulation() : startSimulation())}
              className={`px-3 py-1.5 rounded-xl text-xs font-black shadow-md flex items-center gap-1.5 transition cursor-pointer border ${
                isSimulating
                  ? 'bg-red-600 hover:bg-red-700 text-white border-red-400'
                  : 'bg-white hover:bg-amber-50 text-slate-900 border-slate-200'
              }`}
            >
              {isSimulating ? (
                <>
                  <Square className="w-3.5 h-3.5 fill-white" />
                  <span>{isHi ? 'सिमुलेशन रोकें' : 'Stop Simulation'}</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 text-emerald-700 fill-emerald-700" />
                  <span>{isHi ? 'ट्रैक्टर मूवमेंट सिमुलेट करें' : 'Simulate Tractor Movement'}</span>
                </>
              )}
            </button>
          </div>

          {/* Right Map Controls (Recenter, Zoom, Focus Farmer, Focus Tractor) */}
          <div className="absolute top-3 right-3 z-[400] flex flex-col gap-1.5">
            <button
              type="button"
              onClick={handleRecenter}
              title={isHi ? 'मैप रीसेंटर करें' : 'Recenter Map'}
              className="p-2 bg-white hover:bg-slate-50 text-slate-800 rounded-xl shadow-md border border-slate-200 cursor-pointer"
            >
              <Crosshair className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleZoomIn}
              title={isHi ? 'ज़ूम इन' : 'Zoom In'}
              className="p-2 bg-white hover:bg-slate-50 text-slate-800 rounded-xl shadow-md border border-slate-200 cursor-pointer"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleZoomOut}
              title={isHi ? 'ज़ूम आउट' : 'Zoom Out'}
              className="p-2 bg-white hover:bg-slate-50 text-slate-800 rounded-xl shadow-md border border-slate-200 cursor-pointer"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleFocusFarmer}
              title={isHi ? 'किसान का खेत दिखाएं' : 'Show Farmer Location'}
              className="p-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl shadow-md border border-emerald-600 cursor-pointer"
            >
              <MapPin className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleFocusTractor}
              title={isHi ? 'ट्रैक्टर की स्थिति दिखाएं' : 'Show Tractor Location'}
              className="p-2 bg-[#F4C542] hover:bg-amber-400 text-slate-950 rounded-xl shadow-md border border-amber-500 cursor-pointer"
            >
              <Tractor className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Uber-Style Rounded Bottom Information Card */}
        <div className="p-4 sm:p-6 bg-white space-y-4 overflow-y-auto flex-1">
          {/* Status + Distance + Estimated ETA */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div className="space-y-1">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black ${
                  isInProgress
                    ? 'bg-emerald-100 text-emerald-900'
                    : 'bg-amber-100 text-amber-900'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full animate-ping ${
                    isInProgress ? 'bg-emerald-600' : 'bg-amber-600'
                  }`}
                />
                <span>
                  {isInProgress
                    ? isHi
                      ? 'खेत में कार्य चालू है'
                      : 'Working in Field'
                    : simCompleted || distanceKm <= 0.05
                    ? isHi
                      ? 'ट्रैक्टर खेत पर पहुँच गया है'
                      : 'Tractor Arrived at Your Farm'
                    : isHi
                    ? 'आपके खेत की ओर आ रहा है'
                    : 'On the Way to Your Farm'}
                </span>
              </span>

              {isSimulating && (
                <p className="text-[11px] font-bold text-amber-700">
                  {isHi
                    ? 'डेमो सिमुलेशन सक्रिय है (यह वास्तविक GPS नहीं है)'
                    : 'Demo simulation active — simulated movement for preview'}
                </p>
              )}
            </div>

            {!isInProgress && (
              <div className="flex items-center gap-3">
                <div className="px-3.5 py-2 rounded-2xl bg-slate-50 border border-slate-200 text-center">
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">
                    {isHi ? 'शेष दूरी' : 'Distance'}
                  </span>
                  <span className="text-sm sm:text-base font-black text-slate-900 font-mono">
                    {distanceKm.toFixed(2)} km
                  </span>
                </div>

                <div className="px-3.5 py-2 rounded-2xl bg-emerald-50 border border-emerald-200 text-center">
                  <span className="text-[10px] font-bold text-emerald-700 uppercase flex items-center justify-center gap-1">
                    <Clock className="w-3 h-3" />
                    <span>{isHi ? 'अनुमानित समय' : 'Est. Arrival'}</span>
                  </span>
                  <span className="text-sm sm:text-base font-black text-emerald-900 font-mono">
                    {etaMinutes === 0
                      ? isHi
                        ? 'पहुँच गया'
                        : 'Arrived'
                      : `~${etaMinutes} min`}
                  </span>
                  <span className="block text-[9px] text-emerald-700 font-semibold">
                    {isHi ? '(अनुमानित)' : '(Estimated)'}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Tractor Details + RC Verified + Call Owner */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-black text-base text-slate-900">
                  {tractor?.brand || 'Mahindra'} {tractor?.model || '575 DI'}
                </h3>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-600 text-white text-[10px] font-black">
                  <ShieldCheck className="w-3 h-3" />
                  <span>{isHi ? '✓ आरसी सत्यापित' : '✓ RC Verified'}</span>
                </span>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-600 flex-wrap">
                <span className="font-mono font-bold bg-white px-2 py-0.5 rounded border border-slate-200 text-slate-800">
                  {tractor?.registration_number || 'HR-05-EA-4521'}
                </span>
                <span>•</span>
                <span>
                  {isHi ? 'मालिक:' : 'Owner:'}{' '}
                  <strong className="text-slate-900">
                    {tractor?.owner_name || 'बलविंदर सिंह'}
                  </strong>
                </span>
              </div>
            </div>

            <a
              href={`tel:${(tractor?.owner_phone || '9876543210').replace(/[^0-9+]/g, '')}`}
              className="py-2.5 px-4 bg-[#143D24] hover:bg-[#0d2a18] text-white font-black text-xs rounded-xl shadow flex items-center justify-center gap-1.5 shrink-0"
            >
              <Phone className="w-3.5 h-3.5 text-[#F4C542]" />
              <span>{isHi ? 'मालिक को कॉल करें' : 'Call Owner'}</span>
            </a>
          </div>

          {/* 4-Digit Start / End OTP Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div
              className={`p-3.5 rounded-2xl border flex items-center justify-between ${
                isInProgress
                  ? 'bg-emerald-50 border-emerald-200'
                  : 'bg-amber-50 border-amber-200'
              }`}
            >
              <div className="flex items-center gap-2">
                <KeyRound
                  className={`w-4 h-4 ${
                    isInProgress ? 'text-emerald-700' : 'text-amber-700'
                  }`}
                />
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-500 block">
                    {isHi ? 'कार्य शुरू OTP (Start OTP)' : 'Start Work OTP'}
                  </span>
                  <span className="text-xs font-bold text-slate-800">
                    {isInProgress
                      ? isHi
                        ? 'सत्यापित ✓ (कार्य शुरू)'
                        : 'Verified ✓ (Started)'
                      : isHi
                      ? 'ड्राइवर के पहुँचने पर दें'
                      : 'Share on tractor arrival'}
                  </span>
                </div>
              </div>
              <span className="font-mono text-lg font-black tracking-widest text-slate-900 bg-white px-2.5 py-1 rounded-xl border border-slate-200">
                {booking.start_otp || '4821'}
              </span>
            </div>

            <div className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-slate-600" />
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-500 block">
                    {isHi ? 'कार्य समाप्ति OTP (End OTP)' : 'End Work OTP'}
                  </span>
                  <span className="text-xs font-bold text-slate-800">
                    {isHi ? 'काम पूरा होने पर दें' : 'Share after job completion'}
                  </span>
                </div>
              </div>
              <span className="font-mono text-lg font-black tracking-widest text-slate-900 bg-white px-2.5 py-1 rounded-xl border border-slate-200">
                {booking.end_otp || '7935'}
              </span>
            </div>
          </div>

          {/* Transparent Sync Limitation Note */}
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-500 flex items-start gap-2">
            <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
            <span>
              {isHi
                ? 'नोट: इस डेमो मोड में लाइव GPS सिंक्रनाइज़ेशन एक ही डिवाइस/ब्राउज़र (localStorage) पर कार्य करता है। अलग-अलग डिवाइस के बीच रीयल-टाइम ट्रैकिंग के लिए बैकएंड डेटाबेस (जैसे Supabase Realtime) आवश्यक है।'
                : 'Note: In this local demo mode, live GPS updates synchronize across tabs on the same device. Cross-device real-time GPS tracking requires a cloud Realtime backend (e.g. Supabase Realtime).'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
