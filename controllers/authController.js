import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import User from "../models/User.js"
import { HttpError, asyncHandler, escapeRegex, ok } from "../utils/http.js"

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const SESSION_DAYS = 15

export const hashPassword = (password) => bcrypt.hash(password, 10)

export const validateRegistration = ({ username, email, password }) => {
  if (!username?.trim()) return "Username is required"
  if (!EMAIL.test(email || "")) return "Enter a valid email"
  if (typeof password !== "string" || password.length < 8) return "Password must be at least 8 characters"
  return null
}

export const register = asyncHandler(async (req, res) => {
  const problem = validateRegistration(req.body)
  if (problem) throw new HttpError(400, problem)

  const { username, password, photo } = req.body
  // Role is never taken from the request: new accounts are always plain users.
  await User.create({ username: username.trim(), email: req.body.email.toLowerCase().trim(), password: await hashPassword(password), photo })
  ok(res, "Account created, please log in", undefined, 201)
})

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body
  if (!email || !password) throw new HttpError(400, "Email and password are required")

  // Case-insensitive so accounts created before emails were lower-cased still match.
  const user = await User.findOne({ email: new RegExp(`^${escapeRegex(email.trim())}$`, "i") })
  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw new HttpError(401, "Incorrect email or password")
  }

  const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET_KEY, { expiresIn: `${SESSION_DAYS}d` })
  const { password: _hash, role, ...data } = user.toObject()
  const production = process.env.NODE_ENV === "production"

  res
    .cookie("accessToken", token, {
      httpOnly: true,
      // Frontend and API are on different domains in production.
      secure: production,
      sameSite: production ? "none" : "lax",
      maxAge: SESSION_DAYS * 24 * 60 * 60 * 1000,
    })
    .status(200)
    .json({ success: true, message: "Logged in", token, data, role })
})
