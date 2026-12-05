import { TractorListing, UserProfile, Booking, Review, NotificationItem, BookingStatus, LanguageCode, Complaint, RefundItem, AdminActivityLog, OwnerVerificationDoc, TractorStatus, GeoCoords } from '@/types/database';
import { INITIAL_PROFILES, INITIAL_TRACTORS, INITIAL_BOOKINGS, INITIAL_REVIEWS, INITIAL_COMPLAINTS, INITIAL_REFUNDS, INITIAL_ACTIVITY_LOGS, INITIAL_OWNER_DOCS } from './mockData';
import { validateBookingRequest, canUserModifyBooking, getCancellationEligibility, MAX_CONSECUTIVE_CANCELLATIONS } from './validation';
import { generate4DigitOTP } from './utils';
import { calculateHaversineKm, getLocalTractorCoords, resolveCoordsFromLocationName } from './locationService';

const STORAGE_KEYS = {
  CURRENT_USER: 'agritrac_current_user_v1',
  PROFILES: 'agritrac_profiles_v1',
  TRACTORS: 'agritrac_tractors_v3',
  BOOKINGS: 'agritrac_bookings_v4',
  REVIEWS: 'agritrac_reviews_v1',
  NOTIFICATIONS: 'agritrac_notifications_v1',
  LANGUAGE: 'agritrac_lang_v1',
  FAVOURITES: 'agritrac_favourites_v1',
  COMPLAINTS: 'agritrac_complaints_v1',
  REFUNDS: 'agritrac_refunds_v1',
  ACTIVITY_LOGS: 'agritrac_activity_logs_v1',
  OWNER_DOCS: 'agritrac_owner_docs_v1',
};

// Safe JSON parser
function getFromStorage<T>(key: string, fallback: T): T {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  } catch (e) {
    console.error(`Error reading ${key} from storage:`, e);
    return fallback;
  }
}

function setToStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error(`Error writing ${key} to storage:`, e);
  }
}

export const AgritracStore = {
  // --- Profiles & Auth ---
  getCurrentUser(): UserProfile {
    const stored = getFromStorage<UserProfile>(STORAGE_KEYS.CURRENT_USER, INITIAL_PROFILES[0]);
    const profiles = this.getAllProfiles();
    const fresh = profiles.find(p => p.id === stored.id);
    if (fresh) {
      if (
        fresh.consecutive_cancellations !== stored.consecutive_cancellations ||
        fresh.is_suspended !== stored.is_suspended ||
        fresh.cancellation_history?.length !== stored.cancellation_history?.length
      ) {
        setToStorage(STORAGE_KEYS.CURRENT_USER, fresh);
        return fresh;
      }
      return fresh;
    }
    return stored;
  },

  setCurrentUser(user: UserProfile): void {
    setToStorage(STORAGE_KEYS.CURRENT_USER, user);
    // Also update in profiles list
    const profiles = this.getAllProfiles();
    const idx = profiles.findIndex(p => p.id === user.id);
    if (idx >= 0) {
      profiles[idx] = user;
    } else {
      profiles.push(user);
    }
    setToStorage(STORAGE_KEYS.PROFILES, profiles);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('agritrac:user-updated', { detail: user }));
    }
  },

  getAllProfiles(): UserProfile[] {
    const profiles = getFromStorage<UserProfile[]>(STORAGE_KEYS.PROFILES, INITIAL_PROFILES);
    let needsUpdate = false;
    const migrated = profiles.map(p => {
      let updated = false;
      const copy = { ...p };
      if (copy.role === 'farmer') {
        if (typeof copy.consecutive_cancellations !== 'number') {
          copy.consecutive_cancellations = 0;
          updated = true;
        }
        if (typeof copy.is_suspended !== 'boolean') {
          copy.is_suspended = false;
          updated = true;
        }
        if (!Array.isArray(copy.cancellation_history)) {
          copy.cancellation_history = [];
          updated = true;
        }
      }
      if (updated) needsUpdate = true;
      return copy;
    });
    if (needsUpdate) {
      setToStorage(STORAGE_KEYS.PROFILES, migrated);
    }
    return migrated;
  },

  updateUserProfile(updatedFields: Partial<UserProfile>): UserProfile {
    const current = this.getCurrentUser();
    const updated = { ...current, ...updatedFields };
    this.setCurrentUser(updated);
    return updated;
  },

  setUserLanguage(lang: LanguageCode): void {
    const current = this.getCurrentUser();
    current.preferred_language = lang;
    current.has_completed_language_onboarding = true;
    this.setCurrentUser(current);
    localStorage.setItem(STORAGE_KEYS.LANGUAGE, lang);
  },

  switchRole(role: 'farmer' | 'owner' | 'admin'): UserProfile {
    const profiles = this.getAllProfiles();
    const target = profiles.find(p => p.role === role) || (
      role === 'farmer' ? INITIAL_PROFILES[0] :
      role === 'owner' ? INITIAL_PROFILES[1] : INITIAL_PROFILES[3]
    );
    this.setCurrentUser(target);
    return target;
  },

  // --- Tractors ---
  getTractors(): TractorListing[] {
    const tractors = getFromStorage<TractorListing[]>(STORAGE_KEYS.TRACTORS, INITIAL_TRACTORS);
    let needsResave = false;
    const synced = tractors.map((t) => {
      const match = INITIAL_TRACTORS.find((init) => init.id === t.id);
      let updated = t;
      if (match && (!t.images || t.images.length === 0 || t.images[0].includes('unsplash.com'))) {
        needsResave = true;
        updated = {
          ...updated,
          brand: match.brand,
          model: match.model,
          horsepower: match.horsepower,
          images: [...match.images],
        };
      }
      if (updated.distance_km === undefined || updated.distance_km > 9.5) {
        needsResave = true;
        updated = {
          ...updated,
          distance_km: match?.distance_km ?? Number(Math.min(9.4, Math.max(1.5, updated.distance_km || 4.2)).toFixed(1)),
        };
      }
      return updated;
    });

    // If new tractor models were added to INITIAL_TRACTORS (e.g. tractor-107, tractor-108)
    for (const initT of INITIAL_TRACTORS) {
      if (!synced.some((s) => s.id === initT.id)) {
        synced.push(initT);
        needsResave = true;
      }
    }

    if (needsResave) {
      setToStorage(STORAGE_KEYS.TRACTORS, synced);
    }
    return synced;
  },

  getTractorById(id: string): TractorListing | undefined {
    return this.getTractors().find(t => t.id === id);
  },

  getOwnerTractors(ownerId: string): TractorListing[] {
    return this.getTractors().filter(t => t.owner_id === ownerId);
  },

  saveTractor(tractor: TractorListing, modifierUser?: UserProfile | null): { success: boolean; tractor?: TractorListing; error?: string } {
    const tractors = this.getTractors();
    const index = tractors.findIndex(t => t.id === tractor.id);
    if (index >= 0) {
      const existing = tractors[index];
      if (modifierUser && modifierUser.role !== 'admin' && existing.owner_id !== modifierUser.id) {
        return { success: false, error: 'Unauthorized: You cannot modify a tractor you do not own.' };
      }
      tractors[index] = { ...tractor, updated_at: new Date().toISOString() };
    } else {
      tractors.unshift({
        ...tractor,
        id: tractor.id || `tractor-${Date.now()}`,
        created_at: new Date().toISOString()
      });
    }
    setToStorage(STORAGE_KEYS.TRACTORS, tractors);
    return { success: true, tractor };
  },

  deleteTractor(id: string): void {
    const tractors = this.getTractors().filter(t => t.id !== id);
    setToStorage(STORAGE_KEYS.TRACTORS, tractors);
  },

  // --- Bookings ---
  getBookings(): Booking[] {
    const bookings = getFromStorage<Booking[]>(STORAGE_KEYS.BOOKINGS, INITIAL_BOOKINGS);
    let needsResave = false;
    const synced = bookings.map((b) => {
      const liveTractor = this.getTractorById(b.tractor_id);
      if (liveTractor && (!b.tractor?.images || b.tractor.images[0] !== liveTractor.images[0])) {
        needsResave = true;
        return { ...b, tractor: liveTractor };
      }
      if (!b.start_otp || !b.end_otp) {
        return { ...b, start_otp: b.start_otp || '4821', end_otp: b.end_otp || '7935' };
      }
      return b;
    });

    // Ensure all INITIAL_BOOKINGS (including confirmed test bookings) are present
    for (const initB of INITIAL_BOOKINGS) {
      if (!synced.some((s) => s.id === initB.id)) {
        synced.push(initB);
        needsResave = true;
      }
    }

    if (needsResave) {
      setToStorage(STORAGE_KEYS.BOOKINGS, synced);
    }
    return synced;
  },

  getBookingById(id: string): Booking | undefined {
    return this.getBookings().find(b => b.id === id);
  },

  getFarmerBookings(farmerId: string): Booking[] {
    return this.getBookings().filter(b => b.farmer_id === farmerId);
  },

  getOwnerBookings(ownerId: string): Booking[] {
    const ownerTractorIds = new Set(this.getOwnerTractors(ownerId).map(t => t.id));
    return this.getBookings().filter(b => ownerTractorIds.has(b.tractor_id));
  },

  // Conflict validation: check if requested tractor is already confirmed for that date/time
  checkBookingCollision(tractorId: string, workDate: string, startTime: string, durationHours: number, excludeBookingId?: string): boolean {
    const bookings = this.getBookings();
    
    // Convert to start hour & end hour
    const [startH, startM] = startTime.split(':').map(Number);
    const requestStartMinutes = (startH || 0) * 60 + (startM || 0);
    const requestEndMinutes = requestStartMinutes + (durationHours * 60);

    return bookings.some(b => {
      if (b.tractor_id !== tractorId) return false;
      if (excludeBookingId && b.id === excludeBookingId) return false;
      if (b.work_date !== workDate) return false;
      if (b.status !== 'confirmed' && b.status !== 'in_progress') return false;

      const [bStartH, bStartM] = b.start_time.split(':').map(Number);
      const bStartMinutes = (bStartH || 0) * 60 + (bStartM || 0);
      const bEndMinutes = bStartMinutes + (b.duration_hours * 60);

      // Overlap formula: (StartA < EndB) and (EndA > StartB)
      return requestStartMinutes < bEndMinutes && requestEndMinutes > bStartMinutes;
    });
  },

  createBooking(bookingData: Omit<Booking, 'id' | 'created_at' | 'updated_at'>): { success: boolean; booking?: Booking; error?: string } {
    // 0. Check if farmer account is suspended
    const profiles = this.getAllProfiles();
    const farmer = profiles.find((p) => p.id === bookingData.farmer_id);
    if (farmer?.is_suspended) {
      return {
        success: false,
        error: 'Your account has been suspended due to 5 consecutive ride cancellations. Please reactivate your account with the simulated ₹299 fee to book tractors.'
      };
    }

    const tractor = this.getTractorById(bookingData.tractor_id);
    if (!tractor) {
      return { success: false, error: 'Requested tractor does not exist.' };
    }

    // 1. Strict Server-Style Parameter & Rate Validation
    const validation = validateBookingRequest(tractor, {
      workDate: bookingData.work_date,
      startTime: bookingData.start_time,
      durationHours: bookingData.duration_hours,
      withDriver: bookingData.with_driver,
      selectedImplements: bookingData.implements_requested,
      claimedTotal: bookingData.total_amount,
    });

    if (!validation.isValid) {
      return { success: false, error: validation.error };
    }

    // 2. Conflict / Collision validation
    const hasCollision = this.checkBookingCollision(
      bookingData.tractor_id,
      bookingData.work_date,
      bookingData.start_time,
      bookingData.duration_hours
    );

    if (hasCollision) {
      return {
        success: false,
        error: 'Tractor is already booked for this requested date and time slot. Please choose another time.'
      };
    }

    const resolvedFarmerCoords =
      bookingData.farmer_coords ||
      resolveCoordsFromLocationName(bookingData.work_location || bookingData.farmer_village);
    const resolvedTractorCoords =
      bookingData.tractor_coords &&
      calculateHaversineKm(resolvedFarmerCoords, bookingData.tractor_coords) <= 15
        ? bookingData.tractor_coords
        : getLocalTractorCoords(resolvedFarmerCoords, tractor.distance_km || 4.2, tractor.id);

    const bookings = this.getBookings();
    const newBooking: Booking = {
      ...bookingData,
      farmer_coords: resolvedFarmerCoords,
      tractor_coords: resolvedTractorCoords,
      driver_charges: 0,
      total_amount: validation.recalculatedTotal ?? bookingData.total_amount,
      start_otp: bookingData.start_otp || generate4DigitOTP(),
      end_otp: bookingData.end_otp || generate4DigitOTP(),
      id: `bk-${Date.now()}`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    bookings.unshift(newBooking);
    setToStorage(STORAGE_KEYS.BOOKINGS, bookings);

    // Notify owner
    this.addNotification({
      id: `notif-${Date.now()}`,
      user_id: tractor.owner_id,
      title: 'नया ट्रैक्टर बुकिंग अनुरोध! (New Booking Request)',
      message: `${bookingData.farmer_name || 'एक किसान'} ने ${tractor.brand} ${tractor.model} के लिए ${bookingData.work_date} को बुकिंग अनुरोध भेजा है।`,
      type: 'booking',
      is_read: false,
      link: '/owner/bookings',
      created_at: new Date().toISOString()
    });

    return { success: true, booking: newBooking };
  },

  updateBookingStatus(
    bookingId: string,
    newStatus: BookingStatus,
    reason?: string,
    cancelledBy?: string
  ): { success: boolean; booking?: Booking; error?: string } {
    const bookings = this.getBookings();
    const index = bookings.findIndex(b => b.id === bookingId);
    if (index === -1) return { success: false, error: 'Booking not found.' };

    const booking = bookings[index];
    const currentUser = this.getCurrentUser();

    // Authorization check
    const tractor = this.getTractorById(booking.tractor_id);
    const authCheck = canUserModifyBooking(currentUser, booking, newStatus, tractor?.owner_id, cancelledBy);
    if (!authCheck.allowed) {
      return { success: false, error: authCheck.reason };
    }

    const previousStatus = booking.status;
    bookings[index].status = newStatus;
    bookings[index].updated_at = new Date().toISOString();

    if (newStatus === 'confirmed' && !bookings[index].confirmed_at) {
      bookings[index].confirmed_at = new Date().toISOString();
      if (!bookings[index].start_otp) bookings[index].start_otp = generate4DigitOTP();
      if (!bookings[index].end_otp) bookings[index].end_otp = generate4DigitOTP();
    }

    if (reason) {
      bookings[index].rejection_reason = reason;
    }

    if (newStatus === 'cancelled') {
      const eligibility = getCancellationEligibility(booking);
      bookings[index].cancelled_at = new Date().toISOString();
      bookings[index].cancellation_reason = reason || 'Cancelled by user';
      const actor = cancelledBy || currentUser.full_name || currentUser.role;
      bookings[index].cancelled_by = actor;

      // Determine if cancellation was initiated by the farmer
      const isOwnerOrAdmin =
        currentUser.role === 'owner' ||
        currentUser.role === 'admin' ||
        (cancelledBy && (cancelledBy.toLowerCase().includes('owner') || cancelledBy.toLowerCase().includes('admin')));

      const isFarmerCancellation =
        !isOwnerOrAdmin &&
        (currentUser.role === 'farmer' ||
          currentUser.id === booking.farmer_id ||
          !cancelledBy ||
          cancelledBy.toLowerCase().includes('farmer'));

      if (isFarmerCancellation) {
        bookings[index].cancellation_fee = eligibility.applicableFee;

        // Qualifying cancellation only counts if the booking was confirmed!
        if (previousStatus === 'confirmed') {
          const profiles = this.getAllProfiles();
          const fIndex = profiles.findIndex((p) => p.id === booking.farmer_id);
          if (fIndex >= 0) {
            const currentCancellations = profiles[fIndex].consecutive_cancellations || 0;
            const newCount = currentCancellations + 1;
            profiles[fIndex].consecutive_cancellations = newCount;

            profiles[fIndex].cancellation_history = profiles[fIndex].cancellation_history || [];
            profiles[fIndex].cancellation_history.unshift({
              booking_id: booking.id,
              cancelled_at: bookings[index].cancelled_at,
              reason: reason || 'Cancelled by farmer',
              fee_applied: eligibility.applicableFee,
              scheduled_start: eligibility.scheduledStart.toISOString(),
              cancelled_by: 'farmer',
            });

            if (newCount >= MAX_CONSECUTIVE_CANCELLATIONS) {
              profiles[fIndex].is_suspended = true;
              profiles[fIndex].suspension_reason =
                'Your account has been suspended due to 5 consecutive ride cancellations.';
              profiles[fIndex].suspended_at = new Date().toISOString();
            }

            setToStorage(STORAGE_KEYS.PROFILES, profiles);

            if (currentUser.id === booking.farmer_id) {
              this.setCurrentUser({
                ...profiles[fIndex],
              });
            }
          }
        }
      } else {
        // Owner or admin cancellation: never charge or penalize farmer
        bookings[index].cancellation_fee = 0;
      }
    }

    // Only mark paid upon verified completion
    if (newStatus === 'completed') {
      if (bookings[index].payment_method === 'cash') {
        bookings[index].payment_status = 'paid';
      }

      // Successful ride completion resets the farmer's consecutive cancellations counter to zero immediately
      const profiles = this.getAllProfiles();
      const fIndex = profiles.findIndex((p) => p.id === booking.farmer_id);
      if (fIndex >= 0) {
        profiles[fIndex].consecutive_cancellations = 0;
        setToStorage(STORAGE_KEYS.PROFILES, profiles);
        if (currentUser.id === booking.farmer_id) {
          this.setCurrentUser({
            ...profiles[fIndex],
          });
        }
      }
    }

    setToStorage(STORAGE_KEYS.BOOKINGS, bookings);

    // Notify farmer of status change
    const statusTextHi: Record<BookingStatus, string> = {
      pending: 'लंबित है',
      accepted: 'स्वीकृत हो गया है',
      driver_assigned: 'ड्राइवर आवंटित हो गया है',
      on_the_way: 'ट्रैक्टर रास्ते में है',
      confirmed: 'स्वीकृत हो गया है!',
      in_progress: 'शुरू हो गया है',
      completed: 'सफलतापूर्वक पूरा हो गया है',
      rejected: `अस्वीकृत कर दिया गया है (${reason || 'मालिक अनुपलब्ध है'})`,
      cancelled: 'रद्द कर दिया गया है'
    };

    this.addNotification({
      id: `notif-${Date.now()}`,
      user_id: booking.farmer_id,
      title: `बुकिंग स्थिति: ${statusTextHi[newStatus]}`,
      message: `आपकी बुकिंग (${tractor?.brand} ${tractor?.model}) की स्थिति अब ${statusTextHi[newStatus]}।`,
      type: 'booking',
      is_read: false,
      link: `/booking/${booking.id}/track`,
      created_at: new Date().toISOString()
    });

    return { success: true, booking: bookings[index] };
  },

  reactivateFarmerAccount(farmerId: string): { success: boolean; user?: UserProfile; error?: string } {
    const profiles = this.getAllProfiles();
    const idx = profiles.findIndex((p) => p.id === farmerId);
    if (idx === -1) {
      return { success: false, error: 'Farmer account not found.' };
    }

    profiles[idx].is_suspended = false;
    profiles[idx].consecutive_cancellations = 0;
    profiles[idx].suspension_reason = undefined;
    profiles[idx].suspended_at = undefined;
    profiles[idx].reactivated_at = new Date().toISOString();

    setToStorage(STORAGE_KEYS.PROFILES, profiles);

    const currentUser = this.getCurrentUser();
    if (currentUser.id === farmerId) {
      this.setCurrentUser({
        ...profiles[idx],
      });
    }

    return { success: true, user: profiles[idx] };
  },

  // --- Reviews ---
  getReviews(tractorId?: string): Review[] {
    const reviews = getFromStorage<Review[]>(STORAGE_KEYS.REVIEWS, INITIAL_REVIEWS);
    if (tractorId) {
      return reviews.filter(r => r.tractor_id === tractorId);
    }
    return reviews;
  },

  addReview(review: Omit<Review, 'id' | 'created_at'>): Review {
    const reviews = this.getReviews();
    const newReview: Review = {
      ...review,
      id: `rev-${Date.now()}`,
      created_at: new Date().toISOString()
    };
    reviews.unshift(newReview);
    setToStorage(STORAGE_KEYS.REVIEWS, reviews);

    // Recalculate tractor rating
    const tractorReviews = reviews.filter(r => r.tractor_id === review.tractor_id);
    const avgRating = tractorReviews.reduce((sum, r) => sum + r.rating, 0) / tractorReviews.length;
    const tractors = this.getTractors();
    const tIndex = tractors.findIndex(t => t.id === review.tractor_id);
    if (tIndex >= 0) {
      tractors[tIndex].rating = Number(avgRating.toFixed(1));
      tractors[tIndex].total_reviews = tractorReviews.length;
      setToStorage(STORAGE_KEYS.TRACTORS, tractors);
    }

    return newReview;
  },

  // --- Notifications ---
  getNotifications(userId: string): NotificationItem[] {
    const all = getFromStorage<NotificationItem[]>(STORAGE_KEYS.NOTIFICATIONS, []);
    return all.filter(n => n.user_id === userId);
  },

  addNotification(notif: NotificationItem): void {
    const all = getFromStorage<NotificationItem[]>(STORAGE_KEYS.NOTIFICATIONS, []);
    all.unshift(notif);
    setToStorage(STORAGE_KEYS.NOTIFICATIONS, all.slice(0, 50)); // keep last 50
  },

  markNotificationAsRead(id: string): void {
    const all = getFromStorage<NotificationItem[]>(STORAGE_KEYS.NOTIFICATIONS, []);
    const notif = all.find(n => n.id === id);
    if (notif) {
      notif.is_read = true;
      setToStorage(STORAGE_KEYS.NOTIFICATIONS, all);
    }
  },

  // --- Favourites ---
  getFavourites(userId: string): string[] {
    const map = getFromStorage<Record<string, string[]>>(STORAGE_KEYS.FAVOURITES, {});
    return map[userId] || [];
  },

  toggleFavourite(userId: string, tractorId: string): boolean {
    const map = getFromStorage<Record<string, string[]>>(STORAGE_KEYS.FAVOURITES, {});
    const current = map[userId] || [];
    const index = current.indexOf(tractorId);
    let isFav = false;
    if (index >= 0) {
      current.splice(index, 1);
      isFav = false;
    } else {
      current.push(tractorId);
      isFav = true;
    }
    map[userId] = current;
    setToStorage(STORAGE_KEYS.FAVOURITES, map);
    return isFav;
  },

  isFavourite(userId: string, tractorId: string): boolean {
    const favs = this.getFavourites(userId);
    return favs.includes(tractorId);
  },

  // --- Owner KYC Verification ---
  getOwnerDocs(): OwnerVerificationDoc[] {
    return getFromStorage<OwnerVerificationDoc[]>(STORAGE_KEYS.OWNER_DOCS, INITIAL_OWNER_DOCS);
  },

  verifyOwner(ownerId: string, status: 'approved' | 'rejected', notes?: string): void {
    const docs = this.getOwnerDocs();
    const docIdx = docs.findIndex(d => d.owner_id === ownerId);
    const now = new Date().toISOString();
    if (docIdx >= 0) {
      docs[docIdx].status = status;
      docs[docIdx].verified_at = now;
      if (notes) docs[docIdx].notes = notes;
      setToStorage(STORAGE_KEYS.OWNER_DOCS, docs);
    }

    // Also update the UserProfile
    const profiles = this.getAllProfiles();
    const pIdx = profiles.findIndex(p => p.id === ownerId);
    if (pIdx >= 0) {
      profiles[pIdx].is_verified = (status === 'approved');
      setToStorage(STORAGE_KEYS.PROFILES, profiles);
    }

    this.logAdminActivity(
      status === 'approved' ? 'KYC_APPROVE' : 'KYC_REJECT',
      'owner_kyc',
      'Owner ' + ownerId + ' KYC marked as ' + status + '.' + (notes ? ' Notes: ' + notes : ''),
      'Admin'
    );
  },

  // --- Tractor Moderation ---
  updateTractorApproval(tractorId: string, status: TractorStatus): void {
    const tractors = this.getTractors();
    const idx = tractors.findIndex(t => t.id === tractorId);
    if (idx >= 0) {
      tractors[idx].status = status;
      if (status === 'active') {
        tractors[idx].is_rc_verified = true;
      }
      tractors[idx].updated_at = new Date().toISOString();
      setToStorage(STORAGE_KEYS.TRACTORS, tractors);

      this.logAdminActivity(
        'TRACTOR_STATUS_UPDATE',
        'tractor_moderation',
        'Tractor ' + tractors[idx].brand + ' ' + tractors[idx].model + ' (' + tractorId + ') status updated to ' + status,
        'Admin'
      );
    }
  },

  // --- User Suspension (Admin) ---
  adminSetUserSuspension(userId: string, isSuspended: boolean, reason?: string): UserProfile | null {
    const profiles = this.getAllProfiles();
    const idx = profiles.findIndex(p => p.id === userId);
    if (idx === -1) return null;

    const now = new Date().toISOString();
    const target = profiles[idx];
    target.is_suspended = isSuspended;

    if (isSuspended) {
      target.suspension_reason = reason || 'Administrative suspension';
      target.suspended_at = now;
    } else {
      target.suspension_reason = undefined;
      target.suspended_at = undefined;
      target.reactivated_at = now;
      // Reset consecutive cancellations upon administrative reactivation
      target.consecutive_cancellations = 0;
    }

    setToStorage(STORAGE_KEYS.PROFILES, profiles);

    // If current user is modified, sync current user
    const cur = this.getCurrentUser();
    if (cur.id === userId) {
      this.setCurrentUser(target);
    }

    this.logAdminActivity(
      isSuspended ? 'USER_SUSPEND' : 'USER_REACTIVATE',
      'user_management',
      'User ' + target.full_name + ' (' + userId + ') ' + (isSuspended ? 'suspended' : 'reactivated') + '.' + (reason ? ' Reason: ' + reason : ''),
      'Admin'
    );

    return target;
  },

  // --- Complaints & Disputes ---
  getComplaints(): Complaint[] {
    return getFromStorage<Complaint[]>(STORAGE_KEYS.COMPLAINTS, INITIAL_COMPLAINTS);
  },

  createComplaint(data: Omit<Complaint, 'id' | 'created_at' | 'status'>): Complaint {
    const complaints = this.getComplaints();
    const newComplaint: Complaint = {
      ...data,
      id: 'comp-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
      status: 'pending',
      created_at: new Date().toISOString()
    };
    complaints.unshift(newComplaint);
    setToStorage(STORAGE_KEYS.COMPLAINTS, complaints);

    this.logAdminActivity(
      'COMPLAINT_FILED',
      'dispute',
      'New complaint filed by ' + data.complainant_name + ' for Booking ' + data.booking_id + ': ' + data.subject,
      'System'
    );

    return newComplaint;
  },

  updateComplaintStatus(id: string, status: Complaint['status'], resolution_notes?: string): void {
    const complaints = this.getComplaints();
    const idx = complaints.findIndex(c => c.id === id);
    if (idx >= 0) {
      complaints[idx].status = status;
      if (resolution_notes) {
        complaints[idx].resolution_notes = resolution_notes;
      }
      if (status === 'resolved') {
        complaints[idx].resolved_at = new Date().toISOString();
      }
      setToStorage(STORAGE_KEYS.COMPLAINTS, complaints);

      this.logAdminActivity(
        'COMPLAINT_UPDATED',
        'dispute',
        'Complaint ' + id + ' status updated to ' + status + '.' + (resolution_notes ? ' Notes: ' + resolution_notes : ''),
        'Admin'
      );
    }
  },

  // --- Refunds ---
  getRefunds(): RefundItem[] {
    return getFromStorage<RefundItem[]>(STORAGE_KEYS.REFUNDS, INITIAL_REFUNDS);
  },

  createRefund(data: Omit<RefundItem, 'id' | 'created_at'>): RefundItem {
    const refunds = this.getRefunds();
    const newRefund: RefundItem = {
      ...data,
      id: 'ref-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
      created_at: new Date().toISOString()
    };
    refunds.unshift(newRefund);
    setToStorage(STORAGE_KEYS.REFUNDS, refunds);
    return newRefund;
  },

  processRefund(refundId: string, status: 'processed' | 'rejected'): void {
    const refunds = this.getRefunds();
    const idx = refunds.findIndex(r => r.id === refundId);
    if (idx >= 0) {
      refunds[idx].status = status;
      refunds[idx].processed_at = new Date().toISOString();
      setToStorage(STORAGE_KEYS.REFUNDS, refunds);

      // If processed, update related booking payment_status to 'refunded'
      if (status === 'processed') {
        const bookings = this.getBookings();
        const bIdx = bookings.findIndex(b => b.id === refunds[idx].booking_id);
        if (bIdx >= 0) {
          bookings[bIdx].payment_status = 'refunded';
          setToStorage(STORAGE_KEYS.BOOKINGS, bookings);
        }
      }

      this.logAdminActivity(
        status === 'processed' ? 'REFUND_PROCESSED' : 'REFUND_REJECTED',
        'refund',
        'Refund ' + refundId + ' of ₹' + refunds[idx].amount + ' marked as ' + status,
        'Admin'
      );
    }
  },

  // --- Live GPS Tracking Helpers (Backward-Compatible) ---
  getBookingLocation(bookingId: string): {
    farmer_coords: GeoCoords;
    tractor_coords: GeoCoords;
    is_live_sharing: boolean;
    last_location_updated_at?: string;
  } {
    const booking = this.getBookingById(bookingId);
    const resolvedFarmer: GeoCoords =
      booking?.farmer_coords ||
      resolveCoordsFromLocationName(booking?.work_location || booking?.farmer_village);

    const rawTractor: GeoCoords | undefined = booking?.tractor_coords;
    const isStaleOrFar =
      !rawTractor || calculateHaversineKm(resolvedFarmer, rawTractor) > 15;

    const resolvedTractor: GeoCoords = isStaleOrFar
      ? getLocalTractorCoords(
          resolvedFarmer,
          booking?.tractor?.distance_km || 4.2,
          booking?.tractor_id || bookingId
        )
      : rawTractor;

    return {
      farmer_coords: resolvedFarmer,
      tractor_coords: resolvedTractor,
      is_live_sharing: Boolean(booking?.is_live_sharing),
      last_location_updated_at: booking?.last_location_updated_at,
    };
  },

  updateTractorLocation(bookingId: string, coords: GeoCoords): Booking | null {
    const bookings = getFromStorage<Booking[]>(STORAGE_KEYS.BOOKINGS, INITIAL_BOOKINGS);
    const idx = bookings.findIndex((b) => b.id === bookingId);
    if (idx === -1) return null;

    const now = new Date().toISOString();
    bookings[idx] = {
      ...bookings[idx],
      tractor_coords: { lat: coords.lat, lng: coords.lng },
      last_location_updated_at: now,
      updated_at: now,
    };
    setToStorage(STORAGE_KEYS.BOOKINGS, bookings);

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('agritrac_booking_location_updated', { detail: { bookingId } }));
    }
    return this.getBookingById(bookingId) || bookings[idx];
  },

  toggleLiveSharing(bookingId: string, enabled: boolean): Booking | null {
    const bookings = getFromStorage<Booking[]>(STORAGE_KEYS.BOOKINGS, INITIAL_BOOKINGS);
    const idx = bookings.findIndex((b) => b.id === bookingId);
    if (idx === -1) return null;

    const now = new Date().toISOString();
    bookings[idx] = {
      ...bookings[idx],
      is_live_sharing: enabled,
      last_location_updated_at: now,
      updated_at: now,
    };
    setToStorage(STORAGE_KEYS.BOOKINGS, bookings);

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('agritrac_booking_location_updated', { detail: { bookingId } }));
    }
    return this.getBookingById(bookingId) || bookings[idx];
  },

  // --- Activity Logs ---
  getActivityLogs(): AdminActivityLog[] {
    return getFromStorage<AdminActivityLog[]>(STORAGE_KEYS.ACTIVITY_LOGS, INITIAL_ACTIVITY_LOGS);
  },

  logAdminActivity(action: string, category: AdminActivityLog['category'], details: string, admin_name: string = 'Admin'): void {
    const logs = this.getActivityLogs();
    const newLog: AdminActivityLog = {
      id: 'log-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
      admin_id: 'usr-admin-1',
      admin_name,
      action,
      category,
      details,
      created_at: new Date().toISOString(),
      timestamp: new Date().toISOString()
    };
    logs.unshift(newLog);
    // keep last 100 entries
    setToStorage(STORAGE_KEYS.ACTIVITY_LOGS, logs.slice(0, 100));
  },

  // Reset to initial factory demo state
  resetToDemo(): void {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    localStorage.removeItem(STORAGE_KEYS.PROFILES);
    localStorage.removeItem(STORAGE_KEYS.TRACTORS);
    localStorage.removeItem(STORAGE_KEYS.BOOKINGS);
    localStorage.removeItem(STORAGE_KEYS.REVIEWS);
    localStorage.removeItem(STORAGE_KEYS.NOTIFICATIONS);
    localStorage.removeItem(STORAGE_KEYS.LANGUAGE);
    localStorage.removeItem(STORAGE_KEYS.FAVOURITES);
    localStorage.removeItem(STORAGE_KEYS.COMPLAINTS);
    localStorage.removeItem(STORAGE_KEYS.REFUNDS);
    localStorage.removeItem(STORAGE_KEYS.ACTIVITY_LOGS);
    localStorage.removeItem(STORAGE_KEYS.OWNER_DOCS);
  }
};
