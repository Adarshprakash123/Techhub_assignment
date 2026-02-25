// Utility: detect overlapping bookings for the same room across date+time ranges.
//
// Each booking has shape: { room, startDate, endDate, startTime, endTime }
// Dates are YYYY-MM-DD strings, times are HH:MM strings (24-hour).
//
// We combine date + time into a single timestamp for comparison:
//   start = startDate + startTime
//   end   = endDate   + endTime
//
// Two bookings overlap when:
//   newStart < existingEnd  AND  newEnd > existingStart

/**
 * Build a comparable timestamp from a date string and time string.
 * Returns milliseconds since epoch, or NaN if invalid.
 */

// dateStr = "2026-02-25"
// timeStr = "09:30"
function toTimestamp(dateStr, timeStr) {
  // new Date("2026-02-25T09:30:00")- international standard format that JavaScript understands.
  // Tue Feb 25 2026 09:30:00
  // 1761000600000- This number = milliseconds since Jan 1, 1970.(getTime)
  return new Date(`${dateStr}T${timeStr}:00`).getTime();
}

/**
 * Check if a new booking overlaps with a single existing booking.
 * Returns true if they conflict, false otherwise.
 */
// {
//   room: "Room A",
//   startDate: "2026-02-25",
//   endDate: "2026-02-25",
//   startTime: "09:00",
//   endTime: "10:00"
// }
export function isOverlapping(newBooking, existingBooking) {
  // Different room → no conflict possible
  if (newBooking.room !== existingBooking.room) return false;

  const newStart = toTimestamp(newBooking.startDate, newBooking.startTime);
  const newEnd = toTimestamp(newBooking.endDate, newBooking.endTime);
  const exStart = toTimestamp(existingBooking.startDate, existingBooking.startTime);
  const exEnd = toTimestamp(existingBooking.endDate, existingBooking.endTime);

  // Guard against invalid dates/times
  if ([newStart, newEnd, exStart, exEnd].some(Number.isNaN)) return false;

  // Standard interval overlap: newStart < existingEnd AND newEnd > existingStart
  return newStart < exEnd && newEnd > exStart;
}

/**
 * Find the FIRST conflicting booking from a list, or null if none.
 * Returning the conflicting booking lets the caller build a detailed error.
 */
export function findOverlap(newBooking, bookings) {
  return bookings.find((b) => isOverlapping(newBooking, b)) || null;
}

/**
 * Boolean convenience wrapper — true if any conflict exists.
 */
export function hasOverlap(newBooking, bookings) {
  return findOverlap(newBooking, bookings) !== null;
}
