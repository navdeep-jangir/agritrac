import { useState, useRef, useEffect, useCallback } from 'react';
import { AgritracStore } from '@/lib/store';
import { Booking } from '@/types/database';

export interface GpsErrorState {
  bookingId: string;
  code: 'unsupported' | 'denied' | 'unavailable' | 'timeout' | 'unknown';
  messageEn: string;
  messageHi: string;
}

/**
 * Manages real browser navigator.geolocation.watchPosition() for an active owner booking.
 * Never fabricates real GPS coordinates if permission is denied or hardware GPS is unavailable.
 */
export function useOwnerGpsSharing(bookings: Booking[], onStoreUpdated?: () => void) {
  const [sharingBookingId, setSharingBookingId] = useState<string | null>(null);
  const [gpsError, setGpsError] = useState<GpsErrorState | null>(null);
  const watchIdRef = useRef<number | null>(null);

  const stopSharing = useCallback(
    (bookingId?: string) => {
      if (watchIdRef.current !== null && typeof navigator !== 'undefined' && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
      const targetId = bookingId || sharingBookingId;
      if (targetId) {
        AgritracStore.toggleLiveSharing(targetId, false);
      }
      setSharingBookingId(null);
      if (onStoreUpdated) onStoreUpdated();
    },
    [sharingBookingId, onStoreUpdated]
  );

  // Automatically stop GPS watch if the tracked booking is no longer active (confirmed / in_progress)
  useEffect(() => {
    if (!sharingBookingId) return;
    const activeBooking = bookings.find((b) => b.id === sharingBookingId);
    if (
      !activeBooking ||
      (activeBooking.status !== 'confirmed' && activeBooking.status !== 'in_progress')
    ) {
      stopSharing(sharingBookingId);
    }
  }, [bookings, sharingBookingId, stopSharing]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null && typeof navigator !== 'undefined' && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
    };
  }, []);

  const toggleSharing = useCallback(
    (bookingId: string) => {
      setGpsError(null);

      // If already sharing this booking, stop it
      if (sharingBookingId === bookingId) {
        stopSharing(bookingId);
        return;
      }

      // Stop any previous active watch first
      if (sharingBookingId) {
        stopSharing(sharingBookingId);
      }

      if (typeof navigator === 'undefined' || !navigator.geolocation) {
        setGpsError({
          bookingId,
          code: 'unsupported',
          messageEn: 'Browser GPS is not available on this device. Use View Map (Demo Simulation) for preview.',
          messageHi: 'इस डिवाइस/ब्राउज़र में GPS उपलब्ध नहीं है। पूर्वावलोकन के लिए View Map (Demo Simulation) का उपयोग करें।',
        });
        return;
      }

      setSharingBookingId(bookingId);
      AgritracStore.toggleLiveSharing(bookingId, true);
      if (onStoreUpdated) onStoreUpdated();

      watchIdRef.current = navigator.geolocation.watchPosition(
        (pos) => {
          AgritracStore.updateTractorLocation(bookingId, {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          });
          setGpsError(null);
          if (onStoreUpdated) onStoreUpdated();
        },
        (err) => {
          if (watchIdRef.current !== null) {
            navigator.geolocation.clearWatch(watchIdRef.current);
            watchIdRef.current = null;
          }
          AgritracStore.toggleLiveSharing(bookingId, false);
          setSharingBookingId(null);

          if (err.code === err.PERMISSION_DENIED) {
            setGpsError({
              bookingId,
              code: 'denied',
              messageEn: 'Location permission denied. Enable GPS permission in browser settings, or open Demo Simulation.',
              messageHi: 'लोकेशन अनुमति अस्वीकार की गई। ब्राउज़र सेटिंग्स में GPS अनुमति दें, या डेमो सिमुलेशन देखें।',
            });
          } else if (err.code === err.POSITION_UNAVAILABLE) {
            setGpsError({
              bookingId,
              code: 'unavailable',
              messageEn: 'Real GPS signal is unavailable on this device. You can preview with Demo Simulation.',
              messageHi: 'इस डिवाइस पर वास्तविक GPS सिग्नल उपलब्ध नहीं है। आप डेमो सिमुलेशन से पूर्वावलोकन कर सकते हैं।',
            });
          } else if (err.code === err.TIMEOUT) {
            setGpsError({
              bookingId,
              code: 'timeout',
              messageEn: 'GPS signal timed out (stale location). Please retry outdoors or use Demo Simulation.',
              messageHi: 'GPS सिग्नल टाइमआउट हो गया। कृपया पुनः प्रयास करें या डेमो सिमुलेशन का उपयोग करें।',
            });
          } else {
            setGpsError({
              bookingId,
              code: 'unknown',
              messageEn: 'Unable to read GPS location.',
              messageHi: 'GPS लोकेशन प्राप्त करने में समस्या हुई।',
            });
          }
          if (onStoreUpdated) onStoreUpdated();
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 5000,
        }
      );
    },
    [sharingBookingId, stopSharing, onStoreUpdated]
  );

  return {
    sharingBookingId,
    gpsError,
    clearGpsError: () => setGpsError(null),
    toggleSharing,
    stopSharing,
  };
}
