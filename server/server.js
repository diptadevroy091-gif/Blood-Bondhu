
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const multer = require("multer");
const path = require("path");

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const donationRoutes = require("./routes/donationRoutes");
const adminRoutes = require("./routes/adminRoutes");
const fundingRoutes = require("./routes/fundingRoutes");
const donorRoutes = require("./routes/donorRoutes");
const chatbotRoutes = require("./routes/chatbotRoutes");

const app = express();

// Allowed frontend origins
const allowedOrigins = [
  "https://blood-bondhu.vercel.app",
  "http://localhost:3000",
  ...(process.env.CLIENT_URL || "")
    .split(",")
    .map((url) => url.trim().replace(/\/$/, "")),
];

const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests without an Origin header (e.g. server-to-server)
    if (!origin) {
      return callback(null, true);
    }

    const normalizedOrigin = origin.replace(/\/$/, "");

    if (allowedOrigins.includes(normalizedOrigin)) {
      return callback(null, true);
    }

    console.error("CORS blocked origin:", origin);
    return callback(new Error("Not allowed by CORS"));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

app.use(cors(corsOptions));

app.use(express.json({ limit: "1mb" }));

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "BloodBondhu API is running",
  });
});

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Server is healthy",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/donation-requests", donationRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/fundings", fundingRoutes);
app.use("/api/donors", donorRoutes);
app.use("/api/chatbot", chatbotRoutes);

app.use((error, req, res, next) => {
  console.error(error.message);

  res.status(error instanceof multer.MulterError ? 400 : 500).json({
    success: false,
    message: error.message || "Something went wrong.",
  });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`BloodBondhu server running on port ${PORT}`);
    console.log("Allowed frontend origins:", allowedOrigins);
  });
};

startServer();
