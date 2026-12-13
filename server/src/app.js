import express from "express";
import cors from "cors";
import eventRoutes from "./routes/eventRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { bookingService } from "./container.js";

const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" }));
app.use(express.json());

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api/events", eventRoutes);
app.use("/api/bookings", bookingRoutes);
app.use(errorHandler);

// Simple expiration poller. Business rules remain in BookingService.
const expirationTimer = setInterval(() => {
  bookingService.expirePendingBookings();
}, 5000);
expirationTimer.unref();

export default app;
