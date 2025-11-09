const express = require("express");
const router = express.Router();
const {
  getPortfolios,
  getPortfolio,
  createPortfolio,
  updatePortfolio,
  deletePortfolio,
  getAllUsers,
  deleteUser,
  updateUser,
} = require("../controllers/portfolioController");
const { protect, adminOnly } = require("../middleware/authMiddleware");

// Portfolio routes (all require authentication)
router.route("/").get(protect, getPortfolios).post(protect, createPortfolio);

router
  .route("/:id")
  .get(protect, getPortfolio)
  .put(protect, updatePortfolio)
  .delete(protect, deletePortfolio);

// Admin-only routes for user management
router.get("/admin/users", protect, adminOnly, getAllUsers);
router.delete("/admin/users/:id", protect, adminOnly, deleteUser);
router.put("/admin/users/:id", protect, adminOnly, updateUser);

module.exports = router;
