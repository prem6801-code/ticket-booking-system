import { eventService } from "../container.js";

export const listEvents = (_req, res, next) => {
  try { res.json({ events: eventService.getEvents() }); } catch (error) { next(error); }
};

export const listSeats = (req, res, next) => {
  try { res.json({ seats: eventService.getSeats(req.params.eventId) }); } catch (error) { next(error); }
};
