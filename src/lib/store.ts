import { TractorListing, UserProfile, Booking, Review, NotificationItem, BookingStatus, LanguageCode } from '@/types/database';
import { INITIAL_PROFILES, INITIAL_TRACTORS, INITIAL_BOOKINGS, INITIAL_REVIEWS } from './mockData';
import { validateBookingRequest, canUserModifyBooking } from './validation';

const STORAGE_KEYS = {
  CURRENT_USER: 'agritrac_current_user_v1',
  PROFILES: 'agritrac_profiles_v2',
  TRACTORS: 'agritrac_tractors_v4',
  BOOKINGS: 'agritrac_bookings_v4',
  REVIEWS: 'agritrac_reviews_v1',
  NOTIFICATIONS: 'agritrac_notifications_v1',
  LANGUAGE: 'agritrac_lang_v1',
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
    const user = getFromStorage<UserProfile>(STORAGE_KEYS.CURRENT_USER, INITIAL_PROFILES[0]);
    // Prevent unauthorized privilege escalation via localStorage tampering
    if (user.role === 'admin' && (user.id !== 'user-admin-1' || user.email !== 'admin@agritrac.in')) {
      user.role = 'farmer';
      setToStorage(STORAGE_KEYS.CURRENT_USER, user);
    }
    return user;
  },

  setCurrentUser(user: UserProfile): void {
    if (user.role === 'admin' && (user.id !== 'user-admin-1' || user.email !== 'admin@agritrac.in')) {
      user.role = 'farmer';
    }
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
  },

  getAllProfiles(): UserProfile[] {
    return getFromStorage<UserProfile[]>(STORAGE_KEYS.PROFILES, INITIAL_PROFILES);
  },

  updateUserProfileById(userId: string, updatedFields: Partial<UserProfile>): UserProfile | null {
    const profiles = this.getAllProfiles();
    const idx = profiles.findIndex(p => p.id === userId);
    if (idx === -1) return null;
    profiles[idx] = { ...profiles[idx], ...updatedFields };
    setToStorage(STORAGE_KEYS.PROFILES, profiles);
    return profiles[idx];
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
      if (match && (!t.images || t.images.length === 0 || t.images[0].includes('unsplash.com'))) {
        needsResave = true;
        return {
          ...t,
          brand: match.brand,
          model: match.model,
          horsepower: match.horsepower,
          images: [...match.images],
        };
      }
      return t;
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

  saveTractor(
    tractor: TractorListing,
    modifierUser?: UserProfile | null,
    isAdminOverride = false
  ): { success: boolean; tractor?: TractorListing; error?: string } {
    const tractors = this.getTractors();
    const index = tractors.findIndex(t => t.id === tractor.id);
    if (index >= 0) {
      const existing = tractors[index];
      if (!isAdminOverride && modifierUser && modifierUser.role !== 'admin' && existing.owner_id !== modifierUser.id) {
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
    return { success: true, tractor: tractors[index >= 0 ? index : 0] };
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
      return b;
    });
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

    const bookings = this.getBookings();
    const newBooking: Booking = {
      ...bookingData,
      total_amount: validation.recalculatedTotal ?? bookingData.total_amount,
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
    cancelledBy?: string,
    isAdminOverride = false
  ): { success: boolean; booking?: Booking; error?: string } {
    const bookings = this.getBookings();
    const index = bookings.findIndex(b => b.id === bookingId);
    if (index === -1) return { success: false, error: 'Booking not found.' };

    const booking = bookings[index];
    const currentUser = this.getCurrentUser();

    const tractor = this.getTractorById(booking.tractor_id);

    // Authorization check
    if (!isAdminOverride) {
      const authCheck = canUserModifyBooking(currentUser, booking, newStatus, tractor?.owner_id);
      if (!authCheck.allowed) {
        return { success: false, error: authCheck.reason };
      }
    }

    bookings[index].status = newStatus;
    bookings[index].updated_at = new Date().toISOString();
    if (reason) {
      bookings[index].rejection_reason = reason;
    }
    if (newStatus === 'cancelled') {
      bookings[index].cancelled_at = new Date().toISOString();
      bookings[index].cancellation_reason = reason || 'Cancelled by user';
      bookings[index].cancelled_by = cancelledBy || currentUser.full_name || currentUser.role;
    }
    // Only mark paid upon verified completion
    if (newStatus === 'completed' && bookings[index].payment_method === 'cash') {
      bookings[index].payment_status = 'paid';
    }

    setToStorage(STORAGE_KEYS.BOOKINGS, bookings);

    // Notify farmer of status change
    const statusTextHi: Record<BookingStatus, string> = {
      pending: 'लंबित है',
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

  // Reset to initial factory demo state
  resetToDemo(): void {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    localStorage.removeItem(STORAGE_KEYS.PROFILES);
    localStorage.removeItem(STORAGE_KEYS.TRACTORS);
    localStorage.removeItem(STORAGE_KEYS.BOOKINGS);
    localStorage.removeItem(STORAGE_KEYS.REVIEWS);
    localStorage.removeItem(STORAGE_KEYS.NOTIFICATIONS);
    localStorage.removeItem(STORAGE_KEYS.LANGUAGE);
  }
};
