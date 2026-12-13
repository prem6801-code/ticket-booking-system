import { Router } from "express";
import { listEvents, listSeats } from "../controllers/eventController.js";

const router = Router();
router.get("/", listEvents);
router.get("/:eventId/seats", listSeats);
export default router;
