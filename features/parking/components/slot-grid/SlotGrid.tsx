// features/parking/components/slot-grid/SlotGrid.tsx
"use client";

import { useParkingSlots } from "../../api/queries";
import { SlotCard } from "./SlotCard";
import { SlotLegend } from "./SlotLegend";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { ErrorMessage } from "@/components/shared/ErrorMessage";
import type { SlotStatus } from "../../types/parking";

interface SlotGridProps {
  locationId: number;
  onSlotClick?: (slotId: number, status: SlotStatus) => void;
}

export function SlotGrid({ locationId, onSlotClick }: SlotGridProps) {
  const { data, isPending, isError, error, refetch } = useParkingSlots(locationId);

  if (isPending) {
    return (
      <div className="h-96 flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading parking slots..." />
      </div>
    );
  }

  if (isError) {
    return (
      <ErrorMessage
        title="Failed to Load Slots"
        message={error?.message || "Could not fetch parking slots"}
        onRetry={() => refetch()}
      />
    );
  }

  const slots = data?.slots || [];

  return (
    <div>
      <SlotLegend />
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
        {slots.map((slot) => (
          <SlotCard
            key={slot.id}
            slot={slot}
            onClick={(slotId) => onSlotClick?.(slotId, slot.status)}
          />
        ))}
      </div>
    </div>
  );
}
