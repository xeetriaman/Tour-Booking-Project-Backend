import express from "express"
import { requireAdmin } from "../middleware/auth.js"
import {
  createTour, deleteTour, getAllTour, getFeaturedTour, getSingleTour, getTourBySearch, getTourCount, updateTour,
} from "../controllers/tourController.js"

const router = express.Router()

router.get("/", getAllTour)
router.get("/search/getTourBySearch", getTourBySearch)
router.get("/search/getFeaturedTours", getFeaturedTour)
router.get("/search/getTourCount", getTourCount)
router.get("/:id", getSingleTour)
router.post("/", requireAdmin, createTour)
router.put("/:id", requireAdmin, updateTour)
router.delete("/:id", requireAdmin, deleteTour)

export default router
