const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const { storyUpload } = require("../uploads/storyUploadMiddleware");
const {
  uploadStoryImages,
  generateStoryContent,
  createTravelStory,
  getMyStories,
  getStoryById,
  getPublicStoryById,
  updateStory,
  deleteStory,
  exportStoryVideo,
  downloadStoryVideo
} = require("../controllers/travelStoryController");

// ============================================================
// VELLORE DISCOVER — TRAVEL STORY ROUTES
// ============================================================

// 1. Upload personal images (1-10 images, max 10MB each)
router.post(
  "/upload-images",
  protect,
  storyUpload.array("images", 10),
  uploadStoryImages
);

// 2. Generate AI Story content (structured JSON)
router.post("/generate", protect, generateStoryContent);

// 3. Create & save story to MongoDB
router.post("/", protect, createTravelStory);

// 4. List logged-in user's saved travel stories
router.get("/my", protect, getMyStories);

// 5. Public story view (for shared links - no auth required)
router.get("/public/:storyId", getPublicStoryById);

// 6. Get single story by ID (owner only)
router.get("/:storyId", protect, getStoryById);

// 7. Update user's own story
router.put("/:storyId", protect, updateStory);

// 8. Delete user's own story
router.delete("/:storyId", protect, deleteStory);

// 9. Render & export MP4 vertical video
router.post("/:storyId/export", protect, exportStoryVideo);

// 10. Download or stream exported MP4 video
router.get("/download/:storyId", downloadStoryVideo);

module.exports = router;
