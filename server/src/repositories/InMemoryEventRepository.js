import { Event } from "../models/Event.js";

const makeSeats = (eventId, count, price) =>
  Array.from({ length: count }, (_, index) => {
    const row = String.fromCharCode(65 + Math.floor(index / 8));
    const number = (index % 8) + 1;
    return { id: `${eventId}-${row}${number}`, number: `${row}${number}`, price };
  });

export class InMemoryEventRepository {
  constructor() {
    this.events = [
      new Event({
        id: "evt-concert",
        name: "The Midnight Echoes",
        category: "LIVE MUSIC",
        date: "2027-01-18",
        time: "7:30 PM",
        venue: "Jio World Garden",
        city: "Mumbai",
        price: 1499,
        description: "An unforgettable evening of live music and lights.",
        seats: makeSeats("evt-concert", 32, 1499)
      }),
      new Event({
        id: "evt-comedy",
        name: "Laugh Out Loud",
        category: "COMEDY",
        date: "2027-01-24",
        time: "6:00 PM",
        venue: "NCPA Experimental Theatre",
        city: "Mumbai",
        price: 799,
        description: "A night of sharp stand-up and big laughs.",
        seats: makeSeats("evt-comedy", 24, 799)
      }),
      new Event({
        id: "evt-tech",
        name: "Future of Tech Summit",
        category: "CONFERENCE",
        date: "2027-02-02",
        time: "10:00 AM",
        venue: "Jio Convention Centre",
        city: "Mumbai",
        price: 999,
        description: "Ideas, builders and the next wave of technology.",
        seats: makeSeats("evt-tech", 24, 999)
      })
    ];
  }

  findAll() { return this.events; }
  findById(id) { return this.events.find((event) => event.id === id); }
}
