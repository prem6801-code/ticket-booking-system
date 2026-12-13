export class InMemoryBookingRepository {
  constructor() { this.bookings = new Map(); }
  findById(id) { return this.bookings.get(id); }
  save(booking) { this.bookings.set(booking.id, booking); return booking; }
  findPending() { return [...this.bookings.values()].filter((booking) => booking.status === "PENDING"); }
}
