"use client";

import { useQuery, type UseQueryResult } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type {
  SlotsResponse,
  BookingsResponse,
} from '../types/parking';



// ============= QUERY KEYS =============
/**
 * Centralized query keys for cache management
 * Best Practice: Hierarchical keys for easy invalidation
 */
export const parkingKeys = {
  all: ['parking'] as const,
  slots: (locationId: number) => 
    [...parkingKeys.all, 'slots', locationId] as const,
  bookings: (locationId: number) => 
    [...parkingKeys.all, 'bookings', locationId] as const,
};


// ============= QUERY HOOKS =============

/**
 * Fetch all parking slots for a location
 * 
 * @param locationId - Parking location ID
 * @param options - Optional query configuration
 * @returns Query result with slots data
 * 
 * @example
 * ```
 * const { data, isPending, error } = useParkingSlots(1);
 * const slots = data?.slots || [];
 * ```
 */
export function useParkingSlots(
  locationId: number,
  options?: {
    enabled?: boolean;
    refetchInterval?: number;
  }
): UseQueryResult<SlotsResponse, Error> {
  return useQuery({
    queryKey: parkingKeys.slots(locationId),
    queryFn: async () => {
      const { data } = await api.get<SlotsResponse>(
        `/parking/locations/${locationId}/slots/`
      );
      return data;
    },
    staleTime: 30 * 1000, // Fresh for 30 seconds
    gcTime: 5 * 60 * 1000, // Cache for 5 minutes (v5: renamed from cacheTime)
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    retry: 2,
    enabled: options?.enabled ?? true,
    refetchInterval: options?.refetchInterval,
  });
}

/**
 * Fetch all bookings for a location
 * 
 * @param locationId - Parking location ID
 * @param options - Optional query configuration
 * @returns Query result with bookings array
 * 
 * @example
 * ```
 * const { data: bookings, isPending } = useLocationBookings(1);
 * ```
 */
export function useLocationBookings(
  locationId: number,
  options?: {
    enabled?: boolean;
    refetchInterval?: number;
  }
): UseQueryResult<BookingsResponse, Error> {
  return useQuery({
    queryKey: parkingKeys.bookings(locationId),
    queryFn: async () => {
      const { data } = await api.get<BookingsResponse>(
        `/booking/location/${locationId}/bookings/`
      );
      return data;
    },
    staleTime: 30 * 1000,
    gcTime: 5 * 60 * 1000,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    retry: 2,
    enabled: options?.enabled ?? true,
    refetchInterval: options?.refetchInterval,
  });
}


//COMPLETELY OPTIONAL - THIS ONE JUST COMBINES ABOVE TWO TOGETHER
//ABOVE TWO ARE to be used 

export function useParkingData(locationId: number) {
  const slotsQuery = useParkingSlots(locationId);
  const bookingsQuery = useLocationBookings(locationId);

  return {
    // Slots
    slots: slotsQuery.data?.slots || [],
    slotsData: slotsQuery.data,
    slotsLoading: slotsQuery.isPending,
    slotsError: slotsQuery.error,
    
    // Bookings
    bookings: bookingsQuery.data || [],
    bookingsLoading: bookingsQuery.isPending,
    bookingsError: bookingsQuery.error,
    
    // Combined state
    isLoading: slotsQuery.isPending || bookingsQuery.isPending,
    isError: slotsQuery.isError || bookingsQuery.isError,
    error: slotsQuery.error || bookingsQuery.error,
    
    // Refetch functions
    refetch: () => {
      slotsQuery.refetch();
      bookingsQuery.refetch();
    },
  };
}

