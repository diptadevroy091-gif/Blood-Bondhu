
const User = require("../models/User");
const uploadImage = require("../utils/uploadImage");

const ALLOWED_BLOOD_GROUPS = [
  "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-",
];

const MAX_FIELD_LENGTH = 100;

// Get logged-in user's profile
exports.getMyProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select("-password")
      .lean();

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    console.error("Get Profile Error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not load profile.",
    });
  }
};

// Update logged-in user's profile
exports.updateMyProfile = async (req, res) => {
  try {
    const { name, bloodGroup, district, upazila } = req.body;

    const fields = {
      name,
      district,
      upazila,
    };

    for (const [field, value] of Object.entries(fields)) {
      if (
        typeof value !== "string" ||
        !value.trim() ||
        value.trim().length > MAX_FIELD_LENGTH
      ) {
        return res.status(400).json({
          success: false,
          message: `Please provide a valid ${field}.`,
        });
      }
    }

    if (!ALLOWED_BLOOD_GROUPS.includes(bloodGroup)) {
      return res.status(400).json({
        success: false,
        message: "Invalid blood group.",
      });
    }

    const updateData = {
      name: name.trim(),
      bloodGroup,
      district: district.trim(),
      upazila: upazila.trim(),
    };

    // Upload avatar only when a new image is selected
    if (req.file) {
      if (!req.file.mimetype?.startsWith("image/")) {
        return res.status(400).json({
          success: false,
          message: "Please upload a valid image.",
        });
      }

      updateData.avatar = await uploadImage(req.file.buffer);
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updateData },
      {
        new: true,
        runValidators: true,
      }
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      user,
    });
  } catch (error) {
    console.error("Update Profile Error:", error);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: "Invalid profile information.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Profile update failed.",
    });
  }
};
