-- ====================================================================
-- AgriTrac Database Schema & Row Level Security (RLS) Policies
-- Migration: 20261010000000_agritrac_initial_schema.sql
-- ====================================================================

-- 1. Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. User Profiles Table
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    phone TEXT,
    role TEXT NOT NULL CHECK (role IN ('farmer', 'owner', 'admin')),
    preferred_language TEXT NOT NULL DEFAULT 'hi' CHECK (preferred_language IN ('hi', 'en')),
    has_completed_language_onboarding BOOLEAN NOT NULL DEFAULT FALSE,
    village TEXT,
    district TEXT,
    state TEXT,
    postal_code TEXT,
    avatar_url TEXT,
    is_verified BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 3. Tractor Listings Table
CREATE TABLE IF NOT EXISTS public.tractor_listings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    brand TEXT NOT NULL,
    model TEXT NOT NULL,
    horsepower INTEGER NOT NULL CHECK (horsepower > 0),
    year_of_mfg INTEGER,
    registration_number TEXT,
    hourly_rate NUMERIC(10, 2) NOT NULL CHECK (hourly_rate > 0),
    daily_rate NUMERIC(10, 2) CHECK (daily_rate >= hourly_rate),
    has_driver BOOLEAN NOT NULL DEFAULT TRUE,
    driver_hourly_rate NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (driver_hourly_rate >= 0),
    location_village TEXT NOT NULL,
    district TEXT NOT NULL,
    state TEXT NOT NULL,
    pincode TEXT,
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    service_radius_km INTEGER NOT NULL DEFAULT 25 CHECK (service_radius_km > 0),
    implements TEXT[] DEFAULT '{}',
    description TEXT,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('pending_approval', 'active', 'paused', 'rejected')),
    rating NUMERIC(3, 2) DEFAULT 0 CHECK (rating >= 0 AND rating <= 5),
    total_reviews INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 4. Tractor Images Table
CREATE TABLE IF NOT EXISTS public.tractor_images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tractor_id UUID NOT NULL REFERENCES public.tractor_listings(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    is_primary BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 5. Tractor Availability / Blocked Dates Table
CREATE TABLE IF NOT EXISTS public.tractor_availability (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tractor_id UUID NOT NULL REFERENCES public.tractor_listings(id) ON DELETE CASCADE,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    is_available BOOLEAN NOT NULL DEFAULT FALSE,
    reason TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    CONSTRAINT valid_date_range CHECK (end_date >= start_date)
);

-- 6. Bookings Table
CREATE TABLE IF NOT EXISTS public.bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    farmer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
    tractor_id UUID NOT NULL REFERENCES public.tractor_listings(id) ON DELETE RESTRICT,
    work_date DATE NOT NULL,
    start_time TIME NOT NULL,
    duration_hours INTEGER NOT NULL CHECK (duration_hours > 0 AND duration_hours <= 72),
    with_driver BOOLEAN NOT NULL DEFAULT TRUE,
    implements_requested TEXT[] DEFAULT '{}',
    base_rental_amount NUMERIC(10, 2) NOT NULL CHECK (base_rental_amount >= 0),
    driver_charges NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (driver_charges >= 0),
    equipment_charges NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (equipment_charges >= 0),
    service_fee NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (service_fee >= 0),
    total_amount NUMERIC(10, 2) NOT NULL CHECK (total_amount >= 0),
    payment_method TEXT NOT NULL DEFAULT 'cash' CHECK (payment_method IN ('cash', 'upi', 'netbanking')),
    payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'refunded', 'failed')),
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'in_progress', 'completed', 'rejected', 'cancelled')),
    rejection_reason TEXT,
    farmer_notes TEXT,
    work_location TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 7. Booking Status History Table (Audit Trail)
CREATE TABLE IF NOT EXISTS public.booking_status_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
    status TEXT NOT NULL,
    changed_by UUID REFERENCES public.profiles(id),
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 8. Payments Table
CREATE TABLE IF NOT EXISTS public.payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
    payer_id UUID NOT NULL REFERENCES public.profiles(id),
    amount NUMERIC(10, 2) NOT NULL CHECK (amount > 0),
    payment_method TEXT NOT NULL CHECK (payment_method IN ('cash', 'upi', 'netbanking')),
    payment_status TEXT NOT NULL CHECK (payment_status IN ('pending', 'paid', 'failed', 'refunded')),
    transaction_ref TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 9. Reviews Table
CREATE TABLE IF NOT EXISTS public.reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id UUID UNIQUE NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
    tractor_id UUID NOT NULL REFERENCES public.tractor_listings(id) ON DELETE CASCADE,
    farmer_id UUID NOT NULL REFERENCES public.profiles(id),
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 10. Notifications Table
CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'info' CHECK (type IN ('info', 'booking', 'payment', 'system')),
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    link TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 11. Support Requests Table
CREATE TABLE IF NOT EXISTS public.support_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.profiles(id),
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    subject TEXT NOT NULL,
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'resolved', 'closed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- ====================================================================
-- Validation Constraints & Functions
-- ====================================================================

-- Function to prevent overlapping confirmed/in_progress bookings on the same tractor
CREATE OR REPLACE FUNCTION public.check_booking_collision()
RETURNS TRIGGER AS $$
BEGIN
    IF (NEW.status IN ('confirmed', 'in_progress')) THEN
        IF EXISTS (
            SELECT 1 FROM public.bookings
            WHERE tractor_id = NEW.tractor_id
              AND id <> NEW.id
              AND work_date = NEW.work_date
              AND status IN ('confirmed', 'in_progress')
              AND (
                  (NEW.start_time, NEW.start_time + (NEW.duration_hours || ' hours')::interval)
                  OVERLAPS
                  (start_time, start_time + (duration_hours || ' hours')::interval)
              )
        ) THEN
            RAISE EXCEPTION 'Tractor is already booked for this requested date and time slot';
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_check_booking_collision
BEFORE INSERT OR UPDATE OF status, work_date, start_time, duration_hours ON public.bookings
FOR EACH ROW EXECUTE FUNCTION public.check_booking_collision();

-- Trigger to record booking status history
CREATE OR REPLACE FUNCTION public.record_booking_status_change()
RETURNS TRIGGER AS $$
BEGIN
    IF (TG_OP = 'INSERT') OR (OLD.status <> NEW.status) THEN
        INSERT INTO public.booking_status_history (booking_id, status, notes)
        VALUES (NEW.id, NEW.status, 'Status transitioned to ' || NEW.status);
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_record_booking_status
AFTER INSERT OR UPDATE OF status ON public.bookings
FOR EACH ROW EXECUTE FUNCTION public.record_booking_status_change();

-- Trigger to update tractor average rating after review insert
CREATE OR REPLACE FUNCTION public.update_tractor_rating_stats()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE public.tractor_listings
    SET rating = (SELECT ROUND(AVG(rating)::numeric, 2) FROM public.reviews WHERE tractor_id = NEW.tractor_id),
        total_reviews = (SELECT COUNT(*) FROM public.reviews WHERE tractor_id = NEW.tractor_id)
    WHERE id = NEW.tractor_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_update_tractor_rating
AFTER INSERT OR UPDATE ON public.reviews
FOR EACH ROW EXECUTE FUNCTION public.update_tractor_rating_stats();

-- Trigger to auto-create user profile from auth.users
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (
        id,
        full_name,
        phone,
        role,
        preferred_language,
        has_completed_language_onboarding
    ) VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'full_name', 'Agri User'),
        COALESCE(NEW.raw_user_meta_data->>'phone', NEW.phone, ''),
        COALESCE(NEW.raw_user_meta_data->>'role', 'farmer'),
        COALESCE(NEW.raw_user_meta_data->>'preferred_language', 'hi'),
        FALSE
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ====================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ====================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tractor_listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tractor_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tractor_availability ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_requests ENABLE ROW LEVEL SECURITY;

-- Helper function to check if current auth user is admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND role = 'admin'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Profiles Policies
CREATE POLICY "Public profiles are viewable by authenticated users"
ON public.profiles FOR SELECT TO authenticated
USING (true);

CREATE POLICY "Users can update their own profile"
ON public.profiles FOR UPDATE TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

CREATE POLICY "Admins can manage any profile"
ON public.profiles FOR ALL TO authenticated
USING (public.is_admin());

-- Tractor Listings Policies
CREATE POLICY "Active tractor listings are viewable by everyone"
ON public.tractor_listings FOR SELECT
USING (status = 'active' OR owner_id = auth.uid() OR public.is_admin());

CREATE POLICY "Tractor owners can insert their own listings"
ON public.tractor_listings FOR INSERT TO authenticated
WITH CHECK (
    auth.uid() = owner_id AND
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'owner')
);

CREATE POLICY "Tractor owners can update their own listings"
ON public.tractor_listings FOR UPDATE TO authenticated
USING (auth.uid() = owner_id)
WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Admins can update or delete any listing"
ON public.tractor_listings FOR ALL TO authenticated
USING (public.is_admin());

-- Tractor Images Policies
CREATE POLICY "Images viewable with tractor listing"
ON public.tractor_images FOR SELECT
USING (true);

CREATE POLICY "Owners can manage images for their tractors"
ON public.tractor_images FOR ALL TO authenticated
USING (
    EXISTS (SELECT 1 FROM public.tractor_listings WHERE id = tractor_images.tractor_id AND owner_id = auth.uid())
    OR public.is_admin()
);

-- Tractor Availability Policies
CREATE POLICY "Anyone can view tractor availability"
ON public.tractor_availability FOR SELECT
USING (true);

CREATE POLICY "Owners can manage availability for their tractors"
ON public.tractor_availability FOR ALL TO authenticated
USING (
    EXISTS (SELECT 1 FROM public.tractor_listings WHERE id = tractor_availability.tractor_id AND owner_id = auth.uid())
    OR public.is_admin()
);

-- Bookings Policies
CREATE POLICY "Farmers can view their own bookings"
ON public.bookings FOR SELECT TO authenticated
USING (
    farmer_id = auth.uid()
    OR EXISTS (SELECT 1 FROM public.tractor_listings WHERE id = bookings.tractor_id AND owner_id = auth.uid())
    OR public.is_admin()
);

CREATE POLICY "Farmers can create bookings for themselves"
ON public.bookings FOR INSERT TO authenticated
WITH CHECK (
    farmer_id = auth.uid() AND
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'farmer')
);

CREATE POLICY "Farmers and Owners can update applicable booking statuses"
ON public.bookings FOR UPDATE TO authenticated
USING (
    farmer_id = auth.uid()
    OR EXISTS (SELECT 1 FROM public.tractor_listings WHERE id = bookings.tractor_id AND owner_id = auth.uid())
    OR public.is_admin()
);

-- Reviews Policies
CREATE POLICY "Reviews are viewable by everyone"
ON public.reviews FOR SELECT
USING (true);

CREATE POLICY "Farmers can only review completed bookings they made"
ON public.reviews FOR INSERT TO authenticated
WITH CHECK (
    farmer_id = auth.uid() AND
    EXISTS (
        SELECT 1 FROM public.bookings
        WHERE id = reviews.booking_id
          AND farmer_id = auth.uid()
          AND status = 'completed'
    )
);

-- Notifications Policies
CREATE POLICY "Users can only view their own notifications"
ON public.notifications FOR SELECT TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "Users can update their own notification read status"
ON public.notifications FOR UPDATE TO authenticated
USING (user_id = auth.uid());

-- Support Requests Policies
CREATE POLICY "Users can view their own support requests"
ON public.support_requests FOR SELECT TO authenticated
USING (user_id = auth.uid() OR public.is_admin());

CREATE POLICY "Anyone authenticated or guest can create support requests"
ON public.support_requests FOR INSERT
WITH CHECK (true);
