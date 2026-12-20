
const User = require("../models/User");

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const MAX_SEARCH_LENGTH = 100;
const MAX_RESULTS = 100;

const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

exports.searchDonors = async (req, res) => {
  try {
    const { bloodGroup, district, upazila } = req.query;

    if (
      bloodGroup &&
      bloodGroup !== "All" &&
      !BLOOD_GROUPS.includes(bloodGroup)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid blood group.",
      });
    }

    const filters = { district, upazila };

    for (const [field, value] of Object.entries(filters)) {
      if (value !== undefined) {
        if (
          typeof value !== "string" ||
          !value.trim() ||
          value.trim().length > MAX_SEARCH_LENGTH
        ) {
          return res.status(400).json({
            success: false,
            message: `Invalid ${field} filter.`,
          });
        }
      }
    }

    const query = {
      role: "donor",
      status: "active",
    };

    if (bloodGroup && bloodGroup !== "All") {
      query.bloodGroup = bloodGroup;
    }

    if (district) {
      query.district = {
        $regex: `^${escapeRegex(district.trim())}$`,
        $options: "i",
      };
    }

    if (upazila) {
      query.upazila = {
        $regex: `^${escapeRegex(upazila.trim())}$`,
        $options: "i",
      };
    }

    const donors = await User.find(query)
      .select("name avatar bloodGroup district upazila")
      .sort({ name: 1 })
      .limit(MAX_RESULTS)
      .lean();

    return res.status(200).json({
      success: true,
      count: donors.length,
      donors,
    });
  } catch (error) {
    console.error("Donor Search Error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not search donors.",
    });
  }
};
