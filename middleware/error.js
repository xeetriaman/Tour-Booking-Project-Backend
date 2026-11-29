import { HttpError } from "../utils/http.js"

export const notFound = (req, res, next) => next(new HttpError(404, "Route not found"))

// One place turns errors into responses; internals never reach the client.
// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
  let status = err.status || 500
  let message = err.message

  if (err.name === "CastError") [status, message] = [400, err.path === "_id" ? "Invalid id" : `Invalid ${err.path}`]
  else if (err.name === "ValidationError") status = 400
  else if (err.code === 11000) [status, message] = [409, "An account with this email or username already exists"]
  else if (err.type === "entity.parse.failed") [status, message] = [400, "Request body is not valid JSON"]

  if (status >= 500) {
    console.error(err)
    message = "Something went wrong, please try again"
  }
  res.status(status).json({ success: false, message })
}
