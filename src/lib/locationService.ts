import { GeoCoords } from '@/types/database';

export interface LocationDetectionResult {
  location: string;
  isFallback: boolean;
  coords?: GeoCoords;
}

export const DEFAULT_FALLBACK_LOCATION = 'Jaipur, Rajasthan';
const LAST_GPS_COORDS_KEY = 'agritrac_last_gps_coords_v1';

export const INDIAN_LOCATION_COORDS: Record<string, GeoCoords> = {
  jaipur: { lat: 26.9124, lng: 75.7873 },
  karnal: { lat: 29.6857, lng: 76.9905 },
  nissing: { lat: 29.7082, lng: 76.7485 },
  'निसिंग': { lat: 29.7082, lng: 76.7485 },
  taraori: { lat: 29.8012, lng: 76.9355 },
  'तरावड़ी': { lat: 29.8012, lng: 76.9355 },
  gharaunda: { lat: 29.5385, lng: 76.9718 },
  'घरौंडा': { lat: 29.5385, lng: 76.9718 },
  nilokheri: { lat: 29.8350, lng: 76.9235 },
  'नीलोखेड़ी': { lat: 29.8350, lng: 76.9235 },
  rampur: { lat: 28.8152, lng: 79.0270 },
  'रामपुर': { lat: 28.8152, lng: 79.0270 },
  hisar: { lat: 29.1492, lng: 75.7217 },
  ludhiana: { lat: 30.9010, lng: 75.8573 },
  patiala: { lat: 30.3398, lng: 76.3869 },
  sikar: { lat: 27.6094, lng: 75.1398 },
  alwar: { lat: 27.5530, lng: 76.6346 },
  meerut: { lat: 28.9845, lng: 77.7064 },
  muzaffarnagar: { lat: 29.4727, lng: 77.7085 },
  daurala: { lat: 29.1180, lng: 77.6920 },
  'दौराला': { lat: 29.1180, lng: 77.6920 },
  sardhana: { lat: 29.1450, lng: 77.6150 },
  'सरधना': { lat: 29.1450, lng: 77.6150 },
  hastinapur: { lat: 29.1680, lng: 78.0050 },
  'हस्तिनापुर': { lat: 29.1680, lng: 78.0050 },
  mawana: { lat: 29.1010, lng: 77.9180 },
  'मवाना': { lat: 29.1010, lng: 77.9180 },
  indore: { lat: 22.7196, lng: 75.8577 },
  nashik: { lat: 19.9975, lng: 73.7898 },
  anand: { lat: 22.5645, lng: 72.9289 },
  coimbatore: { lat: 11.0168, lng: 76.9558 },
  guntur: { lat: 16.3067, lng: 80.4365 },
  delhi: { lat: 28.6139, lng: 77.2090 },
  jodhpur: { lat: 26.2389, lng: 73.0243 },
  udaipur: { lat: 24.5854, lng: 73.7125 },
  kota: { lat: 25.2138, lng: 75.8648 },
  ajmer: { lat: 26.4499, lng: 74.6399 },
  bikaner: { lat: 28.0229, lng: 73.3119 },
  rohtak: { lat: 28.8955, lng: 76.6066 },
  panipat: { lat: 29.3909, lng: 76.9635 },
  ambala: { lat: 30.3782, lng: 76.7767 },
  lucknow: { lat: 26.8467, lng: 80.9462 },
  bhopal: { lat: 23.2599, lng: 77.4126 },
  pune: { lat: 18.5204, lng: 73.8567 },
  ahmedabad: { lat: 23.0225, lng: 72.5714 },
  chandigarh: { lat: 30.7333, lng: 76.7794 },
  rajasthan: { lat: 26.9124, lng: 75.7873 },
  haryana: { lat: 29.6857, lng: 76.9905 },
  punjab: { lat: 30.9010, lng: 75.8573 },
};

export const POPULAR_AGRI_LOCATIONS: string[] = [
  'Jaipur, Rajasthan',
  'Nissing, Karnal',
  'Karnal, Haryana',
  'Rampur, Uttar Pradesh',
  'Hisar, Haryana',
  'Ludhiana, Punjab',
  'Patiala, Punjab',
  'Sikar, Rajasthan',
  'Alwar, Rajasthan',
  'Meerut, Uttar Pradesh',
  'Indore, Madhya Pradesh',
  'Nashik, Maharashtra',
  'Anand, Gujarat',
  'Coimbatore, Tamil Nadu',
  'Guntur, Andhra Pradesh',
];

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
 * Checks if a stored location is a generic admin/placeholder string like "Headquarters".
 */
export function isPlaceholderLocation(loc?: string | null): boolean {
  if (!loc || !loc.trim()) return true;
  const lower = loc.toLowerCase();
  return lower.includes('headquarters') || loc.includes('मुख्यालय');
}

/**
 * Returns a safe initial agricultural location, avoiding admin "Headquarters" defaults.
 */
export function getInitialFarmerLocation(userVillage?: string | null): string {
  if (userVillage && !isPlaceholderLocation(userVillage)) {
    return userVillage;
  }
  return DEFAULT_FALLBACK_LOCATION;
}

/**
 * Resolves approximate coordinates for an Indian city, town, or village name,
 * falling back to cached GPS coordinates if available or Jaipur, Rajasthan.
 */
export function resolveCoordsFromLocationName(locationName?: string | null): GeoCoords {
  if (locationName && locationName.trim()) {
    const lower = locationName.toLowerCase();
    for (const [key, coords] of Object.entries(INDIAN_LOCATION_COORDS)) {
      if (lower.includes(key)) {
        return { ...coords };
      }
    }
  }

  // Fallback to last detected browser GPS coords if available
  try {
    const cached = localStorage.getItem(LAST_GPS_COORDS_KEY);
    if (cached) {
      const parsed = JSON.parse(cached) as GeoCoords;
      if (typeof parsed.lat === 'number' && typeof parsed.lng === 'number') {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }

  return { ...INDIAN_LOCATION_COORDS.jaipur };
}

/**
 * Places a tractor deterministically within 1.5 - 9.4 km of the farmer's coordinates
 * so local map views never span different states or districts.
 */
export function getLocalTractorCoords(
  farmerCoords: GeoCoords,
  distanceKm: number = 4.2,
  seedId: string = 'tractor-101'
): GeoCoords {
  const clampedKm = Math.min(9.4, Math.max(1.5, Number(distanceKm) || 4.2));
  let hash = 0;
  for (let i = 0; i < seedId.length; i++) {
    hash = (hash * 31 + seedId.charCodeAt(i)) | 0;
  }
  const angleRad = ((Math.abs(hash) % 360) * Math.PI) / 180;
  const latDeg = (clampedKm * Math.cos(angleRad)) / 111;
  const cosLat = Math.max(0.2, Math.cos((farmerCoords.lat * Math.PI) / 180));
  const lngDeg = (clampedKm * Math.sin(angleRad)) / (111 * cosLat);

  return {
    lat: Number((farmerCoords.lat + latDeg).toFixed(6)),
    lng: Number((farmerCoords.lng + lngDeg).toFixed(6)),
  };
}

/**
 * Uses browser Geolocation API + free OpenStreetMap Nominatim reverse geocoding
 * to detect the farmer's real village, town, or city name, with graceful fallback.
 */
export async function detectUserLocation(): Promise<LocationDetectionResult> {
  if (typeof navigator === 'undefined' || !navigator.geolocation) {
    return {
      location: DEFAULT_FALLBACK_LOCATION,
      isFallback: true,
      coords: { ...INDIAN_LOCATION_COORDS.jaipur },
    };
  }

  try {
    const position = await new Promise<GeolocationPosition>((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject, {
        enableHighAccuracy: false,
        timeout: 6000,
        maximumAge: 300000,
      });
    });

    const { latitude, longitude } = position.coords;
    const coords: GeoCoords = { lat: latitude, lng: longitude };
    try {
      localStorage.setItem(LAST_GPS_COORDS_KEY, JSON.stringify(coords));
    } catch {
      // ignore
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=14&addressdetails=1`,
        {
          signal: controller.signal,
          headers: {
            Accept: 'application/json',
          },
        }
      );
      clearTimeout(timeoutId);

      if (!response.ok) {
        return { location: DEFAULT_FALLBACK_LOCATION, isFallback: true, coords };
      }

      const data = await response.json();
      const addr = data?.address || {};
      const locality =
        addr.village ||
        addr.town ||
        addr.city ||
        addr.suburb ||
        addr.county ||
        addr.state_district;
      const region = addr.state || addr.country;

      if (locality && region) {
        return { location: `${locality}, ${region}`, isFallback: false, coords };
      }
      if (locality) {
        return { location: locality, isFallback: false, coords };
      }
    } catch {
      clearTimeout(timeoutId);
    }

    return { location: DEFAULT_FALLBACK_LOCATION, isFallback: true, coords };
  } catch {
    // Permission denied, timeout, or unavailable
  }

  return {
    location: DEFAULT_FALLBACK_LOCATION,
    isFallback: true,
    coords: { ...INDIAN_LOCATION_COORDS.jaipur },
  };
}
