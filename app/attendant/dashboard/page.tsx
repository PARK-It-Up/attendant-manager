// app/attendant/dashboard/page.tsx
"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LogOut, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";

// Feature components
import { SlotGrid } from "@/features/parking/components/slot-grid/SlotGrid";
import { DashboardStats } from "@/features/parking/components/DashboardStats";
import { PendingTab } from "@/features/parking/components/tabs/PendingTab";
import { ActiveTab } from "@/features/parking/components/tabs/ActiveTab";
import { CompletedTab } from "@/features/parking/components/tabs/CompletedTab";
import { OfflineAssignDialog } from "@/features/parking/components/dialogs/OfflineAssignDialog";

// Hooks
import { useParkingData } from "@/features/parking/api/queries";
import { getPendingBookings, getActiveBookings, getCompletedBookings } from "@/features/parking/utils/filters";

// Store
import { useAuthStore } from "@/store/authStore";

export default function AttendantDashboard() {
  const router = useRouter();
  const logout = useAuthStore((state) => state.logout);
  
  // Hardcoded location ID - in production, get from user profile or query params
  const locationId = 1;
  
  const { slots, bookings, isLoading, refetch } = useParkingData(locationId);

  // Dialog state
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<{ id: number; number: number } | null>(null);

  // Calculate tab counts
  const pendingCount = getPendingBookings(bookings, slots).length;
  const activeCount = getActiveBookings(bookings, slots).length;
  const completedCount = getCompletedBookings(bookings).length;

  const handleSlotClick = (slotId: number, status: string) => {
    if (status === "free") {
      const slot = slots.find((s) => s.id === slotId);
      if (slot) {
        setSelectedSlot({ id: slot.id, number: slot.number });
        setDialogOpen(true);
      }
    }
  };

  const handleLogout = () => {
    logout();
    router.push("/attendant/login");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Attendant Dashboard
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                Manage parking slots and bookings
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => refetch()}
                disabled={isLoading}
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={handleLogout}
              >
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <DashboardStats slots={slots} />

        {/* Two Column Layout */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Left Column: Slot Grid */}
          <Card>
            <CardHeader>
              <CardTitle>Parking Slots</CardTitle>
              <p className="text-sm text-muted-foreground">
                Click on a free slot to assign it to a walk-in customer
              </p>
            </CardHeader>
            <CardContent>
              <SlotGrid
                locationId={locationId}
                onSlotClick={handleSlotClick}
              />
            </CardContent>
          </Card>

          {/* Right Column: Bookings Tabs */}
          <Card>
            <CardHeader>
              <CardTitle>Bookings</CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="pending" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="pending" className="relative">
                    Pending
                    {pendingCount > 0 && (
                      <Badge
                        variant="secondary"
                        className="ml-2 px-2 py-0 text-xs"
                      >
                        {pendingCount}
                      </Badge>
                    )}
                  </TabsTrigger>
                  <TabsTrigger value="active" className="relative">
                    Active
                    {activeCount > 0 && (
                      <Badge
                        variant="secondary"
                        className="ml-2 px-2 py-0 text-xs"
                      >
                        {activeCount}
                      </Badge>
                    )}
                  </TabsTrigger>
                  <TabsTrigger value="completed" className="relative">
                    Completed
                    {completedCount > 0 && (
                      <Badge
                        variant="secondary"
                        className="ml-2 px-2 py-0 text-xs"
                      >
                        {completedCount}
                      </Badge>
                    )}
                  </TabsTrigger>
                </TabsList>

                <div className="mt-6">
                  <TabsContent value="pending" className="mt-0">
                    <PendingTab locationId={locationId} />
                  </TabsContent>

                  <TabsContent value="active" className="mt-0">
                    <ActiveTab locationId={locationId} />
                  </TabsContent>

                  <TabsContent value="completed" className="mt-0">
                    <CompletedTab locationId={locationId} />
                  </TabsContent>
                </div>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </main>

      {/* Offline Assignment Dialog */}
      {selectedSlot && (
        <OfflineAssignDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          slotId={selectedSlot.id}
          slotNumber={selectedSlot.number}
          locationId={locationId}
        />
      )}
    </div>
  );
}
