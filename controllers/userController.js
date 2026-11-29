import User from "../models/User.js"
import { HttpError, asyncHandler, assertId, ok, pick } from "../utils/http.js"
import { hashPassword } from "./authController.js"

const EDITABLE = ["username", "email", "photo"]

export const updateUser = asyncHandler(async (req, res) => {
  assertId(req.params.id)
  const changes = pick(req.body, EDITABLE)
  if (req.body.password) {
    if (req.body.password.length < 8) throw new HttpError(400, "Password must be at least 8 characters")
    changes.password = await hashPassword(req.body.password)
  }
  const user = await User.findByIdAndUpdate(req.params.id, { $set: changes }, { new: true, runValidators: true }).select("-password")
  if (!user) throw new HttpError(404, "User not found")
  ok(res, "Profile updated", user)
})

export const deleteUser = asyncHandler(async (req, res) => {
  assertId(req.params.id)
  if (!(await User.findByIdAndDelete(req.params.id))) throw new HttpError(404, "User not found")
  ok(res, "Account deleted")
})

export const getSingleUser = asyncHandler(async (req, res) => {
  assertId(req.params.id)
  const user = await User.findById(req.params.id).select("-password")
  if (!user) throw new HttpError(404, "User not found")
  ok(res, "User found", user)
})

export const getAllUser = asyncHandler(async (req, res) => {
  ok(res, "Users found", await User.find().select("-password"))
})
