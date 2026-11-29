import Tour from "../models/Tour.js"
import { HttpError, asyncHandler, assertId, escapeRegex, ok, pick } from "../utils/http.js"

const PAGE_SIZE = 8
const FIELDS = ["title", "city", "address", "distance", "photo", "desc", "price", "maxGroupSize", "featured"]

const toNumber = (value, fallback) => (Number.isFinite(Number(value)) ? Number(value) : fallback)

export const createTour = asyncHandler(async (req, res) => {
  ok(res, "Tour created", await Tour.create(pick(req.body, FIELDS)), 201)
})

export const updateTour = asyncHandler(async (req, res) => {
  assertId(req.params.id)
  const tour = await Tour.findByIdAndUpdate(req.params.id, { $set: pick(req.body, FIELDS) }, { new: true, runValidators: true })
  if (!tour) throw new HttpError(404, "Tour not found")
  ok(res, "Tour updated", tour)
})

export const deleteTour = asyncHandler(async (req, res) => {
  assertId(req.params.id)
  if (!(await Tour.findByIdAndDelete(req.params.id))) throw new HttpError(404, "Tour not found")
  ok(res, "Tour deleted")
})

export const getSingleTour = asyncHandler(async (req, res) => {
  assertId(req.params.id)
  const tour = await Tour.findById(req.params.id).populate("reviews")
  if (!tour) throw new HttpError(404, "Tour not found")
  ok(res, "Tour found", tour)
})

export const getAllTour = asyncHandler(async (req, res) => {
  const page = Math.max(0, Math.floor(toNumber(req.query.page, 0)))
  const tours = await Tour.find().populate("reviews").skip(page * PAGE_SIZE).limit(PAGE_SIZE)
  res.status(200).json({ success: true, count: tours.length, message: "Tours found", data: tours })
})

export const getTourBySearch = asyncHandler(async (req, res) => {
  const city = String(req.query.city || "").trim().slice(0, 50)
  const tours = await Tour.find({
    city: new RegExp(escapeRegex(city), "i"),
    distance: { $gte: toNumber(req.query.distance, 0) },
    maxGroupSize: { $gte: toNumber(req.query.maxGroupSize, 0) },
  }).populate("reviews")
  ok(res, "Tours found", tours)
})

export const getFeaturedTour = asyncHandler(async (req, res) => {
  ok(res, "Featured tours", await Tour.find({ featured: true }).populate("reviews").limit(PAGE_SIZE))
})

export const getTourCount = asyncHandler(async (req, res) => {
  ok(res, "Tour count", await Tour.estimatedDocumentCount())
})
