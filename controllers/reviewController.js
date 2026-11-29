import Tour from "../models/Tour.js"
import Review from "../models/Review.js"
import User from "../models/User.js"
import { HttpError, asyncHandler, assertId, ok } from "../utils/http.js"

export const createReview = asyncHandler(async (req, res) => {
  const { tourId } = req.params
  assertId(tourId)

  const rating = Number(req.body.rating)
  const reviewText = String(req.body.reviewText || "").trim()
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw new HttpError(400, "Rating must be 1 to 5")
  if (!reviewText) throw new HttpError(400, "Review text is required")
  if (!(await Tour.exists({ _id: tourId }))) throw new HttpError(404, "Tour not found")

  // The author name comes from the login, never from the request body.
  const user = await User.findById(req.user.id).select("username").lean()
  if (!user) throw new HttpError(401, "Account not found")

  const review = await Review.create({ productId: tourId, username: user.username, reviewText, rating })
  await Tour.findByIdAndUpdate(tourId, { $push: { reviews: review._id } })
  ok(res, "Review submitted", review, 201)
})
