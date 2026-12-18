
const axios = require("axios");
const FormData = require("form-data");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const uploadImage = async (imageBuffer, mimeType = "image/jpeg") => {
  // প্রথমে ImageBB চেষ্টা করবে
  try {
    const formData = new FormData();
    formData.append("image", Buffer.from(imageBuffer).toString("base64"));

    const response = await axios.post(
      `https://api.imgbb.com/1/upload?key=${process.env.IMGBB_API_KEY}`,
      formData,
      { headers: formData.getHeaders(), timeout: 15000 }
    );

    console.log("ImageBB Upload Successful!");
    return response.data.data.url;

  } catch (error) {
    console.log("ImageBB unavailable. Saving image locally.");
    console.log(error.response?.data || error.message);
  }

  // ImageBB ব্যর্থ হলে Local Upload
  const uploadDirectory = path.join(__dirname, "..", "uploads");

  if (!fs.existsSync(uploadDirectory)) {
    fs.mkdirSync(uploadDirectory, { recursive: true });
  }

  const extensions = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "image/gif": ".gif",
  };

  const extension = extensions[mimeType] || ".jpg";
  const filename = `${crypto.randomUUID()}${extension}`;

  fs.writeFileSync(
    path.join(uploadDirectory, filename),
    imageBuffer
  );

  console.log("Local Image Upload Successful:", filename);

  return `http://localhost:5000/uploads/${filename}`;
};

module.exports = uploadImage;
