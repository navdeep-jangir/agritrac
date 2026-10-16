export type UserRole = 'farmer' | 'owner' | 'admin';
export type LanguageCode = 'hi' | 'en' | 'pa' | 'gu' | 'mr' | 'bn' | 'ta';

export interface UserProfile {
  id: string;
  full_name: string;
  phone: string;
  email?: string;
  role: UserRole;
  preferred_language: LanguageCode;
  has_completed_language_onboarding: boolean;
  village: string;
  district: string;
  state: string;
  postal_code: string;
  avatar_url?: string;
  is_verified: boolean;
  created_at: string;
  consecutive_cancellations?: number;
  is_suspended?: boolean;
  suspension_reason?: string;
  suspended_at?: string;
  reactivated_at?: string;
  cancellation_history?: UserCancellationHistoryItem[];
}

export interface UserCancellationHistoryItem {
  booking_id: string;
  cancelled_at: string;
  reason?: string;
  fee_applied?: number;
  scheduled_start?: string;
  cancelled_by?: string;
}

export type TractorStatus = 'pending_approval' | 'active' | 'paused' | 'rejected';

export interface TractorListing {
  id: string;
  owner_id: string;
  owner_name?: string;
  owner_phone?: string;
  brand: string;
  model: string;
  horsepower: number;
  year_of_mfg: number;
  registration_number: string;
  hourly_rate: number;
  daily_rate: number;
  has_driver: boolean;
  driver_hourly_rate: number;
  location_village: string;
  district: string;
  state: string;
  pincode: string;
  latitude?: number;
  longitude?: number;
  service_radius_km: number;
  distance_km?: number; // calculated relative to search location
  implements: string[]; // e.g. Cultivator, Rotavator, MB Plough, Trolley, Disc Harrow, Thresher
  description: string;
  status: TractorStatus;
  rating: number;
  total_reviews: number;
  images: string[];
  created_at: string;
  updated_at?: string;
}

export type BookingStatus = 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'rejected' | 'cancelled';
export type PaymentMethod = 'cash' | 'upi' | 'netbanking';
export type PaymentStatus = 'pending' | 'paid' | 'refunded' | 'failed';

export interface Booking {
  id: string;
  farmer_id: string;
  farmer_name?: string;
  farmer_phone?: string;
  farmer_village?: string;
  tractor_id: string;
  tractor?: TractorListing;
  work_date: string;
  start_time: string;
  duration_hours: number;
  with_driver: boolean;
  implements_requested: string[];
  base_rental_amount: number;
  driver_charges: number;
  equipment_charges: number;
  service_fee: number;
  total_amount: number;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  status: BookingStatus;
  confirmed_at?: string;
  cancellation_fee?: number;
  rejection_reason?: string;
  cancellation_reason?: string;
  cancelled_at?: string;
  cancelled_by?: 'farmer' | 'owner' | 'admin' | string;
  farmer_notes?: string;
  work_location: string;
  created_at: string;
  updated_at: string;
}

export interface Review {
  id: string;
  booking_id: string;
  tractor_id: string;
  farmer_id: string;
  farmer_name: string;
  farmer_village?: string;
  rating: number;
  comment: string;
  created_at: string;
}

export interface NotificationItem {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: 'info' | 'booking' | 'payment' | 'system';
  is_read: boolean;
  link?: string;
  created_at: string;
}

export interface SupportTicket {
  id: string;
  user_id?: string;
  name: string;
  phone: string;
  subject: string;
  message: string;
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  created_at: string;
}
