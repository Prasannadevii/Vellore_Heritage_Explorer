const multer = require("multer");

// ============================================================
// VELLORE DISCOVER — STORY IMAGE UPLOAD MIDDLEWARE
// Handles multiple personal photo uploads for Travel Stories
// Max 10 images, max 10MB each, strict type & magic byte checks
// ============================================================

const storage = multer.memoryStorage();

// Validate file type by MIME type
const fileFilter = (req, file, cb) => {
  const allowedMimeTypes = [
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp"
  ];

  if (allowedMimeTypes.includes(file.mimetype.toLowerCase())) {
    cb(null, true);
  } else {
    const error = new Error(
      "Invalid file type. Only JPG, PNG, and WEBP image files are allowed for travel stories."
    );
    error.code = "INVALID_FILE_TYPE";
    cb(error, false);
  }
};

const storyUpload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB max per image
    files: 10 // Max 10 images per batch
  },
  fileFilter: fileFilter
});

// Helper function to inspect file magic bytes for added security
function isValidImageBuffer(buffer) {
  if (!buffer || buffer.length < 12) return false;

  // JPEG check: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return true;
  }

  // PNG check: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return true;
  }

  // WebP check: starts with 'RIFF' and bytes 8-11 are 'WEBP'
  const riff = buffer.toString("ascii", 0, 4);
  const webp = buffer.toString("ascii", 8, 12);
  if (riff === "RIFF" && webp === "WEBP") {
    return true;
  }

  return false;
}

module.exports = {
  storyUpload,
  isValidImageBuffer
};
