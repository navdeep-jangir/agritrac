export interface LocationDetectionResult {
  location: string;
  isFallback: boolean;
}

export const DEFAULT_FALLBACK_LOCATION = 'Jaipur, Rajasthan';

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
 * Uses browser Geolocation API + free OpenStreetMap Nominatim reverse geocoding
 * to detect the farmer's real village, town, or city name, with graceful fallback.
 */
export async function detectUserLocation(): Promise<LocationDetectionResult> {
  if (typeof navigator === 'undefined' || !navigator.geolocation) {
    return { location: DEFAULT_FALLBACK_LOCATION, isFallback: true };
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
        return { location: DEFAULT_FALLBACK_LOCATION, isFallback: true };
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
        return { location: `${locality}, ${region}`, isFallback: false };
      }
      if (locality) {
        return { location: locality, isFallback: false };
      }
    } catch {
      clearTimeout(timeoutId);
    }
  } catch {
    // Permission denied, timeout, or unavailable
  }

  return { location: DEFAULT_FALLBACK_LOCATION, isFallback: true };
}
