import React from 'react';

const ROOM_COLORS = {
  'Room A': '#e0f2fe', // light blue
  'Room B': '#dcfce7', // light green
  'Room C': '#fee2e2', // light red
};

function formatTimeTo12h(value) {
  if (!value) return '';
  const [hh, mm] = value.split(':');
  const hour = Number(hh);
  const hour12 = ((hour + 11) % 12) + 1;
  const suffix = hour < 12 ? 'AM' : 'PM';
  return `${hour12}:${mm} ${suffix}`;
}

export default function BookingList({ bookings, search, onSearchChange }) {
  const filtered = bookings.filter((booking) => {
    if (!search.trim()) return true;
    const term = search.toLowerCase();
    return (
      booking.room.toLowerCase().includes(term) ||
      (booking.startDate && booking.startDate.toLowerCase().includes(term)) ||
      (booking.endDate && booking.endDate.toLowerCase().includes(term))
    );
  });

  return (
    <section className="card">
      <div className="list-header">
        <h2 className="card-title">Existing Bookings</h2>
        <input
          id="booking-search"
          type="text"
          placeholder="Search by room or date..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>

      {filtered.length === 0 ? (
        <p className="empty-state">
          {bookings.length === 0
            ? 'No bookings yet. Create one using the form.'
            : 'No bookings match your search.'}
        </p>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Room</th>
                <th>From</th>
                <th>To</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((booking) => (
                <tr
                  key={booking.id}
                  style={{
                    backgroundColor: ROOM_COLORS[booking.room] || 'white',
                  }}
                >
                  <td>
                    <span className="room-badge">{booking.room}</span>
                  </td>
                  <td>
                    {booking.startDate}{' '}
                    {formatTimeTo12h(booking.startTime)}
                  </td>
                  <td>
                    {booking.endDate}{' '}
                    {formatTimeTo12h(booking.endTime)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="booking-count">
        {filtered.length} booking{filtered.length !== 1 ? 's' : ''} shown
        {search.trim() ? ` (${bookings.length} total)` : ''}
      </p>
    </section>
  );
}
