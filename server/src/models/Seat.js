export class Seat {
  constructor({ id, number, price, status = "AVAILABLE" }) {
    this.id = id;
    this.number = number;
    this.price = price;
    this.status = status;
    this.lockedBy = null;
    this.bookingId = null;
    this.lockExpiresAt = null;
  }
}
