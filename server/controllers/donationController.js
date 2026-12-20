
const mongoose = require("mongoose");
const DonationRequest = require("../models/DonationRequest");

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const ALLOWED_STATUSES = [
  "pending",
  "inprogress",
  "done",
  "canceled",
];

const ALLOWED_FIELDS = [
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

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

const validateDonationData = (data, partial = false) => {
  const errors = [];

  const requiredFields = [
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

  requiredFields.forEach((field) => {
    if (
      (!partial || data[field] !== undefined) &&
      (data[field] === null ||
        data[field] === undefined ||
        String(data[field]).trim() === "")
    ) {
      errors.push(`${field} is required.`);
    }
  });

  if (
    data.bloodGroup !== undefined &&
    !BLOOD_GROUPS.includes(data.bloodGroup)
  ) {
    errors.push("Invalid blood group.");
  }

  if (data.donationDate !== undefined) {
    const date = new Date(data.donationDate);

    if (Number.isNaN(date.getTime())) {
      errors.push("Invalid donation date.");
    } else {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const selectedDate = new Date(date);
      selectedDate.setHours(0, 0, 0, 0);

      if (selectedDate < today) {
        errors.push("Donation date cannot be in the past.");
      }
    }
  }

  return errors;
};

// Create Donation Request
exports.createDonationRequest = async (req, res) => {
  try {
    if (req.user.status !== "active") {
      return res.status(403).json({
        success: false,
        message: "Your account is not active.",
      });
    }

    const validationErrors = validateDonationData(req.body);

    if (validationErrors.length > 0) {
      return res.status(400).json({
        success: false,
        message: validationErrors[0],
        errors: validationErrors,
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

    const request = await DonationRequest.create({
      requester: req.user._id,
      requesterName: req.user.name,
      requesterEmail: req.user.email,
      recipientName: recipientName.trim(),
      recipientDistrict: recipientDistrict.trim(),
      recipientUpazila: recipientUpazila.trim(),
      hospitalName: hospitalName.trim(),
      fullAddress: fullAddress.trim(),
      bloodGroup,
      donationDate,
      donationTime: donationTime.trim(),
      requestMessage: requestMessage.trim(),
      status: "pending",
    });

    return res.status(201).json({
      success: true,
      message: "Donation request created successfully.",
      request,
    });
  } catch (error) {
    console.error("Create Donation Request Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create donation request.",
    });
  }
};

// Get Public Pending Requests
exports.getPublicDonationRequests = async (req, res) => {
  try {
    const { bloodGroup } = req.query;

    if (
      bloodGroup &&
      bloodGroup !== "All" &&
      !BLOOD_GROUPS.includes(bloodGroup)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid blood group filter.",
      });
    }

    const filter = { status: "pending" };

    if (bloodGroup && bloodGroup !== "All") {
      filter.bloodGroup = bloodGroup;
    }

    const requests = await DonationRequest.find(filter)
      .sort({ createdAt: -1 })
      .select(
        "recipientName recipientDistrict recipientUpazila bloodGroup donationDate donationTime status createdAt"
      )
      .lean();

    return res.status(200).json({
      success: true,
      total: requests.length,
      requests,
    });
  } catch (error) {
    console.error("Get Public Requests Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to load donation requests.",
    });
  }
};

// Get Single Request Details
exports.getDonationRequestDetails = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid donation request ID.",
      });
    }

    const request = await DonationRequest.findById(req.params.id)
      .populate("requester", "name email avatar")
      .populate("donor", "name email avatar");

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Donation request not found.",
      });
    }

    return res.status(200).json({
      success: true,
      request,
    });
  } catch (error) {
    console.error("Get Request Details Error:", error);

    return res.status(500).json({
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

    return res.status(200).json({
      success: true,
      total: requests.length,
      requests,
    });
  } catch (error) {
    console.error("Get My Donation Requests Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to load your donation requests.",
    });
  }
};

// Edit Donation Request
exports.updateDonationRequest = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid donation request ID.",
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

    const updateData = {};

    ALLOWED_FIELDS.forEach((field) => {
      if (req.body[field] !== undefined) {
        updateData[field] =
          typeof req.body[field] === "string"
            ? req.body[field].trim()
            : req.body[field];
      }
    });

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update.",
      });
    }

    const validationErrors = validateDonationData(
      updateData,
      true
    );

    if (validationErrors.length > 0) {
      return res.status(400).json({
        success: false,
        message: validationErrors[0],
        errors: validationErrors,
      });
    }

    Object.assign(request, updateData);

    await request.save();

    return res.status(200).json({
      success: true,
      message: "Donation request updated successfully.",
      request,
    });
  } catch (error) {
    console.error("Update Donation Request Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update donation request.",
    });
  }
};

// Delete Donation Request
exports.deleteDonationRequest = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid donation request ID.",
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

    return res.status(200).json({
      success: true,
      message: "Donation request deleted successfully.",
    });
  } catch (error) {
    console.error("Delete Donation Request Error:", error);

    return res.status(500).json({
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

    if (req.user.status !== "active") {
      return res.status(403).json({
        success: false,
        message: "Your account is not active.",
      });
    }

    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid donation request ID.",
      });
    }

    const request = await DonationRequest.findOneAndUpdate(
      {
        _id: req.params.id,
        status: "pending",
        requester: { $ne: req.user._id },
        donor: null,
      },
      {
        $set: {
          donor: req.user._id,
          status: "inprogress",
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!request) {
      const existingRequest = await DonationRequest.findById(
        req.params.id
      );

      if (!existingRequest) {
        return res.status(404).json({
          success: false,
          message: "Donation request not found.",
        });
      }

      if (
        existingRequest.requester.toString() ===
        req.user._id.toString()
      ) {
        return res.status(400).json({
          success: false,
          message: "You cannot donate to your own request.",
        });
      }

      return res.status(400).json({
        success: false,
        message: "This request is no longer available.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "You have successfully responded to this request.",
      request,
    });
  } catch (error) {
    console.error("Donate To Request Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to process donation.",
    });
  }
};

// Update Donation Status
exports.updateDonationStatus = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid donation request ID.",
      });
    }

    const { status } = req.body;

    if (!ALLOWED_STATUSES.includes(status)) {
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

    if (isVolunteer || isAdmin) {
      request.status = status;
    } else if (
      (isOwner || isAssignedDonor) &&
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

    return res.status(200).json({
      success: true,
      message: "Donation status updated successfully.",
      request,
    });
  } catch (error) {
    console.error("Update Donation Status Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update donation status.",
    });
  }
};
