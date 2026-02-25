import React, { useEffect, useMemo, useState } from 'react';

const ROOMS = ['Room A', 'Room B', 'Room C'];

function buildTimeOptions() {
  const options = [];
  for (let hour = 0; hour < 24; hour += 1) {
    for (const minute of [0, 30]) {
      const hh = hour.toString().padStart(2, '0');
      const mm = minute.toString().padStart(2, '0');
      const value = `${hh}:${mm}`;

      const hour12 = ((hour + 11) % 12) + 1;
      const suffix = hour < 12 ? 'AM' : 'PM';
      const label = `${hour12}:${mm} ${suffix}`;

      options.push({ value, label });
    }
  }
  return options;
}

export default function BookingForm({ onAddBooking, error, success }) {
  const TIME_OPTIONS = useMemo(() => buildTimeOptions(), []);

  const [room, setRoom] = useState(ROOMS[0]);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('09:30');

  // When startDate changes, auto-set endDate to match if endDate is empty
  // or earlier than startDate.
  useEffect(() => {
    if (startDate && (!endDate || endDate < startDate)) {
      setEndDate(startDate);
    }
  }, [startDate]);

  // When startTime changes AND both dates are the same day,
  // ensure endTime is strictly after startTime to prevent 11PM→11PM bug.
  useEffect(() => {
    if (startDate === endDate && endTime <= startTime) {
      const validOptions = TIME_OPTIONS.filter((opt) => opt.value > startTime);
      if (validOptions.length > 0) {
        setEndTime(validOptions[0].value);
      }
    }
  }, [startTime, startDate, endDate, endTime, TIME_OPTIONS]);

  // When dates are the same day, only show end-time slots after start time.
  // When end date is later, show all time slots.
  const filteredEndOptions = useMemo(() => {
    if (startDate && endDate && endDate > startDate) {
      return TIME_OPTIONS; // different day → any end time is valid
    }
    return TIME_OPTIONS.filter((opt) => opt.value > startTime);
  }, [startTime, startDate, endDate, TIME_OPTIONS]);

  const handleSubmit = (event) => {
    event.preventDefault();
    onAddBooking({ room, startDate, endDate, startTime, endTime });
  };

  const handleReset = () => {
    setRoom(ROOMS[0]);
    setStartDate('');
    setEndDate('');
    setStartTime('09:00');
    setEndTime('09:30');
  };

  // Get today in YYYY-MM-DD for the min attribute
  const today = new Date().toISOString().split('T')[0];

  return (
    <form className="card" onSubmit={handleSubmit} onReset={handleReset}>
      <h2 className="card-title">Create a Booking</h2>

      <div className="form-row">
        <label htmlFor="room">Room</label>
        <select
          id="room"
          value={room}
          onChange={(e) => setRoom(e.target.value)}
          required
        >
          {ROOMS.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </div>

      <div className="form-row">
        <label htmlFor="startDate">Start Date</label>
        <input
          id="startDate"
          type="date"
          value={startDate}
          min={today}
          onChange={(e) => setStartDate(e.target.value)}
          required
        />
      </div>

      <div className="form-row">
        <label htmlFor="endDate">End Date</label>
        <input
          id="endDate"
          type="date"
          value={endDate}
          min={startDate || today}
          onChange={(e) => setEndDate(e.target.value)}
          required
        />
      </div>

      <div className="form-row">
        <label htmlFor="startTime">Start Time</label>
        <select
          id="startTime"
          value={startTime}
          onChange={(e) => setStartTime(e.target.value)}
          required
        >
          {TIME_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <div className="form-row">
        <label htmlFor="endTime">End Time</label>
        <select
          id="endTime"
          value={endTime}
          onChange={(e) => setEndTime(e.target.value)}
          required
        >
          {filteredEndOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {error && <p className="error-text">{error}</p>}
      {success && <p className="success-text">{success}</p>}

      <div className="form-actions">
        <button type="submit">Book Room</button>
        <button type="reset" className="secondary">
          Reset
        </button>
      </div>
    </form>
  );
}
