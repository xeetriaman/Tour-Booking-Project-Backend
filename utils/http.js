import mongoose from "mongoose"

export class HttpError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

// Lets async controllers throw; the error handler sends the response.
export const asyncHandler = (fn) => (req, res, next) => fn(req, res, next).catch(next)

export const ok = (res, message, data, status = 200) =>
  res.status(status).json({ success: true, message, data })

// Copies only the listed keys that were actually sent (stops mass assignment).
export const pick = (source, keys) =>
  Object.fromEntries(keys.filter((k) => source?.[k] !== undefined).map((k) => [k, source[k]]))

// User text inside a RegExp must match literally, never as a pattern.
export const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

export const assertId = (id) => {
  if (!mongoose.isValidObjectId(id)) throw new HttpError(400, "Invalid id")
}

export const assertSelf = (req) => {
  if (req.params.id !== req.userId) throw new HttpError(403, "You can only change your own account")
}
