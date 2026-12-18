
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  createCheckoutSession,
  verifyFundingPayment,
  getAllFundings,
} = require("../controllers/fundingController");

// Create Stripe Checkout Session
router.post("/create-checkout-session", protect, createCheckoutSession);

// Verify successful payment
router.post("/verify-payment", protect, verifyFundingPayment);

// Get all funding records
router.get("/", protect, getAllFundings);

module.exports = router;
