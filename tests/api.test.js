import { test } from "node:test"
import assert from "node:assert/strict"
import jwt from "jsonwebtoken"

process.env.NODE_ENV = "test"
process.env.JWT_SECRET_KEY = "test-secret"

const { default: app } = await import("../index.js")
const { requireAdmin, requireSelfOrAdmin } = await import("../middleware/auth.js")
const { validateRegistration } = await import("../controllers/authController.js")
const { validateBooking } = await import("../controllers/bookingController.js")

const server = app.listen(0)
const base = `http://localhost:${server.address().port}`
test.after(() => server.close())

const cookieFor = (id, role) => jwt.sign({ id, role }, "test-secret")

// Runs a chain of middleware and resolves with the error it passed on, if any.
const run = (chain, req) =>
  chain.reduce(
    (prev, mw) => prev.then((err) => err ?? new Promise((resolve) => mw(req, {}, (e) => resolve(e)))),
    Promise.resolve(undefined),
  )

test("only admins pass requireAdmin", async () => {
  assert.equal(await run(requireAdmin, { cookies: { accessToken: cookieFor("1", "admin") } }), undefined)
  assert.equal((await run(requireAdmin, { cookies: { accessToken: cookieFor("1", "user") } })).status, 403)
  assert.equal((await run(requireAdmin, { cookies: {} })).status, 401)
})

test("users reach only their own account", async () => {
  const own = { cookies: { accessToken: cookieFor("7", "user") }, params: { id: "7" } }
  const other = { cookies: { accessToken: cookieFor("7", "user") }, params: { id: "8" } }
  assert.equal(await run(requireSelfOrAdmin, own), undefined)
  assert.equal((await run(requireSelfOrAdmin, other)).status, 403)
})

test("a forged token is rejected", async () => {
  const forged = jwt.sign({ id: "1", role: "admin" }, "wrong-secret")
  assert.equal((await run(requireAdmin, { cookies: { accessToken: forged } })).status, 401)
})

test("registration and booking input is validated", () => {
  assert.equal(validateRegistration({ username: "sam", email: "sam@example.com", password: "longenough" }), null)
  assert.match(validateRegistration({ username: "sam", email: "bad", password: "longenough" }), /email/)

  const booking = { tourName: "Blue Mountains", fullName: "Sam Lee", guestSize: 2, phone: "0412 345 678", bookAt: "2027-01-10" }
  assert.equal(validateBooking(booking), null)
  assert.match(validateBooking({ ...booking, guestSize: 0 }), /Guest size/)
  assert.match(validateBooking({ ...booking, bookAt: "not a date" }), /date/)
})

test("unknown routes return a JSON 404", async () => {
  const res = await fetch(`${base}/nope`)
  assert.equal(res.status, 404)
  assert.equal((await res.json()).success, false)
})
