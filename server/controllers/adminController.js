
const User = require("../models/User");
const DonationRequest = require("../models/DonationRequest");
const Funding = require("../models/Funding");

// Admin Dashboard Overview
exports.getAdminOverview = async (req, res) => {
  try {
    const [
      totalUsers,
      totalDonors,
      totalVolunteers,
      totalAdmins,
      totalRequests,
      pendingRequests,
      inProgressRequests,
      completedRequests,
      canceledRequests,
      recentRequests,
      totalFunding,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: "donor" }),
      User.countDocuments({ role: "volunteer" }),
      User.countDocuments({ role: "admin" }),
      DonationRequest.countDocuments(),
      DonationRequest.countDocuments({ status: "pending" }),
      DonationRequest.countDocuments({ status: "inprogress" }),
      DonationRequest.countDocuments({ status: "done" }),
      DonationRequest.countDocuments({ status: "canceled" }),
      DonationRequest.find()
        .populate("requester", "name email avatar")
        .sort({ createdAt: -1 })
        .limit(5),
      Funding.aggregate([
        {
          $match: {
            paymentStatus: "paid",
          },
        },
        {
          $group: {
            _id: null,
            total: { $sum: "$amount" },
          },
        },
      ]),
    ]);

    res.status(200).json({
      success: true,
      overview: {
        totalUsers,
        totalDonors,
        totalVolunteers,
        totalAdmins,
        totalRequests,
        pendingRequests,
        inProgressRequests,
        completedRequests,
        canceledRequests,
        totalFunding: totalFunding[0]?.total || 0,
      },
      recentRequests,
    });
  } catch (error) {
    console.error("Admin Overview Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to load admin overview.",
    });
  }
};

// Get All Users
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select("-password")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      totalUsers: users.length,
      users,
    });
  } catch (error) {
    console.error("Get All Users Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch users.",
    });
  }
};

// Update User Role
exports.updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    const allowedRoles = ["donor", "volunteer", "admin"];

    if (!allowedRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user role.",
      });
    }

    if (req.user._id.toString() === id) {
      return res.status(400).json({
        success: false,
        message: "You cannot change your own role.",
      });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    user.role = role;
    await user.save();

    res.status(200).json({
      success: true,
      message: "User role updated successfully.",
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
      },
    });
  } catch (error) {
    console.error("Update User Role Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update user role.",
    });
  }
};

// Block / Unblock User
exports.updateUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const allowedStatuses = ["active", "blocked"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid account status.",
      });
    }

    if (req.user._id.toString() === id) {
      return res.status(400).json({
        success: false,
        message: "You cannot change your own account status.",
      });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    user.status = status;
    await user.save();

    res.status(200).json({
      success: true,
      message: `User ${status} successfully.`,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
      },
    });
  } catch (error) {
    console.error("Update User Status Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update user status.",
    });
  }
};

// Get All Donation Requests
exports.getAllDonationRequests = async (req, res) => {
  try {
    const requests = await DonationRequest.find()
      .populate("requester", "name email avatar role")
      .populate("donor", "name email avatar")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      totalRequests: requests.length,
      requests,
    });
  } catch (error) {
    console.error("Get All Donation Requests Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch donation requests.",
    });
  }
};
