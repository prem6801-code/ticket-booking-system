import { Booking } from "../models/Booking.js";

const LOCK_DURATION_MS = 2 * 60 * 1000;

export class BookingService {
  constructor(eventRepository, bookingRepository) {
    this.eventRepository = eventRepository;
    this.bookingRepository = bookingRepository;
  }

  createBooking({ eventId, userId, seatIds }) {
    const event = this.eventRepository.findById(eventId);
    if (!event) throw this.error("Event not found", 404);
    if (typeof userId !== "string" || !userId.trim()) throw this.error("userId is required", 400);
    if (!Array.isArray(seatIds) || seatIds.length === 0) throw this.error("Select at least one seat", 400);
    if (new Set(seatIds).size !== seatIds.length) throw this.error("Duplicate seats are not allowed", 400);

    const seats = seatIds.map((id) => event.seats.find((seat) => seat.id === id));
    if (seats.some((seat) => !seat)) throw this.error("One or more seats are invalid", 400);

    const now = Date.now();
    const unavailable = seats.filter((seat) =>
      seat.status === "BOOKED" ||
      (seat.status === "LOCKED" && seat.lockExpiresAt > now)
    );
    if (unavailable.length) throw this.error("One or more selected seats are no longer available. Refresh and try again.", 409);

    // Validate the complete selection before changing any seat.
    const bookingId = `bk_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
    const expiresAt = now + LOCK_DURATION_MS;
    const booking = new Booking({ id: bookingId, eventId, userId: userId.trim(), seats, expiresAt });

    for (const seat of seats) {
      seat.status = "LOCKED";
      seat.lockedBy = booking.userId;
      seat.bookingId = booking.id;
      seat.lockExpiresAt = expiresAt;
    }
    return this.bookingRepository.save(booking);
  }

  confirmBooking(bookingId, userId) {
    const booking = this.bookingRepository.findById(bookingId);
    if (!booking) throw this.error("Booking not found", 404);
    if (booking.userId !== userId) throw this.error("This booking belongs to another user", 403);
    if (booking.status === "CONFIRMED") return booking;
    if (booking.status !== "PENDING") throw this.error(`Booking is ${booking.status.toLowerCase()}`, 409);
    if (booking.expiresAt <= Date.now()) {
      this.expireBooking(booking);
      throw this.error("Booking expired. Please select your seats again.", 409);
    }

    const event = this.eventRepository.findById(booking.eventId);
    const seats = booking.seatIds.map((id) => event.seats.find((seat) => seat.id === id));
    const valid = seats.length === booking.seatIds.length && seats.every((seat) =>
      seat && seat.status === "LOCKED" && seat.bookingId === booking.id
    );
    if (!valid) throw this.error("Seat lock is no longer valid", 409);

    // Simulated payment succeeds immediately. Replace this with a PaymentService/provider later.
    booking.status = "CONFIRMED";
    booking.paymentId = `pay_${Date.now().toString(36)}`;
    booking.confirmedAt = new Date().toISOString();
    for (const seat of seats) {
      seat.status = "BOOKED";
      seat.lockedBy = null;
      seat.lockExpiresAt = null;
    }
    return booking;
  }

  expireBooking(booking) {
    if (booking.status !== "PENDING") return booking;
    const event = this.eventRepository.findById(booking.eventId);
    if (event) {
      for (const seat of event.seats) {
        if (seat.bookingId === booking.id && seat.status === "LOCKED") {
          seat.status = "AVAILABLE";
          seat.lockedBy = null;
          seat.bookingId = null;
          seat.lockExpiresAt = null;
        }
      }
    }
    booking.status = "EXPIRED";
    booking.expiredAt = new Date().toISOString();
    return booking;
  }

  expirePendingBookings() {
    const now = Date.now();
    for (const booking of this.bookingRepository.findPending()) {
      if (booking.expiresAt <= now) this.expireBooking(booking);
    }
  }

  getBooking(bookingId, userId) {
    const booking = this.bookingRepository.findById(bookingId);
    if (!booking) throw this.error("Booking not found", 404);
    if (booking.userId !== userId) throw this.error("This booking belongs to another user", 403);
    if (booking.status === "PENDING" && booking.expiresAt <= Date.now()) this.expireBooking(booking);
    return booking;
  }

  error(message, statusCode) {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
  }
}
