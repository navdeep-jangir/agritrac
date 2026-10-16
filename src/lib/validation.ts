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

export const LATE_CANCELLATION_FEE = 100;
export const REACTIVATION_FEE = 299;
export const MAX_CONSECUTIVE_CANCELLATIONS = 5;

export interface CancellationEligibility {
  isEligibleForFreeCancel: boolean;
  isLateCancellation: boolean;
  canFarmerCancel: boolean;
  applicableFee: number;
  deadlineDate: Date;
  deadlineDisplay: string;
  deadlineType: 'standard_12h' | 'grace_20m';
  scheduledStart: Date;
  scheduledDisplay: string;
  confirmationTime: Date;
  confirmationDisplay: string;
  remainingMinutes: number;
  hoursRemaining: number;
  remainingTextHi: string;
  remainingTextEn: string;
  reason?: string;
  policyNoteHi: string;
  policyNoteEn: string;
}

/**
 * Calculates booking cancellation eligibility based on the AgriTrac Reliability Policy:
 * 1. Scheduled > 12h away from confirmation: Free cancellation until 12h before scheduled start.
 * 2. Confirmed within 12h of scheduled start: 20-minute grace period from booking confirmation.
 * 3. After deadline: Farmer can still cancel prior to start by confirming applicable ₹100 fee.
 * 4. Invalid transitions: No cancellation after start time, in-progress, completed, or already cancelled.
 */
export function getCancellationEligibility(booking: Booking, now: Date = new Date()): CancellationEligibility {
  const [year, month, day] = booking.work_date.split('-').map(Number);
  const [hour, min] = (booking.start_time || '08:00').split(':').map(Number);
  const scheduledStart = new Date(year, month - 1, day, hour, min, 0, 0);

  const confirmationTime = booking.confirmed_at
    ? new Date(booking.confirmed_at)
    : new Date(booking.created_at);

  const formatIST = (d: Date) =>
    `${d.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short' })} ${d.toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: true })}`;

  const scheduledDisplay = formatIST(scheduledStart);
  const confirmationDisplay = formatIST(confirmationTime);

  // Determine deadline rule
  const leadTimeMs = scheduledStart.getTime() - confirmationTime.getTime();
  const isMoreThan12HoursAway = leadTimeMs > 12 * 60 * 60 * 1000;

  let deadline: Date;
  let deadlineType: 'standard_12h' | 'grace_20m';
  let policyNoteHi: string;
  let policyNoteEn: string;

  if (isMoreThan12HoursAway) {
    deadline = new Date(scheduledStart.getTime() - 12 * 60 * 60 * 1000);
    deadlineType = 'standard_12h';
    policyNoteHi = 'नियम: तय समय से 12 घंटे पहले तक निःशुल्क रद्दीकरण मान्य है। इसके बाद ₹100 शुल्क लागू होता है।';
    policyNoteEn = 'Policy: Free cancellation is allowed up to 12 hours before scheduled start. After that, a ₹100 fee applies.';
  } else {
    deadline = new Date(confirmationTime.getTime() + 20 * 60 * 1000);
    deadlineType = 'grace_20m';
    policyNoteHi = 'नियम: 12 घंटे के भीतर की बुकिंग के लिए पुष्टि के 20 मिनट के भीतर निःशुल्क रद्दीकरण उपलब्ध है। इसके बाद ₹100 शुल्क लागू होता है।';
    policyNoteEn = 'Policy: For bookings confirmed within 12 hours of start, a 20-minute grace period applies. After that, a ₹100 fee applies.';
  }

  const deadlineDisplay = formatIST(deadline);

  // Check invalid state transitions
  if (booking.status === 'in_progress') {
    return {
      isEligibleForFreeCancel: false,
      isLateCancellation: false,
      canFarmerCancel: false,
      applicableFee: 0,
      deadlineDate: deadline,
      deadlineDisplay,
      deadlineType,
      scheduledStart,
      scheduledDisplay,
      confirmationTime,
      confirmationDisplay,
      remainingMinutes: 0,
      hoursRemaining: 0,
      remainingTextHi: 'खेत पर काम चालू है',
      remainingTextEn: 'Work is currently in progress',
      reason: 'खेत पर काम चालू हो चुका है। रद्दीकरण संभव नहीं है।',
      policyNoteHi,
      policyNoteEn,
    };
  }

  if (booking.status === 'completed') {
    return {
      isEligibleForFreeCancel: false,
      isLateCancellation: false,
      canFarmerCancel: false,
      applicableFee: 0,
      deadlineDate: deadline,
      deadlineDisplay,
      deadlineType,
      scheduledStart,
      scheduledDisplay,
      confirmationTime,
      confirmationDisplay,
      remainingMinutes: 0,
      hoursRemaining: 0,
      remainingTextHi: 'काम पूरा हो चुका है',
      remainingTextEn: 'Ride completed',
      reason: 'काम सफलतापूर्वक पूरा हो चुका है। रद्दीकरण संभव नहीं है।',
      policyNoteHi,
      policyNoteEn,
    };
  }

  if (booking.status === 'cancelled') {
    return {
      isEligibleForFreeCancel: false,
      isLateCancellation: false,
      canFarmerCancel: false,
      applicableFee: 0,
      deadlineDate: deadline,
      deadlineDisplay,
      deadlineType,
      scheduledStart,
      scheduledDisplay,
      confirmationTime,
      confirmationDisplay,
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
      isLateCancellation: false,
      canFarmerCancel: false,
      applicableFee: 0,
      deadlineDate: deadline,
      deadlineDisplay,
      deadlineType,
      scheduledStart,
      scheduledDisplay,
      confirmationTime,
      confirmationDisplay,
      remainingMinutes: 0,
      hoursRemaining: 0,
      remainingTextHi: 'बुकिंग अस्वीकृत',
      remainingTextEn: 'Booking declined',
      reason: 'यह अनुरोध मालिक द्वारा अस्वीकृत कर दिया गया है।',
      policyNoteHi,
      policyNoteEn,
    };
  }

  // Check if scheduled start has passed
  if (now >= scheduledStart) {
    return {
      isEligibleForFreeCancel: false,
      isLateCancellation: true,
      canFarmerCancel: false,
      applicableFee: LATE_CANCELLATION_FEE,
      deadlineDate: deadline,
      deadlineDisplay,
      deadlineType,
      scheduledStart,
      scheduledDisplay,
      confirmationTime,
      confirmationDisplay,
      remainingMinutes: 0,
      hoursRemaining: 0,
      remainingTextHi: 'तय समय समाप्त हो चुका है',
      remainingTextEn: 'Scheduled start time has passed',
      reason: 'तय समय निकल चुका है। शुरू होने के बाद रद्दीकरण प्रतिबंधित है।',
      policyNoteHi,
      policyNoteEn,
    };
  }

  // Free cancellation window is active
  if (now <= deadline) {
    const diffMs = deadline.getTime() - now.getTime();
    const remainingMinutes = Math.max(0, Math.floor(diffMs / (60 * 1000)));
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
      isLateCancellation: false,
      canFarmerCancel: true,
      applicableFee: 0,
      deadlineDate: deadline,
      deadlineDisplay,
      deadlineType,
      scheduledStart,
      scheduledDisplay,
      confirmationTime,
      confirmationDisplay,
      remainingMinutes,
      hoursRemaining: remainingHours,
      remainingTextHi,
      remainingTextEn,
      policyNoteHi,
      policyNoteEn,
    };
  }

  // Free cancellation deadline passed, but before scheduled start -> late cancellation allowed with fee
  const minsToStart = Math.max(0, Math.floor((scheduledStart.getTime() - now.getTime()) / (60 * 1000)));
  const hrsToStart = Math.floor(minsToStart / 60);
  const remainingMins = minsToStart % 60;
  const timeToStartTextHi = hrsToStart > 0 ? `${hrsToStart} घंटे ${remainingMins} मिनट` : `${remainingMins} मिनट`;
  const timeToStartTextEn = hrsToStart > 0 ? `${hrsToStart}h ${remainingMins}m` : `${remainingMins}m`;

  return {
    isEligibleForFreeCancel: false,
    isLateCancellation: true,
    canFarmerCancel: true,
    applicableFee: LATE_CANCELLATION_FEE,
    deadlineDate: deadline,
    deadlineDisplay,
    deadlineType,
    scheduledStart,
    scheduledDisplay,
    confirmationTime,
    confirmationDisplay,
    remainingMinutes: 0,
    hoursRemaining: 0,
    remainingTextHi: `शुरू होने में ${timeToStartTextHi} शेष (निःशुल्क समय सीमा समाप्त)`,
    remainingTextEn: `${timeToStartTextEn} until start (Free cancellation window closed)`,
    reason: `निःशुल्क रद्दीकरण समय सीमा (${deadlineDisplay}) समाप्त हो चुकी है। अब रद्द करने पर ₹${LATE_CANCELLATION_FEE} रद्दीकरण शुल्क लगेगा।`,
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
  fallbackOwnerId?: string,
  actor?: string
): { allowed: boolean; reason?: string } {
  if (!currentUser) {
    return { allowed: false, reason: 'Authentication required.' };
  }

  // Platform admin can do anything, with exceptional override
  if (currentUser.role === 'admin') {
    return { allowed: true };
  }

  // Demo simulation override: If actor is owner, allow owner lifecycle transitions (confirmed, in_progress, completed, cancelled)
  if (actor === 'owner' || (actor && actor.toLowerCase().includes('owner'))) {
    if (['confirmed', 'rejected', 'in_progress', 'completed', 'cancelled'].includes(newStatus)) {
      return { allowed: true };
    }
  }

  // Farmer who booked can cancel pending or confirmed requests subject to the policy window
  if (
    currentUser.id === booking.farmer_id ||
    actor === 'farmer' ||
    (actor && actor.toLowerCase().includes('farmer'))
  ) {
    if (newStatus === 'cancelled') {
      const eligibility = getCancellationEligibility(booking);
      if (!eligibility.canFarmerCancel) {
        return { allowed: false, reason: eligibility.reason };
      }
      return { allowed: true };
    }
    if (currentUser.id === booking.farmer_id && !actor?.toLowerCase().includes('owner')) {
      return { allowed: false, reason: 'Farmers can only cancel eligible booking requests.' };
    }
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
