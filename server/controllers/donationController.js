
const DonationRequest = require("../models/DonationRequest");

// Create Donation Request
exports.createDonationRequest = async (req, res) => {
  try {
    if (req.user.status !== "active") {
      return res.status(403).json({
        success: false,
        message: "Your account is not active.",
      });
    }

    const {
      recipientName,
      recipientDistrict,
      recipientUpazila,
      hospitalName,
      fullAddress,
      bloodGroup,
      donationDate,
      donationTime,
      requestMessage,
    } = req.body;

    if (
      !recipientName ||
      !recipientDistrict ||
      !recipientUpazila ||
      !hospitalName ||
      !fullAddress ||
      !bloodGroup ||
      !donationDate ||
      !donationTime ||
      !requestMessage
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields.",
      });
    }

    const request = await DonationRequest.create({
      requester: req.user._id,
      requesterName: req.user.name,
      requesterEmail: req.user.email,
      recipientName,
      recipientDistrict,
      recipientUpazila,
      hospitalName,
      fullAddress,
      bloodGroup,
      donationDate,
      donationTime,
      requestMessage,
      status: "pending",
    });

    res.status(201).json({
      success: true,
      message: "Donation request created successfully.",
      request,
    });
  } catch (error) {
    console.error("Create Donation Request Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create donation request.",
    });
  }
};

// Get Public Pending Requests
exports.getPublicDonationRequests = async (req, res) => {
  try {
    const { bloodGroup } = req.query;

    const filter = { status: "pending" };

    if (bloodGroup && bloodGroup !== "All") {
      filter.bloodGroup = bloodGroup;
    }

    const requests = await DonationRequest.find(filter)
      .sort({ createdAt: -1 })
      .select(
        "recipientName recipientDistrict recipientUpazila bloodGroup donationDate donationTime status createdAt"
      );

    res.status(200).json({
      success: true,
      total: requests.length,
      requests,
    });
  } catch (error) {
    console.error("Get Public Requests Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to load donation requests.",
    });
  }
};

// Get Single Request Details
exports.getDonationRequestDetails = async (req, res) => {
  try {
    const request = await DonationRequest.findById(req.params.id)
      .populate("requester", "name email avatar")
      .populate("donor", "name email avatar");

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Donation request not found.",
      });
    }

    res.status(200).json({
      success: true,
      request,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to load request details.",
    });
  }
};

// Get My Donation Requests + Requests Accepted by Me
exports.getMyDonationRequests = async (req, res) => {
  try {
    const requests = await DonationRequest.find({
      $or: [
        { requester: req.user._id },
        { donor: req.user._id },
      ],
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      total: requests.length,
      requests,
    });
  } catch (error) {
    console.error("Get My Donation Requests Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to load your donation requests.",
    });
  }
};

// Edit Donation Request
exports.updateDonationRequest = async (req, res) => {
  try {
    const request = await DonationRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Donation request not found.",
      });
    }

    const isAdmin = req.user.role === "admin";
    const isOwner =
      request.requester.toString() === req.user._id.toString();

    if (!isAdmin && !isOwner) {
      return res.status(403).json({
        success: false,
        message: "You cannot edit this request.",
      });
    }

    if (!isAdmin && request.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Only pending requests can be edited.",
      });
    }

    const allowedFields = [
      "recipientName",
      "recipientDistrict",
      "recipientUpazila",
      "hospitalName",
      "fullAddress",
      "bloodGroup",
      "donationDate",
      "donationTime",
      "requestMessage",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        request[field] = req.body[field];
      }
    });

    await request.save();

    res.status(200).json({
      success: true,
      message: "Donation request updated successfully.",
      request,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update donation request.",
    });
  }
};

// Delete Donation Request
exports.deleteDonationRequest = async (req, res) => {
  try {
    const request = await DonationRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Donation request not found.",
      });
    }

    const isAdmin = req.user.role === "admin";
    const isOwner =
      request.requester.toString() === req.user._id.toString();

    if (!isAdmin && !isOwner) {
      return res.status(403).json({
        success: false,
        message: "You cannot delete this request.",
      });
    }

    if (!isAdmin && request.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Only pending requests can be deleted.",
      });
    }

    await request.deleteOne();

    res.status(200).json({
      success: true,
      message: "Donation request deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete donation request.",
    });
  }
};

// Donate to a Request
exports.donateToRequest = async (req, res) => {
  try {
    if (req.user.role !== "donor") {
      return res.status(403).json({
        success: false,
        message: "Only donors can donate to a request.",
      });
    }

    const request = await DonationRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Donation request not found.",
      });
    }

    if (request.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "This request is no longer available.",
      });
    }

    if (request.requester.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: "You cannot donate to your own request.",
      });
    }

    request.donor = req.user._id;
    request.status = "inprogress";

    await request.save();

    res.status(200).json({
      success: true,
      message: "You have successfully responded to this request.",
      request,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to process donation.",
    });
  }
};

// Update Donation Status
exports.updateDonationStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "pending",
      "inprogress",
      "done",
      "canceled",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid donation status.",
      });
    }

    const request = await DonationRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Donation request not found.",
      });
    }

    const isAdmin = req.user.role === "admin";
    const isVolunteer = req.user.role === "volunteer";

    const isOwner =
      request.requester.toString() === req.user._id.toString();

    const isAssignedDonor =
      request.donor?.toString() === req.user._id.toString();

    if (isVolunteer) {
      request.status = status;
    } else if (isAdmin) {
      request.status = status;
    } else if (
      isOwner &&
      request.status === "inprogress" &&
      ["done", "canceled"].includes(status)
    ) {
      request.status = status;
    } else if (
      isAssignedDonor &&
      request.status === "inprogress" &&
      ["done", "canceled"].includes(status)
    ) {
      request.status = status;
    } else {
      return res.status(403).json({
        success: false,
        message: "You cannot change this request status.",
      });
    }

    await request.save();

    res.status(200).json({
      success: true,
      message: "Donation status updated successfully.",
      request,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update donation status.",
    });
  }
};
