
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  createCheckoutSession,
  verifyFundingPayment,
  getAllFundings,
  getTotalFunding,
} = require("../controllers/fundingController");

// Create Stripe Checkout Session
router.post("/create-checkout-session", protect, createCheckoutSession);

// Verify successful payment
router.post("/verify-payment", protect, verifyFundingPayment);

// Get total funding amount only
router.get("/total", protect, getTotalFunding);

// Get all funding records
router.get("/", protect, getAllFundings);

module.exports = router;
