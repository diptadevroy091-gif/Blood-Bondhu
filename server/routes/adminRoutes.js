
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const admin = require("../middleware/adminMiddleware");

const {
  getAdminOverview,
  getAllUsers,
  updateUserRole,
  updateUserStatus,
  getAllDonationRequests,
} = require("../controllers/adminController");

// Admin and Volunteer Dashboard Overview
router.get(
  "/overview",
  protect,
  (req, res, next) => {
    if (!["admin", "volunteer"].includes(req.user?.role)) {
      return res.status(403).json({
        success: false,
        message: "Access denied. Admin or Volunteer only.",
      });
    }

    next();
  },
  getAdminOverview
);

// Get All Users - Admin Only
router.get("/users", protect, admin, getAllUsers);

// Change User Role - Admin Only
router.patch("/users/:id/role", protect, admin, updateUserRole);

// Block / Unblock User - Admin Only
router.patch("/users/:id/status", protect, admin, updateUserStatus);

// Get All Donation Requests - Admin and Volunteer
router.get(
  "/donation-requests",
  protect,
  (req, res, next) => {
    if (!["admin", "volunteer"].includes(req.user?.role)) {
      return res.status(403).json({
        success: false,
        message: "Access denied. Admin or Volunteer only.",
      });
    }

    next();
  },
  getAllDonationRequests
);

module.exports = router;
