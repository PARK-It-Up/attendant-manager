import type { Booking, ParkingSlot, SlotStats } from '../types/parking';// features/parking/utils/filters.ts

/**
 * Get bookings waiting for vehicle arrival
 * Criteria: exit_time is null AND slot status is 'reserved'
 * 
 * @param bookings - All bookings array
 * @param slots - All slots array
 * @returns Filtered array of pending bookings
 */
export function getPendingBookings(
  bookings: Booking[],
  slots: ParkingSlot[]
): Booking[] {
  return bookings.filter((booking) => {
    if (booking.exit_time !== null) return false;
    const slot = slots.find(
      (s) => s.id === booking.slot_id || s.number === booking.slot_number
    );
    return slot?.status === 'reserved';
  });
}
/**
 * Get active bookings (vehicles currently parked)
 * Criteria: exit_time is null AND slot status is 'occupied'
 * 
 * @param bookings - All bookings array
 * @param slots - All slots array
 * @returns Filtered array of active bookings
 */
export function getActiveBookings(
  bookings: Booking[],
  slots: ParkingSlot[]
): Booking[] {
  return bookings.filter((booking) => {
    // Must not have exit_time (not completed)
    if (booking.exit_time !== null) return false;
    
    // Find the associated slot by ID (primary match) or by number (fallback)
    const slot = slots.find((s) => s.id === booking.slot_id || s.number === booking.slot_number);
    
    // Slot must be in 'occupied' status
    return slot?.status === 'occupied';
  });
}

/**
 * Get completed bookings (checked out)
 * Criteria: exit_time is not null
 * 
 * @param bookings - All bookings array
 * @returns Filtered array of completed bookings
 */
export function getCompletedBookings(bookings: Booking[]): Booking[] {
  return bookings.filter((booking) => booking.exit_time !== null);
}

/**
 * Calculate parking duration in hours
 * Rounds up to next hour (ceiling)
 * 
 * @param startTime - ISO datetime string
 * @param endTime - Optional end time (defaults to now)
 * @returns Duration in hours (rounded up)
 */
export function calculateDuration(
  startTime: string,
  endTime?: string
): number {
  const start = new Date(startTime);
  const end = endTime ? new Date(endTime) : new Date();
  const diffMs = end.getTime() - start.getTime();
  const diffHours = diffMs / (1000 * 60 * 60);
  return Math.ceil(diffHours); // Round up
}

/**
 * Format duration for display
 * 
 * @param startTime - ISO datetime string
 * @param endTime - Optional end time (defaults to now)
 * @returns Formatted string like "2h 30m" or "45m"
 * 
 * @example
 * formatDuration("2025-10-11T18:00:00") // "1h 47m"
 */
export function formatDuration(
  startTime: string,
  endTime?: string
): string {
  const start = new Date(startTime);
  const end = endTime ? new Date(endTime) : new Date();
  const diffMs = end.getTime() - start.getTime();
  
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  
  if (hours === 0) return `${minutes}m`;
  if (minutes === 0) return `${hours}h`;
  return `${hours}h ${minutes}m`;
}

/**
 * Get slot statistics for dashboard
 * 
 * @param slots - All slots array
 * @returns Slot statistics object
 * 
 * @example
 * const stats = getSlotStats(slots);
 * // { total: 50, free: 30, reserved: 10, occupied: 10, occupancyRate: 40 }
 */
export function getSlotStats(slots: ParkingSlot[]): SlotStats {
  const total = slots.length;
  const free = slots.filter((s) => s.status === 'free').length;
  const reserved = slots.filter((s) => s.status === 'reserved').length;
  const occupied = slots.filter((s) => s.status === 'occupied').length;
  
  const occupancyRate = total > 0 
    ? Math.round(((reserved + occupied) / total) * 100) 
    : 0;
  
  return {
    total,
    free,
    reserved,
    occupied,
    occupancyRate,
  };
}

/**
 * Find slot by booking ID
 * 
 * @param booking - Booking object
 * @param slots - All slots array
 * @returns Slot object or undefined
 */
export function getSlotForBooking(
  booking: Booking,
  slots: ParkingSlot[]
): ParkingSlot | undefined {
  return slots.find((slot) => slot.id === booking.slot_id);
}

/**
 * Check if slot can be assigned (is free)
 * 
 * @param slotId - Slot ID
 * @param slots - All slots array
 * @returns True if slot is free, false otherwise
 */
export function canAssignSlot(
  slotId: number,
  slots: ParkingSlot[]
): boolean {
  const slot = slots.find((s) => s.id === slotId);
  return slot?.status === 'free';
}
