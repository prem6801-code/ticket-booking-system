import { InMemoryEventRepository } from "./repositories/InMemoryEventRepository.js";
import { InMemoryBookingRepository } from "./repositories/InMemoryBookingRepository.js";
import { EventService } from "./services/EventService.js";
import { BookingService } from "./services/BookingService.js";

const eventRepository = new InMemoryEventRepository();
const bookingRepository = new InMemoryBookingRepository();
export const eventService = new EventService(eventRepository);
export const bookingService = new BookingService(eventRepository, bookingRepository);
