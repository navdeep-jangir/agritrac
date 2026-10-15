import { Booking, BookingStatus, TractorListing, UserProfile } from '@/types/database';
import { calculateBookingPrice } from './utils';

export interface ValidationResult {
  isValid: boolean;
  error?: string;
  recalculatedTotal?: number;
}

/**
 * Validates booking parameters, dates, time slots, duration, and tamper-proof price recalculation.
 */
export function validateBookingRequest(
  tractor: TractorListing,
  params: {
    workDate: string;
    startTime: string;
    durationHours: number;
    withDriver: boolean;
    selectedImplements: string[];
    claimedTotal?: number;
  }
): ValidationResult {
  const { workDate, startTime, durationHours, withDriver, selectedImplements, claimedTotal } = params;

  // 1. Validate Date (cannot be in the past)
  if (!workDate) {
    return { isValid: false, error: 'Work date is required.' };
  }
  const todayStr = new Date().toISOString().split('T')[0];
  if (workDate < todayStr) {
    return { isValid: false, error: 'Cannot book a tractor for a past date.' };
  }

  // 2. Validate Time Slot
  if (!startTime || !/^\d{2}:\d{2}$/.test(startTime)) {
    return { isValid: false, error: 'Valid start time (HH:MM) is required.' };
  }
  const [hour] = startTime.split(':').map(Number);
  if (hour < 5 || hour > 21) {
    return { isValid: false, error: 'Farm working hours must be between 05:00 and 21:00.' };
  }

  // 3. Validate Duration
  if (!durationHours || durationHours <= 0 || durationHours > 72) {
    return { isValid: false, error: 'Rental duration must be between 1 and 72 hours.' };
  }

  // 4. Validate Driver Request against Tractor capability
  if (withDriver && !tractor.has_driver) {
    return { isValid: false, error: 'This tractor is only available as self-drive.' };
  }

  // 5. Validate Implements requested are actually offered by this tractor
  for (const imp of selectedImplements) {
    if (!tractor.implements.includes(imp)) {
      return { isValid: false, error: `Requested equipment "${imp}" is not available with this tractor.` };
    }
  }

  // 6. Server-side Tamper-Proof Price Recalculation
  const officialPricing = calculateBookingPrice({
    hourlyRate: tractor.hourly_rate,
    durationHours,
    withDriver,
    driverHourlyRate: tractor.driver_hourly_rate,
    selectedImplements,
  });

  if (claimedTotal !== undefined && Math.abs(claimedTotal - officialPricing.total) > 1) {
    return {
      isValid: false,
      error: 'Security alert: Submitted price does not match verified server rate calculation.',
      recalculatedTotal: officialPricing.total,
    };
  }

  return { isValid: true, recalculatedTotal: officialPricing.total };
}

export interface CancellationEligibility {
  isEligibleForFreeCancel: boolean;
  isWithin2Hours: boolean;
  canFarmerCancel: boolean;
  deadlineDate: Date;
  deadlineDisplay: string;
  scheduledStart: Date;
  scheduledDisplay: string;
  remainingMinutes: number;
  hoursRemaining: number;
  remainingTextHi: string;
  remainingTextEn: string;
  reason?: string;
  policyNoteHi: string;
  policyNoteEn: string;
}

/**
 * Calculates cancellation eligibility based on the 2-hour policy.
 * Free cancellation is available until 2 hours before scheduled start time.
 * Within 2 hours, cancellation is restricted.
 */
export function getCancellationEligibility(booking: Booking, now: Date = new Date()): CancellationEligibility {
  const [year, month, day] = booking.work_date.split('-').map(Number);
  const [hour, min] = (booking.start_time || '08:00').split(':').map(Number);
  const scheduledStart = new Date(year, month - 1, day, hour, min, 0, 0);

  // 2 hours before scheduled start
  const deadline = new Date(scheduledStart.getTime() - 2 * 60 * 60 * 1000);
  const diffMs = deadline.getTime() - now.getTime();
  const remainingMinutes = Math.floor(diffMs / (60 * 1000));

  const scheduledDisplay = `${scheduledStart.toLocaleDateString([], { day: 'numeric', month: 'short' })} ${scheduledStart.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  const deadlineDisplay = `${deadline.toLocaleDateString([], { day: 'numeric', month: 'short' })} ${deadline.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

  const policyNoteHi = 'नियम: काम शुरू होने से 2 घंटे पहले तक निःशुल्क रद्दीकरण उपलब्ध है। 2 घंटे के भीतर रद्दीकरण प्रतिबंधित है।';
  const policyNoteEn = 'Policy: Free cancellation is available up to 2 hours before the scheduled time. Within 2 hours, cancellation is restricted.';

  if (booking.status === 'in_progress') {
    return {
      isEligibleForFreeCancel: false,
      isWithin2Hours: false,
      canFarmerCancel: false,
      deadlineDate: deadline,
      deadlineDisplay,
      scheduledStart,
      scheduledDisplay,
      remainingMinutes: 0,
      hoursRemaining: 0,
      remainingTextHi: 'खेत पर काम चालू है',
      remainingTextEn: 'Work is currently in progress',
      reason: 'खेत पर काम चालू हो चुका है। सामान्य रद्दीकरण संभव नहीं है।',
      policyNoteHi,
      policyNoteEn,
    };
  }

  if (booking.status === 'completed') {
    return {
      isEligibleForFreeCancel: false,
      isWithin2Hours: false,
      canFarmerCancel: false,
      deadlineDate: deadline,
      deadlineDisplay,
      scheduledStart,
      scheduledDisplay,
      remainingMinutes: 0,
      hoursRemaining: 0,
      remainingTextHi: 'काम पूरा हो चुका है',
      remainingTextEn: 'Ride completed',
      reason: 'काम सफलतापूर्वक संपन्न हो चुका है।',
      policyNoteHi,
      policyNoteEn,
    };
  }

  if (booking.status === 'cancelled') {
    return {
      isEligibleForFreeCancel: false,
      isWithin2Hours: false,
      canFarmerCancel: false,
      deadlineDate: deadline,
      deadlineDisplay,
      scheduledStart,
      scheduledDisplay,
      remainingMinutes: 0,
      hoursRemaining: 0,
      remainingTextHi: 'बुकिंग पहले ही रद्द हो चुकी है',
      remainingTextEn: 'Booking already cancelled',
      reason: 'यह बुकिंग पहले ही रद्द कर दी गई है।',
      policyNoteHi,
      policyNoteEn,
    };
  }

  if (booking.status === 'rejected') {
    return {
      isEligibleForFreeCancel: false,
      isWithin2Hours: false,
      canFarmerCancel: false,
      deadlineDate: deadline,
      deadlineDisplay,
      scheduledStart,
      scheduledDisplay,
      remainingMinutes: 0,
      hoursRemaining: 0,
      remainingTextHi: 'बुकिंग अस्वीकृत',
      remainingTextEn: 'Booking declined',
      reason: 'यह अनुरोध मालिक द्वारा अस्वीकृत कर दिया गया है।',
      policyNoteHi,
      policyNoteEn,
    };
  }

  if (now >= scheduledStart) {
    return {
      isEligibleForFreeCancel: false,
      isWithin2Hours: true,
      canFarmerCancel: false,
      deadlineDate: deadline,
      deadlineDisplay,
      scheduledStart,
      scheduledDisplay,
      remainingMinutes: 0,
      hoursRemaining: 0,
      remainingTextHi: 'तय समय समाप्त हो चुका है',
      remainingTextEn: 'Scheduled start time has passed',
      reason: 'तय समय निकल चुका है। रद्दीकरण केवल तय समय से 2 घंटे पहले तक ही मान्य था।',
      policyNoteHi,
      policyNoteEn,
    };
  }

  if (now > deadline) {
    // Within 2 hours before scheduled start!
    const minsToStart = Math.max(0, Math.floor((scheduledStart.getTime() - now.getTime()) / (60 * 1000)));
    return {
      isEligibleForFreeCancel: false,
      isWithin2Hours: true,
      canFarmerCancel: false,
      deadlineDate: deadline,
      deadlineDisplay,
      scheduledStart,
      scheduledDisplay,
      remainingMinutes: 0,
      hoursRemaining: 0,
      remainingTextHi: `शुरू होने में ${minsToStart} मिनट शेष (2 घंटे की समय सीमा समाप्त)`,
      remainingTextEn: `${minsToStart}m until start (2-hour free cancellation window closed)`,
      reason: 'काम शुरू होने के 2 घंटे के भीतर सामान्य रद्दीकरण प्रतिबंधित है। आपात स्थिति के लिए कृपया सीधे ट्रैक्टर मालिक या हेल्पलाइन 1800-889-AGRI पर संपर्क करें।',
      policyNoteHi,
      policyNoteEn,
    };
  }

  // Free cancellation available!
  const remainingHours = Math.floor(remainingMinutes / 60);
  const remainingMins = remainingMinutes % 60;
  const remainingTextHi = remainingHours > 0
    ? `${remainingHours} घंटे ${remainingMins} मिनट शेष`
    : `${remainingMins} मिनट शेष`;
  const remainingTextEn = remainingHours > 0
    ? `${remainingHours}h ${remainingMins}m remaining`
    : `${remainingMins}m remaining`;

  return {
    isEligibleForFreeCancel: true,
    isWithin2Hours: false,
    canFarmerCancel: true,
    deadlineDate: deadline,
    deadlineDisplay,
    scheduledStart,
    scheduledDisplay,
    remainingMinutes,
    hoursRemaining: remainingHours,
    remainingTextHi,
    remainingTextEn,
    policyNoteHi,
    policyNoteEn,
  };
}

/**
 * Checks if a user has permission to modify tractor or booking records.
 */
export function canUserModifyBooking(
  currentUser: UserProfile | null,
  booking: Booking,
  newStatus: BookingStatus,
  fallbackOwnerId?: string
): { allowed: boolean; reason?: string } {
  if (!currentUser) {
    return { allowed: false, reason: 'Authentication required.' };
  }

  // Platform admin can do anything, with exceptional override
  if (currentUser.role === 'admin') {
    return { allowed: true };
  }

  // Farmer who booked can cancel pending or confirmed requests subject to the 2-hour window
  if (currentUser.id === booking.farmer_id) {
    if (newStatus === 'cancelled') {
      const eligibility = getCancellationEligibility(booking);
      if (!eligibility.canFarmerCancel) {
        return { allowed: false, reason: eligibility.reason };
      }
      return { allowed: true };
    }
    return { allowed: false, reason: 'Farmers can only cancel eligible booking requests.' };
  }

  // Tractor owner can accept, reject, start, complete, or exceptionally cancel ONLY their own tractor's bookings
  const tractorOwnerId = booking.tractor?.owner_id || fallbackOwnerId;
  if (currentUser.role === 'owner') {
    if (tractorOwnerId && currentUser.id === tractorOwnerId) {
      if (['confirmed', 'rejected', 'in_progress', 'completed', 'cancelled'].includes(newStatus)) {
        return { allowed: true };
      }
      return { allowed: false, reason: 'Invalid status transition requested by owner.' };
    }
    return { allowed: false, reason: 'Tractor owners cannot modify bookings belonging to other owners.' };
  }

  return { allowed: false, reason: 'You do not have permission to perform this action.' };
}
