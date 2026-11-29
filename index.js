import express from "express"
import dotenv from "dotenv"
import mongoose from "mongoose"
import cors from "cors"
import cookieParser from "cookie-parser"
import { connectDB } from "./db.js"
import tourRoute from "./routes/tours.js"
import userRoute from "./routes/users.js"
import authRoute from "./routes/auth.js"
import reviewRoute from "./routes/reviews.js"
import bookingRoute from "./routes/booking.js"
import { errorHandler, notFound } from "./middleware/error.js"

dotenv.config()
mongoose.set("strictQuery", true)

const app = express()

// The login cookie needs credentials. CLIENT_URL (comma-separated) limits which
// sites may send it; unset reflects the caller's origin.
const origins = process.env.CLIENT_URL?.split(",").map((s) => s.trim())
app.use(cors({ origin: origins?.length ? origins : true, credentials: true }))
app.use(express.json({ limit: "100kb" }))
app.use(cookieParser())

app.get("/", (req, res) => res.send("API is working"))

// Connect (or reuse the connection) before handling API requests.
app.use("/api", async (req, res, next) => {
  try {
    await connectDB()
    next()
  } catch (err) {
    console.error("MongoDB connection failed", err.message)
    res.status(503).json({ success: false, message: "Database unavailable" })
  }
})

app.use("/api/v1/auth", authRoute)
app.use("/api/v1/tours", tourRoute)
app.use("/api/v1/users", userRoute)
app.use("/api/v1/review", reviewRoute)
app.use("/api/v1/booking", bookingRoute)
app.use(notFound)
app.use(errorHandler)

// Local development starts a server; on Vercel the exported app is used.
if (!process.env.VERCEL && process.env.NODE_ENV !== "test") {
  const port = process.env.PORT || 8000
  app.listen(port, () => console.log(`Server running on ${port}`))
}

export default app
