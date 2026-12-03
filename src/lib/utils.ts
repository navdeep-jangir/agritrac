import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(dateString: string, lang: string = 'en'): string {
  if (!dateString) return '';
  const date = new Date(dateString);
  const localeMap: Record<string, string> = {
    hi: 'hi-IN',
    en: 'en-IN',
    pa: 'pa-IN',
    gu: 'gu-IN',
    mr: 'mr-IN',
    bn: 'bn-IN',
    ta: 'ta-IN',
  };
  const locale = localeMap[lang] || 'en-IN';
  return date.toLocaleDateString(locale, {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(dateString: string, lang: string = 'en'): string {
  if (!dateString) return '';
  const date = new Date(dateString);
  const localeMap: Record<string, string> = {
    hi: 'hi-IN',
    en: 'en-IN',
    pa: 'pa-IN',
    gu: 'gu-IN',
    mr: 'mr-IN',
    bn: 'bn-IN',
    ta: 'ta-IN',
  };
  const locale = localeMap[lang] || 'en-IN';
  return date.toLocaleString(locale, {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export const PLATFORM_SERVICE_FEE = 80;

export const IMPLEMENT_HOURLY_RATES: Record<string, number> = {
  'Rotavator': 250,
  'Cultivator / Tiller': 150,
  'Cultivator': 150,
  'Trolley': 200,
  'Heavy Trolley': 200,
  'Seed Drill / Leveller': 200,
  'Seed Drill': 200,
  'Laser Leveller': 200,
  'Disc Harrow': 180,
  'Paddy Puddler': 180,
  'Super Seeder': 220,
};

export function getImplementHourlyRate(implementName: string): number {
  if (IMPLEMENT_HOURLY_RATES[implementName]) {
    return IMPLEMENT_HOURLY_RATES[implementName];
  }
  const lower = implementName.toLowerCase();
  if (lower.includes('rotavator')) return 250;
  if (lower.includes('cultivator') || lower.includes('tiller')) return 150;
  if (lower.includes('trolley')) return 200;
  if (lower.includes('drill') || lower.includes('seed') || lower.includes('level')) return 200;
  if (lower.includes('harrow') || lower.includes('puddler')) return 180;
  return 150;
}

export function generate4DigitOTP(): string {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

export const BIGHA_PER_ACRE = 1.6;

/**
 * Converts field area (in Acre or Bigha) into estimated tractor working hours.
 * Standard agricultural rate: ~2.5 hrs per Acre, ~1.5 hrs per Bigha (1 Acre ≈ 1.6 Bigha).
 */
export function convertAreaToHours(areaValue: number, areaUnit: 'acre' | 'bigha'): number {
  const clamped = Math.max(1, Math.min(50, Number(areaValue) || 1));
  const hrsPerUnit = areaUnit === 'acre' ? 2.5 : 1.5;
  return Math.max(1, Math.round(clamped * hrsPerUnit * 2) / 2);
}

export interface PricingParams {
  hourlyRate: number;
  durationHours: number;
  withDriver?: boolean;
  driverHourlyRate?: number;
  selectedImplements: string[];
}

export function calculateBookingPrice({
  hourlyRate,
  durationHours,
  selectedImplements,
}: PricingParams) {
  const baseRental = Math.round(hourlyRate * durationHours);
  // All-inclusive Uber-style pricing: operator & diesel included in base hourly rate with zero extra driver surcharge
  const driverCharges = 0;

  // Dynamic implement rental charges per hour based on selected equipment
  const equipmentCharges = selectedImplements.reduce((sum, imp) => {
    return sum + Math.round(getImplementHourlyRate(imp) * durationHours);
  }, 0);

  // Transparent platform service fee (fixed nominal ₹80 to keep it affordable for rural farmers)
  const serviceFee = PLATFORM_SERVICE_FEE;
  const total = baseRental + equipmentCharges + serviceFee;

  return {
    baseRental,
    driverCharges,
    equipmentCharges,
    serviceFee,
    total,
  };
}
