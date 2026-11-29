import express from "express"
import { authenticate } from "../middleware/auth.js"
import { createReview } from "../controllers/reviewController.js"

const router = express.Router()

router.post("/:tourId", authenticate, createReview)

export default router
