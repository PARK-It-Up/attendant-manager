// features/parking/components/dialogs/OfflineAssignDialog.tsx
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { useUpdateSlotStatus } from "../../api/mutations";

const formSchema = z.object({
  vehiclePlate: z
    .string()
    .min(1, "Vehicle plate is required")
    .min(3, "Plate number must be at least 3 characters")
    .max(15, "Plate number must be less than 15 characters")
    .regex(/^[A-Z0-9]+$/, "Plate must contain only uppercase letters and numbers"),
  customerName: z.string().optional(),
  phoneNumber: z
    .string()
    .regex(/^[0-9]{10}$/, "Phone number must be 10 digits")
    .optional()
    .or(z.literal("")),
});

type FormData = z.infer<typeof formSchema>;

interface OfflineAssignDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  slotId: number;
  slotNumber: number;
  locationId: number;
}

export function OfflineAssignDialog({
  open,
  onOpenChange,
  slotId,
  slotNumber,
  locationId,
}: OfflineAssignDialogProps) {
  const updateSlot = useUpdateSlotStatus(locationId);

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      vehiclePlate: "",
      customerName: "",
      phoneNumber: "",
    },
  });

  const onSubmit = async (data: FormData) => {
    try {
      await updateSlot.mutateAsync({
        slotId,
        status: "occupied",
      });
      
      // Close dialog and reset form
      onOpenChange(false);
      form.reset();
    } catch (error) {
      // Error handled by mutation
    }
  };

  const handleClose = () => {
    if (!updateSlot.isPending) {
      onOpenChange(false);
      form.reset();
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Assign Slot P{slotNumber}</DialogTitle>
          <DialogDescription>
            Manually assign this parking slot to a walk-in customer. Vehicle plate
            number is required.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="vehiclePlate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Vehicle Plate Number <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="DL01AB1234"
                      {...field}
                      onChange={(e) => {
                        field.onChange(e.target.value.toUpperCase());
                      }}
                      disabled={updateSlot.isPending}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="customerName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Customer Name (Optional)</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="John Doe"
                      {...field}
                      disabled={updateSlot.isPending}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="phoneNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone Number (Optional)</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="9876543210"
                      {...field}
                      disabled={updateSlot.isPending}
                      maxLength={10}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={handleClose}
                disabled={updateSlot.isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={updateSlot.isPending}>
                {updateSlot.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Assigning...
                  </>
                ) : (
                  "Assign Slot"
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
