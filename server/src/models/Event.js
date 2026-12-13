import { Seat } from "./Seat.js";

export class Event {
  constructor({ id, name, category, date, time, venue, city, price, description, seats }) {
    Object.assign(this, { id, name, category, date, time, venue, city, price, description });
    this.seats = seats.map((seat) => new Seat(seat));
  }

  getAvailableSeats() {
    const now = Date.now();
    return this.seats.filter((seat) =>
      seat.status === "AVAILABLE" ||
      (seat.status === "LOCKED" && seat.lockExpiresAt <= now)
    );
  }
}
