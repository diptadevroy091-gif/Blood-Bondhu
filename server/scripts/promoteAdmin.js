
require("dotenv").config();

const mongoose = require("mongoose");
const User = require("../models/User");

const ADMIN_EMAIL = "diptadevroy98@gmail.com";

const promoteAdmin = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is missing from .env");
    }

    await mongoose.connect(process.env.MONGODB_URI);

    console.log("MongoDB Connected");

    const user = await User.findOne({
      email: ADMIN_EMAIL.toLowerCase(),
    });

    if (!user) {
      console.log("Admin account not found. Please check the email.");
      return;
    }

    user.role = "admin";
    user.status = "active";

    await user.save();

    console.log("================================");
    console.log("Admin account created successfully!");
    console.log("Name:", user.name);
    console.log("Email:", user.email);
    console.log("Role:", user.role);
    console.log("Status:", user.status);
    console.log("================================");
  } catch (error) {
    console.error("Admin Setup Error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

promoteAdmin();
