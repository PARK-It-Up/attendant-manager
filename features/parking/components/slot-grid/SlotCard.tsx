// features/parking/components/slot-grid/SlotCard.tsx
"use client";

import { cn } from "@/lib/utils";
import type { ParkingSlot } from "../../types/parking";
import { Card, CardContent } from "@/components/ui/card";

interface SlotCardProps {
  slot: ParkingSlot;
  onClick?: (slotId: number) => void;
  disabled?: boolean;
}

export function SlotCard({ slot, onClick, disabled }: SlotCardProps) {
  const isClickable = !disabled && slot.status === 'free' && onClick;

  const statusStyles = {
    free: {
      bg: "bg-green-50 hover:bg-green-100",
      border: "border-green-500",
      text: "text-green-700",
      label: "Free",
    },
    reserved: {
      bg: "bg-yellow-50",
      border: "border-yellow-500",
      text: "text-yellow-700",
      label: "Reserved",
    },
    occupied: {
      bg: "bg-red-50",
      border: "border-red-500",
      text: "text-red-700",
      label: "Occupied",
    },
  };

  const style = statusStyles[slot.status];

  return (
    <Card
      className={cn(
        "border-2 transition-all duration-200",
        style.border,
        style.bg,
        isClickable && "cursor-pointer hover:shadow-md hover:scale-105",
        disabled && "opacity-50 cursor-not-allowed"
      )}
      onClick={() => isClickable && onClick(slot.id)}
    >
      <CardContent className="p-4 flex flex-col items-center justify-center h-24">
        <div className={cn("text-2xl font-bold", style.text)}>
          P{slot.number}
        </div>
        <div className={cn("text-xs font-medium mt-1", style.text)}>
          {style.label}
        </div>
      </CardContent>
    </Card>
  );
}
