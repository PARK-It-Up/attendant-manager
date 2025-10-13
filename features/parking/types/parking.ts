// features/parking/types/index.ts
/**
 * Parking domain types matching Django backend models
 */

// ============= ENUMS =============
export type SlotStatus = 'free' | 'reserved' | 'occupied';

// ============= CORE ENTITIES =============

/**
 * Parking slot entity
 * Maps to Django ParkingSlot model
 */
export interface ParkingSlot {
  id: number;
  number: number;
  parking_lot: number;
  status: SlotStatus;
  status_display?: string; // Human-readable from get_status_display()
}

/**
 * Booking entity
 * Maps to Django Booking model with serializer fields
 */
export interface Booking {
  id: number;
  user_id?: number;
  vehicle_id: number;
  location_id: number;
  slot_id: number;
  start_time: string; // ISO 8601 datetime
  exit_time: string | null;
  fare: number | null;
  // Serializer computed fields
  location_name: string;
  vehicle_plate: string;
  slot_number: number;
}

// ============= API RESPONSES =============

/**
 * Response from GET /parking/locations/{id}/slots/
 */
export interface SlotsResponse {
  location: string;
  location_id: number;
  total_slots: number;
  available_slots: number;
  reserved_slots: number;
  occupied_slots: number;
  slots: ParkingSlot[];
}

/**
 * Response from GET /booking/location/{id}/bookings/
 */
export type BookingsResponse = Booking[];

/**
 * Response from POST /booking/verify-arrival/
 */
export interface CheckInResponse {
  message: string;
  booking_id: number;
  slot_number: number;
}

/**
 * Response from POST /booking/{id}/process-exit/
 */
export interface CheckoutResponse {
  message: string;
  booking_id: number;
  fare: number;
  duration_hours: number;
}

// ============= MUTATION PARAMS =============

export interface CheckInParams {
  vehicle_plate: string;
}

export interface CheckoutParams {
  bookingId: number;
}

export interface UpdateSlotParams {
  slotId: number;
  status: 'free' | 'occupied';
}

// ============= COMPUTED TYPES =============

/**
 * Slot statistics for dashboard
 */
export interface SlotStats {
  total: number;
  free: number;
  reserved: number;
  occupied: number;
  occupancyRate: number; // Percentage
}

/**
 * Booking with computed duration
 */
export interface BookingWithDuration extends Booking {
  durationHours: number;
  durationDisplay: string; // "2h 30m"
}
