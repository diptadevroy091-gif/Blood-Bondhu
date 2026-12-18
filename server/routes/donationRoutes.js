
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  createDonationRequest,
  getPublicDonationRequests,
  getDonationRequestDetails,
  getMyDonationRequests,
  updateDonationRequest,
  deleteDonationRequest,
  donateToRequest,
  updateDonationStatus,
} = require("../controllers/donationController");

// Public: Anyone can see pending requests
router.get("/public", getPublicDonationRequests);

// Private: Create a donation request
router.post("/", protect, createDonationRequest);

// Private: Get my requests
router.get("/my-requests", protect, getMyDonationRequests);

// Private: View request details
router.get("/:id", protect, getDonationRequestDetails);

// Private: Edit request
router.patch("/:id", protect, updateDonationRequest);

// Private: Delete request
router.delete("/:id", protect, deleteDonationRequest);

// Private: Donate to a request
router.post("/:id/donate", protect, donateToRequest);

// Private: Update donation status
router.patch("/:id/status", protect, updateDonationStatus);

module.exports = router;
