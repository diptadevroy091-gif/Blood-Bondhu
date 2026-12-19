const User = require("../models/User");

exports.searchDonors = async (req, res) => {
  try {
    const { bloodGroup, district, upazila } = req.query;

    const query = {
      role: "donor",
      status: "active",
    };

    if (bloodGroup) {
      query.bloodGroup = bloodGroup;
    }

    if (district) {
      query.district = { $regex: `^${district.trim()}$`, $options: "i" };
    }

    if (upazila) {
      query.upazila = { $regex: `^${upazila.trim()}$`, $options: "i" };
    }

    const donors = await User.find(query)
      .select("name avatar bloodGroup district upazila")
      .sort({ name: 1 })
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
