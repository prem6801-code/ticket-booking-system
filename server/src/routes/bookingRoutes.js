import { Router } from "express";
import { createBooking, confirmBooking, getBooking } from "../controllers/bookingController.js";

const router = Router();
router.post("/", createBooking);
router.post("/:bookingId/confirm", confirmBooking);
router.get("/:bookingId", getBooking);
export default router;
