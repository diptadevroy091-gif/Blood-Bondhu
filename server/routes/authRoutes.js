
const express = require("express");
const multer = require("multer");

const {
  registerUser,
} = require("../controllers/registerController");

const {
  loginUser,
} = require("../controllers/loginController");

const {
  getMyProfile,
  updateMyProfile,
} = require("../controllers/profileController");

const protect = require("../middleware/authMiddleware");

const router = express.Router();

const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter: (req, file, callback) => {
    if (file.mimetype.startsWith("image/")) {
      callback(null, true);
    } else {
      callback(new Error("Only image files are allowed."));
    }
  },
});

// Registration
router.post("/register", upload.single("avatar"), registerUser);

// Login
router.post("/login", loginUser);

// Get logged-in user's profile
router.get("/profile", protect, getMyProfile);

// Update logged-in user's profile
router.patch("/profile", protect, upload.single("avatar"), updateMyProfile);

module.exports = router;
