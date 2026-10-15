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

export interface PricingParams {
  hourlyRate: number;
  durationHours: number;
  withDriver: boolean;
  driverHourlyRate: number;
  selectedImplements: string[];
}

export function calculateBookingPrice({
  hourlyRate,
  durationHours,
  withDriver,
  driverHourlyRate,
  selectedImplements,
}: PricingParams) {
  const baseRental = Math.round(hourlyRate * durationHours);
  const driverCharges = withDriver ? Math.round(driverHourlyRate * durationHours) : 0;
  // Implement rental flat charge per implement (₹150 per implement)
  const equipmentCharges = selectedImplements.length * 150;
  // Transparent platform service fee (fixed nominal ₹80 to keep it affordable for rural farmers)
  const serviceFee = PLATFORM_SERVICE_FEE;
  const total = baseRental + driverCharges + equipmentCharges + serviceFee;

  return {
    baseRental,
    driverCharges,
    equipmentCharges,
    serviceFee,
    total,
  };
}
