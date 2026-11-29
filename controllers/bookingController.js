import Booking from "../models/Booking.js"
import User from "../models/User.js"
import { HttpError, asyncHandler, assertId, ok, pick } from "../utils/http.js"

const FIELDS = ["tourName", "fullName", "guestSize", "phone", "bookAt"]

export const validateBooking = ({ tourName, fullName, guestSize, phone, bookAt }) => {
  if (!tourName || !fullName?.trim()) return "Tour and full name are required"
  if (!Number.isInteger(Number(guestSize)) || Number(guestSize) < 1) return "Guest size must be at least 1"
  if (!/^\+?[\d\s-]{6,20}$/.test(String(phone || ""))) return "Enter a valid phone number"
  if (Number.isNaN(Date.parse(bookAt))) return "Choose a valid date"
  return null
}

export const createBooking = asyncHandler(async (req, res) => {
  const problem = validateBooking(req.body)
  if (problem) throw new HttpError(400, problem)

  // The booking always belongs to the logged-in user, whatever the body says.
  const user = await User.findById(req.user.id).select("email").lean()
  if (!user) throw new HttpError(401, "Account not found")

  // The model stores phone as a number, so keep digits only.
  const phone = Number(String(req.body.phone).replace(/\D/g, ""))
  const booking = await Booking.create({ ...pick(req.body, FIELDS), phone, userId: req.user.id, useremail: user.email })
  ok(res, "Your tour is booked", booking, 201)
})

export const getBooking = asyncHandler(async (req, res) => {
  assertId(req.params.id)
  const booking = await Booking.findById(req.params.id)
  // Not found and not yours look the same, so ids cannot be probed.
  if (!booking || (booking.userId !== req.user.id && req.user.role !== "admin")) {
    throw new HttpError(404, "Booking not found")
  }
  ok(res, "Booking found", booking)
})

export const getAllBooking = asyncHandler(async (req, res) => {
  ok(res, "Bookings found", await Booking.find().sort({ createdAt: -1 }))
})
