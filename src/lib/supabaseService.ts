import { supabase, isSupabaseConfigured } from './supabase';
import { TractorListing, Booking, Review, UserProfile, BookingStatus } from '@/types/database';

export const SupabaseService = {
  isAvailable(): boolean {
    return isSupabaseConfigured;
  },

  /**
   * Health check / ping Supabase database
   */
  async checkConnection(): Promise<{ connected: boolean; message: string }> {
    if (!isSupabaseConfigured) {
      return {
        connected: false,
        message: 'Supabase URL and Anon Key are not configured in environment. Running in Demo Mode.'
      };
    }

    try {
      const { data, error } = await supabase
        .from('tractor_listings')
        .select('count', { count: 'exact', head: true });

      if (error) {
        return {
          connected: false,
          message: `Supabase error: ${error.message}`
        };
      }

      return {
        connected: true,
        message: 'Successfully connected to Supabase PostgreSQL database.'
      };
    } catch (err) {
      return {
        connected: false,
        message: `Connection failed: ${err instanceof Error ? err.message : String(err)}`
      };
    }
  },

  /**
   * Fetch all active tractors from Supabase
   */
  async getTractors(): Promise<TractorListing[]> {
    if (!isSupabaseConfigured) return [];

    const { data, error } = await supabase
      .from('tractor_listings')
      .select('*, tractor_images(image_url, is_primary)')
      .eq('status', 'active')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching tractors from Supabase:', error);
      return [];
    }

    return (data || []).map((t: any) => ({
      id: t.id,
      owner_id: t.owner_id,
      brand: t.brand,
      model: t.model,
      horsepower: t.horsepower,
      year_of_mfg: t.year_of_mfg,
      registration_number: t.registration_number,
      hourly_rate: Number(t.hourly_rate),
      daily_rate: Number(t.daily_rate),
      has_driver: t.has_driver,
      driver_hourly_rate: Number(t.driver_hourly_rate),
      location_village: t.location_village,
      district: t.district,
      state: t.state,
      pincode: t.pincode,
      service_radius_km: t.service_radius_km,
      implements: t.implements || [],
      description: t.description || '',
      status: t.status,
      rating: Number(t.rating || 0),
      total_reviews: t.total_reviews || 0,
      images: (t.tractor_images || []).map((img: any) => img.image_url),
      created_at: t.created_at,
    }));
  },

  /**
   * Create a new booking in Supabase with RLS verification
   */
  async createBooking(bookingData: Omit<Booking, 'id' | 'created_at' | 'updated_at'>): Promise<{ data?: Booking; error?: string }> {
    if (!isSupabaseConfigured) {
      return { error: 'Supabase unconfigured; please use local demo store.' };
    }

    const { data, error } = await supabase
      .from('bookings')
      .insert({
        farmer_id: bookingData.farmer_id,
        tractor_id: bookingData.tractor_id,
        work_date: bookingData.work_date,
        start_time: bookingData.start_time,
        duration_hours: bookingData.duration_hours,
        with_driver: bookingData.with_driver,
        implements_requested: bookingData.implements_requested,
        base_rental_amount: bookingData.base_rental_amount,
        driver_charges: bookingData.driver_charges,
        equipment_charges: bookingData.equipment_charges,
        service_fee: bookingData.service_fee,
        total_amount: bookingData.total_amount,
        payment_method: bookingData.payment_method,
        payment_status: bookingData.payment_status,
        status: bookingData.status,
        farmer_notes: bookingData.farmer_notes,
        work_location: bookingData.work_location,
      })
      .select()
      .single();

    if (error) {
      return { error: error.message };
    }

    return { data: data as Booking };
  },

  /**
   * Update booking status in Supabase
   */
  async updateBookingStatus(bookingId: string, newStatus: BookingStatus, reason?: string): Promise<{ success: boolean; error?: string }> {
    if (!isSupabaseConfigured) {
      return { success: false, error: 'Supabase unconfigured.' };
    }

    const updatePayload: Record<string, any> = {
      status: newStatus,
      updated_at: new Date().toISOString()
    };
    if (reason) {
      updatePayload.rejection_reason = reason;
    }
    if (newStatus === 'completed') {
      updatePayload.payment_status = 'paid';
    }

    const { error } = await supabase
      .from('bookings')
      .update(updatePayload)
      .eq('id', bookingId);

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  }
};
