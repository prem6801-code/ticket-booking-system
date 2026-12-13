export class EventService {
  constructor(eventRepository) { this.eventRepository = eventRepository; }

  getEvents() {
    return this.eventRepository.findAll().map((event) => ({
      id: event.id,
      name: event.name,
      category: event.category,
      date: event.date,
      time: event.time,
      venue: event.venue,
      city: event.city,
      price: event.price,
      description: event.description,
      availableSeats: event.getAvailableSeats().length
    }));
  }

  getSeats(eventId) {
    const event = this.eventRepository.findById(eventId);
    if (!event) {
      const error = new Error("Event not found");
      error.statusCode = 404;
      throw error;
    }
    return event.seats.map((seat) => {
      if (seat.status === "LOCKED" && seat.lockExpiresAt <= Date.now()) {
        return { id: seat.id, number: seat.number, price: seat.price, status: "AVAILABLE" };
      }
      return { id: seat.id, number: seat.number, price: seat.price, status: seat.status };
    });
  }
}
