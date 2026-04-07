# Frontend Operator Guide

This guide is for booth attendants using the parking frontend.

## 1. Before Shift

1. Confirm your attendant account is active.
2. Confirm your account has an assigned parking location.
3. Keep your registered phone number and password ready.
4. Open the frontend in a modern browser (Chrome, Edge, or Firefox).

## 2. Login

1. Open the Login screen.
2. Enter your phone number.
3. Enter your password.
4. Click Sign In.
5. If login succeeds, you are redirected to Dashboard.

If login fails:
- Check phone/password.
- Ask admin to verify account status.
- Ask admin to verify assigned location.

## 3. Dashboard Overview

The Dashboard has 3 main areas:
- Vehicle Entry: Register incoming vehicles.
- Vehicle Exit: Process outgoing vehicles.
- Live Capacity: View zone availability in real time.

Occupancy Summary at the bottom shows total Capacity, Occupied, and Available slots.

## 4. Register Vehicle Entry

1. In Vehicle Entry, type the vehicle number.
2. Use Indian plate format like MH12AB1234 or BH01AB1234.
3. Watch the indicator:
- Valid Plate means you can proceed.
- Invalid Plate means correct the number first.
4. Click Register Entry.
5. On success, note the assigned zone and entry time shown on screen.

## 5. Process Vehicle Exit

1. In Vehicle Exit, type the vehicle number.
2. Suggestions appear after 3 characters.
3. Select a suggestion when available to avoid typing mistakes.
4. Verify Valid Plate indicator.
5. Click Process Exit.
6. On success, check zone, entry time, exit time, and duration.

## 6. Live Capacity

1. Live Capacity refreshes automatically every 5 seconds.
2. You can also click Refresh manually.
3. If a zone reaches 0 free slots, entry may fail with PARKING_FULL.

## 7. Side Navigation

Use the left menu:
- Dashboard: Entry, exit, and capacity.
- Exit History: Recent exits recorded on this browser.
- Active Users: Vehicles currently parked at your assigned location.

## 8. Common Messages and Meaning

- VEHICLE_ALREADY_INSIDE: Same vehicle already has an active entry.
- VEHICLE_NOT_FOUND: No active vehicle found for that number.
- PARKING_FULL: No slot is currently available.
- ATTENDANT_LOCATION_NOT_ASSIGNED: Contact admin to assign your location.
- Invalid car_number format: Enter a valid Indian number plate.

## 9. Good Operating Practice

1. Always verify the vehicle number before submitting.
2. Prefer suggestion click in Exit flow when possible.
3. Keep one browser tab for operations to preserve local Exit History.
4. If data looks stale, use Refresh before retrying.
5. Log out at the end of shift.
