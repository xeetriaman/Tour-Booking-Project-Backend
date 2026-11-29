import jwt from "jsonwebtoken"
import { HttpError } from "../utils/http.js"

// Reads the login cookie and sets req.user = { id, role }.
export const authenticate = (req, res, next) => {
  const token = req.cookies?.accessToken
  if (!token) return next(new HttpError(401, "Please log in"))
  try {
    const { id, role } = jwt.verify(token, process.env.JWT_SECRET_KEY)
    req.user = { id, role }
    next()
  } catch {
    next(new HttpError(401, "Session expired, please log in again"))
  }
}

export const requireAdmin = [
  authenticate,
  (req, res, next) => next(req.user.role === "admin" ? undefined : new HttpError(403, "Admins only")),
]

// The account owner or an admin.
export const requireSelfOrAdmin = [
  authenticate,
  (req, res, next) =>
    next(req.user.id === req.params.id || req.user.role === "admin" ? undefined : new HttpError(403, "You can only access your own account")),
]
