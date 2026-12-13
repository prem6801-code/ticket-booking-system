import { bookingService } from "../container.js";

export const createBooking = (req, res, next) => {
  try {
    const booking = bookingService.createBooking(req.body);
    res.status(201).json({ booking });
  } catch (error) { next(error); }
};

export const confirmBooking = (req, res, next) => {
  try {
    const { userId } = req.body;
    const booking = bookingService.confirmBooking(req.params.bookingId, userId);
    res.json({ booking });
  } catch (error) { next(error); }
};

export const getBooking = (req, res, next) => {
  try {
    const booking = bookingService.getBooking(req.params.bookingId, req.query.userId);
    res.json({ booking });
  } catch (error) { next(error); }
};
