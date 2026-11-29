import express from "express"
import { requireAdmin, requireSelfOrAdmin } from "../middleware/auth.js"
import { deleteUser, getAllUser, getSingleUser, updateUser } from "../controllers/userController.js"

const router = express.Router()

router.get("/", requireAdmin, getAllUser)
router.get("/:id", requireSelfOrAdmin, getSingleUser)
router.put("/:id", requireSelfOrAdmin, updateUser)
router.delete("/:id", requireSelfOrAdmin, deleteUser)

export default router
