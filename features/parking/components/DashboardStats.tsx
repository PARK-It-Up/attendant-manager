// features/parking/components/DashboardStats.tsx
"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Car, CheckCircle, Clock, XCircle } from "lucide-react";
import { getSlotStats } from "../utils/filters";
import type { ParkingSlot } from "../types/parking";

interface DashboardStatsProps {
  slots: ParkingSlot[];
}

export function DashboardStats({ slots }: DashboardStatsProps) {
  const stats = getSlotStats(slots);

  const statItems = [
    {
      label: "Total Slots",
      value: stats.total,
      icon: Car,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
      borderColor: "border-blue-200",
    },
    {
      label: "Free",
      value: stats.free,
      icon: CheckCircle,
      color: "text-green-600",
      bgColor: "bg-green-50",
      borderColor: "border-green-200",
    },
    {
      label: "Reserved",
      value: stats.reserved,
      icon: Clock,
      color: "text-yellow-600",
      bgColor: "bg-yellow-50",
      borderColor: "border-yellow-200",
    },
    {
      label: "Occupied",
      value: stats.occupied,
      icon: XCircle,
      color: "text-red-600",
      bgColor: "bg-red-50",
      borderColor: "border-red-200",
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      {statItems.map((item) => (
        <Card key={item.label} className={`border-2 ${item.borderColor}`}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  {item.label}
                </p>
                <p className="text-2xl font-bold mt-1">{item.value}</p>
              </div>
              <div className={`rounded-full p-3 ${item.bgColor}`}>
                <item.icon className={`h-6 w-6 ${item.color}`} />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
