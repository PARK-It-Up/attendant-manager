"use client";

import { useParkingData } from '@/features/parking/api/queries';
import { useCheckInBooking } from '@/features/parking/api/mutations';
import { getPendingBookings, getSlotStats } from '@/features/parking/utils/filters';

export default function TestPage() {
  const { slots, bookings, isLoading, error } = useParkingData(1);
  const checkIn = useCheckInBooking(1);

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;

  const pendingBookings = getPendingBookings(bookings, slots);
  const stats = getSlotStats(slots);

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Phase 2 Test</h1>
      
      <div className="mb-4">
        <h2 className="text-xl">Stats:</h2>
        <pre>{JSON.stringify(stats, null, 2)}</pre>
      </div>

      <div className="mb-4">
        <h2 className="text-xl">Pending Bookings: {pendingBookings.length}</h2>
      </div>

      <button
        onClick={() => checkIn.mutate({ vehicle_plate: "123456678" })}
        disabled={checkIn.isPending}
        className="px-4 py-2 bg-blue-500 text-white rounded"
      >
        Test Check-in
      </button>
    </div>
  );
}
