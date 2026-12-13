export class Booking {
  constructor({ id, eventId, userId, seats, expiresAt }) {
    this.id = id;
    this.eventId = eventId;
    this.userId = userId;
    this.seatIds = seats.map((seat) => seat.id);
    this.seats = seats.map((seat) => ({ id: seat.id, number: seat.number, price: seat.price }));
    this.totalAmount = seats.reduce((sum, seat) => sum + seat.price, 0);
    this.status = "PENDING";
    this.createdAt = new Date().toISOString();
    this.expiresAt = expiresAt;
    this.paymentId = null;
  }
}
