import express from "express"
import { authenticate, requireAdmin } from "../middleware/auth.js"
import { createBooking, getAllBooking, getBooking } from "../controllers/bookingController.js"

const router = express.Router()

router.post("/", authenticate, createBooking)
router.get("/", requireAdmin, getAllBooking)
router.get("/:id", authenticate, getBooking)

export default router
