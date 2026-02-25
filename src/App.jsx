import React, { useEffect, useState } from 'react';
import BookingForm from './components/BookingForm.jsx';
import BookingList from './components/BookingList.jsx';
import { findOverlap } from './utils/overlap.js';

const STORAGE_KEY = 'meeting-room-bookings';

/**
 * Convert HH:MM (24h) to a human-friendly 12-hour string for messages.
 */
function formatTime12h(value) {
  if (!value) return '';
  const [hh, mm] = value.split(':');
  const hour = Number(hh);
  const hour12 = ((hour + 11) % 12) + 1;
  const suffix = hour < 12 ? 'AM' : 'PM';
  return `${hour12}:${mm} ${suffix}`;
}

export default function App() {
  // Lazy initialisation – load from localStorage once, synchronously,
  // so the persist effect never overwrites saved data with [].
  const [bookings, setBookings] = useState(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.map((b) => {
          if (b.startDate && b.endDate) return b;
          if (b.date) return { ...b, startDate: b.date, endDate: b.date };
          return b;
        });
      }
    } catch {
      // ignore corrupt data
    }
    return [];
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [search, setSearch] = useState('');

  // Persist bookings whenever they change
  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
  }, [bookings]);

  // Auto-clear success message after 3 seconds
  useEffect(() => {
    if (!success) return;
    const timer = setTimeout(() => setSuccess(''), 3000);
    return () => clearTimeout(timer);
  }, [success]);

  const handleAddBooking = (booking) => {
    setError('');
    setSuccess('');

    // ── 1. Required-field check ──────────────────────────────────────
    if (
      !booking.startDate ||
      !booking.endDate ||
      !booking.startTime ||
      !booking.endTime
    ) {
      setError('Please fill in all fields (room, start date, end date, start time, end time).');
      return;
    }

    // ── 2. Date-range validation ─────────────────────────────────────
    if (booking.endDate < booking.startDate) {
      setError('End date cannot be before start date.');
      return;
    }

    // ── 3. Time-range validation (same-day bookings) ─────────────────
    const startTimestamp = new Date(
      `${booking.startDate}T${booking.startTime}:00`,
    ).getTime();
    const endTimestamp = new Date(
      `${booking.endDate}T${booking.endTime}:00`,
    ).getTime();

    if (Number.isNaN(startTimestamp) || Number.isNaN(endTimestamp)) {
      setError('Invalid date or time value.');
      return;
    }

    if (startTimestamp === endTimestamp) {
      setError('Start and end date/time cannot be the same. Please choose a different end time.');
      return;
    }

    if (startTimestamp > endTimestamp) {
      setError(
        'End date/time must be after start date/time. ' +
        'For same-day bookings, end time must be later than start time.',
      );
      return;
    }

    // ── 4. Overlap detection ─────────────────────────────────────────
    const conflict = findOverlap(booking, bookings);
    if (conflict) {
      const conflictFrom = `${conflict.startDate} ${formatTime12h(conflict.startTime)}`;
      const conflictTo = `${conflict.endDate} ${formatTime12h(conflict.endTime)}`;
      setError(
        `${booking.room} is already booked from ${conflictFrom} to ${conflictTo}. ` +
        `Your booking overlaps with this reservation. Please choose a different time or room.`,
      );
      return;
    }

    // ── 5. Add and sort ──────────────────────────────────────────────
    const next = [
      ...bookings,
      { ...booking, id: crypto.randomUUID() },
    ].sort((a, b) => {
      const aStart = new Date(`${a.startDate}T${a.startTime}:00`).getTime();
      const bStart = new Date(`${b.startDate}T${b.startTime}:00`).getTime();
      return aStart - bStart;
    });

    setBookings(next);
    setSuccess(
      `✓ ${booking.room} booked from ${booking.startDate} ${formatTime12h(booking.startTime)} ` +
      `to ${booking.endDate} ${formatTime12h(booking.endTime)}.`,
    );
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>Meeting Room Booking</h1>
        <p>Book rooms without overlapping reservations.</p>
      </header>

      <main className="layout">
        <BookingForm
          onAddBooking={handleAddBooking}
          error={error}
          success={success}
        />
        <BookingList
          bookings={bookings}
          search={search}
          onSearchChange={setSearch}
        />
      </main>
    </div>
  );
}
