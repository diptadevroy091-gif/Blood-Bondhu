
const User = require("../models/User");
const uploadImage = require("../utils/uploadImage");

// Get logged-in user's profile
exports.getMyProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");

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

    if (!name || !bloodGroup || !district || !upazila) {
      return res.status(400).json({
        success: false,
        message: "Name, blood group, district and upazila are required.",
      });
    }

    const allowedBloodGroups = [
      "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-",
    ];

    if (!allowedBloodGroups.includes(bloodGroup)) {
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

    // Upload a new avatar only when the user selects one
    if (req.file) {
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

    return res.status(500).json({
      success: false,
      message: error.message || "Profile update failed.",
    });
  }
};
