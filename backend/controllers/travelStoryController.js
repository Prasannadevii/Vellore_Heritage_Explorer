const path = require("path");
const fs = require("fs");
const TravelStory = require("../models/TravelStory");
const Place = require("../models/Place");
const cloudinary = require("../config/cloudinary");
const { isValidImageBuffer } = require("../uploads/storyUploadMiddleware");
const { renderStoryToMP4, EXPORTS_DIR } = require("../utils/videoRenderer");

// ============================================================
// CLOUDINARY / LOCAL FALLBACK UPLOAD HELPER FOR STORY IMAGES
// Uses Cloudinary when configured, otherwise saves validated
// images locally in backend/uploads/story_images
// ============================================================

const LOCAL_STORY_IMAGES_DIR = path.join(__dirname, "../uploads/story_images");

const isCloudinaryConfigured = () => {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
};

const getExtFromBuffer = (buffer, originalName) => {
  if (buffer && buffer.length >= 4) {
    if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return ".jpg";
    if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) return ".png";
    if (
      buffer.length >= 12 &&
      buffer[0] === 0x52 && buffer[1] === 0x49 && buffer[2] === 0x46 && buffer[3] === 0x46 &&
      buffer[8] === 0x57 && buffer[9] === 0x45 && buffer[10] === 0x42 && buffer[11] === 0x50
    ) {
      return ".webp";
    }
  }
  const ext = path.extname(originalName || "").toLowerCase();
  return [".jpg", ".jpeg", ".png", ".webp"].includes(ext) ? ext : ".jpg";
};

const saveStoryImageLocally = (file, req) => {
  if (!fs.existsSync(LOCAL_STORY_IMAGES_DIR)) {
    fs.mkdirSync(LOCAL_STORY_IMAGES_DIR, { recursive: true });
  }
  const ext = getExtFromBuffer(file.buffer, file.originalname);
  const safeName = `story_${Date.now()}_${Math.random().toString(36).slice(2, 10)}${ext}`;
  const fullPath = path.join(LOCAL_STORY_IMAGES_DIR, safeName);
  fs.writeFileSync(fullPath, file.buffer);
  const baseUrl = `${req.protocol}://${req.get("host")}`;
  return {
    url: `${baseUrl}/uploads/story_images/${safeName}`,
    publicId: `local/${safeName}`,
    originalName: file.originalname,
    sourceType: "personal"
  };
};

const uploadStoryImageToCloudinary = (file) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "vellore-discover/travel-stories",
        resource_type: "image"
      },
      (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve(result);
        }
      }
    );
    uploadStream.end(file.buffer);
  });
};

// ============================================================
// 1. UPLOAD PERSONAL STORY IMAGES
// Accepts multiple files (1-10), uploads to Cloudinary
// ============================================================

const uploadStoryImages = async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No image files were uploaded. Please select at least one image."
      });
    }

    if (req.files.length > 10) {
      return res.status(400).json({
        success: false,
        message: "You can upload a maximum of 10 images at once."
      });
    }

    // Validate magic bytes for each file
    for (const file of req.files) {
      if (!isValidImageBuffer(file.buffer)) {
        return res.status(400).json({
          success: false,
          message: `The file '${file.originalname}' is not a valid image format (corrupted or unrecognized JPEG/PNG/WebP).`
        });
      }
    }

    // Upload files to Cloudinary if configured; otherwise save locally so uploads work without Cloudinary keys
    const useCloudinary = isCloudinaryConfigured();
    const uploadPromises = req.files.map(async (file) => {
      if (useCloudinary) {
        const result = await uploadStoryImageToCloudinary(file);
        return {
          url: result.secure_url,
          publicId: result.public_id,
          originalName: file.originalname,
          sourceType: "personal",
          width: result.width,
          height: result.height
        };
      }
      return saveStoryImageLocally(file, req);
    });

    const uploadedImages = await Promise.all(uploadPromises);

    return res.status(200).json({
      success: true,
      storage: useCloudinary ? "cloudinary" : "local",
      message: `Successfully uploaded ${uploadedImages.length} image(s).`,
      data: uploadedImages
    });
  } catch (error) {
    console.error("Story image upload error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to upload story images. Please try again.",
      error: error.message
    });
  }
};

// ============================================================
// 2. CONTEXTUAL AI NARRATIVE GENERATOR (INTELLIGENT FALLBACK)
// Generates accurate, verified, and captivating captions
// ============================================================

function generateContextualStory({ placeData, images, userPrompt }) {
  const placeName = placeData ? placeData.placeName : "Vellore Heritage";
  const locality = placeData && placeData.locality ? placeData.locality : "Vellore";
  const category = placeData && placeData.category ? placeData.category : "Discovery";
  const whatIsIt = placeData && placeData.whatIsIt ? placeData.whatIsIt : "";
  const significance = placeData && placeData.primaryPurposeOrSignificance ? placeData.primaryPurposeOrSignificance : "";

  // Dynamic titles based on category/place
  let title = `A Journey Through ${placeName}`;
  let theme = "heritage";

  if (category.toLowerCase().includes("temple")) {
    title = `Sacred Trails: Exploring ${placeName}`;
    theme = "temple";
  } else if (category.toLowerCase().includes("hill") || category.toLowerCase().includes("waterfall") || category.toLowerCase().includes("nature")) {
    title = `Nature's Serenade: ${placeName}`;
    theme = "nature";
  } else if (category.toLowerCase().includes("fort") || category.toLowerCase().includes("palace")) {
    title = `Chronicles of Stone: ${placeName}`;
    theme = "heritage";
  } else if (!placeData) {
    title = userPrompt ? `Travel Memories: ${userPrompt.slice(0, 40)}` : "Memories of Vellore";
    theme = "colorful";
  }

  // Introduction
  let introduction = `Embark on an unforgettable exploration of ${placeName} in ${locality}. Each photograph captures a unique chapter of discovery, heritage, and timeless memories.`;
  if (whatIsIt) {
    introduction = `Discover ${placeName} — ${whatIsIt}. Situated in ${locality}, every vista unfolds a timeless narrative of beauty and history.`;
  }

  // Progressive captions for each image
  const captions = images.map((img, idx) => {
    const isPersonal = img.sourceType === "personal";
    const total = images.length;

    if (idx === 0) {
      return isPersonal
        ? `Arriving at ${placeName} — stepping into the journey with excitement and wonder.`
        : `An establishing view of ${placeName}, welcoming visitors to explore its storied grounds.`;
    } else if (idx === total - 1) {
      return isPersonal
        ? `A cherished personal keepsake from an unforgettable expedition in ${locality}.`
        : `Reflecting upon the enduring beauty and panoramic grandeur of ${placeName}.`;
    } else if (idx === 1) {
      return isPersonal
        ? `Capturing special moments amidst the historic pathways and scenic backdrop.`
        : (significance ? `Taking in the historic prominence: ${significance.slice(0, 110)}...` : `Admiring the unique architectural contours and craftsmanship.`);
    } else if (idx === 2) {
      return isPersonal
        ? `Pausing to absorb the atmosphere, culture, and vibrant spirit of the surroundings.`
        : `Observing the subtle details and distinctive character that make ${placeName} memorable.`;
    } else {
      return isPersonal
        ? `Unscripted travel impressions that make every adventure truly our own.`
        : `Another perspective highlighting the timeless harmony between nature and heritage.`;
    }
  });

  const closingMessage = `Every journey leaves an imprint on the soul. ${placeName} remains etched in memory as a testament to the wonders of Vellore.`;

  return {
    title,
    introduction,
    captions,
    suggestedOrder: images.map((_, i) => i),
    closingMessage,
    suggestedTheme: theme
  };
}

// ============================================================
// 3. GENERATE STORY CONTENT (AI / GEMINI WITH ROBUST FALLBACK)
// ============================================================

const generateStoryContent = async (req, res) => {
  try {
    const { images, placeId, userPrompt } = req.body;

    if (!images || !Array.isArray(images) || images.length < 3 || images.length > 10) {
      return res.status(400).json({
        success: false,
        message: "You must provide between 3 and 10 images to generate a travel story."
      });
    }

    // Fetch place details if placeId or place ObjectId is provided
    let placeData = null;
    if (placeId) {
      placeData = await Place.findOne({
        $or: [{ placeId: placeId }, { _id: placeId.match(/^[0-9a-fA-F]{24}$/) ? placeId : null }]
      });
    } else {
      // Check if any of the official images reference a place
      const firstOfficial = images.find((img) => img.placeId);
      if (firstOfficial) {
        placeData = await Place.findOne({ placeId: firstOfficial.placeId });
      }
    }

    // If GEMINI_API_KEY is configured in .env, attempt structured generation
    if (process.env.GEMINI_API_KEY) {
      try {
        const placeContext = placeData
          ? `Destination: ${placeData.placeName}, Locality: ${placeData.locality || "Vellore"}, Category: ${placeData.category || "General"}, Description: ${placeData.description || ""}, What is it: ${placeData.whatIsIt || ""}, Significance: ${placeData.primaryPurposeOrSignificance || ""}`
          : `Destination: Vellore, Tamil Nadu. General travel discovery story.`;

        const promptText = `
You are a master travel storyteller for Vellore Discover.
Generate an engaging, structured travel story for ${images.length} photos based on the following verified facts:
${placeContext}
User Note: ${userPrompt || "Focus on memorable discovery and authentic travel emotions."}

Images provided:
${images
  .map(
    (img, i) =>
      `Image ${i + 1}: ${img.sourceType === "official" ? "Official historical photo" : "Personal traveler photograph"} (Caption hint: ${img.originalName || "photo"})`
  )
  .join("\n")}

Respond ONLY with valid JSON in this exact structure without markdown backticks:
{
  "title": "A compelling 4 to 8 word story title",
  "introduction": "A 1 to 2 sentence engaging introduction",
  "captions": [
    "Engaging caption for Image 1 (1 to 2 sentences)",
    "Engaging caption for Image 2 (1 to 2 sentences)",
    ...one caption per image in order...
  ],
  "suggestedOrder": [0, 1, 2, ...],
  "closingMessage": "An inspiring 1 to 2 sentence closing thought",
  "suggestedTheme": "heritage"
}
Themes available: "heritage", "nature", "temple", "colorful", "minimal".
`;

        const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`;
        const response = await fetch(geminiUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: promptText }] }]
          })
        });

        if (response.ok) {
          const geminiResult = await response.json();
          const rawText =
            geminiResult.candidates?.[0]?.content?.parts?.[0]?.text || "";
          const cleanedText = rawText.replace(/```json/gi, "").replace(/```/g, "").trim();

          const parsed = JSON.parse(cleanedText);
          if (
            parsed.title &&
            Array.isArray(parsed.captions) &&
            parsed.captions.length === images.length
          ) {
            return res.status(200).json({
              success: true,
              data: {
                title: parsed.title,
                introduction: parsed.introduction || "",
                captions: parsed.captions,
                suggestedOrder: parsed.suggestedOrder || images.map((_, i) => i),
                closingMessage: parsed.closingMessage || "",
                suggestedTheme: parsed.suggestedTheme || "heritage",
                aiSource: "gemini"
              }
            });
          }
        }
      } catch (aiError) {
        console.warn("Gemini AI API call failed, falling back to contextual generator:", aiError.message);
      }
    }

    // Contextual generator fallback
    const storyOutput = generateContextualStory({ placeData, images, userPrompt });
    return res.status(200).json({
      success: true,
      data: {
        ...storyOutput,
        aiSource: "contextual_engine"
      }
    });
  } catch (error) {
    console.error("Story generation error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to generate story content.",
      error: error.message
    });
  }
};

// ============================================================
// 4. SAVE A TRAVEL STORY
// Validates 3-10 images and authenticates official gallery URLs
// ============================================================

const createTravelStory = async (req, res) => {
  try {
    const userId = req.user.userId;
    const {
      title,
      introduction,
      closingMessage,
      theme,
      transition,
      slideDuration,
      places,
      images,
      status
    } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: "Story title is required."
      });
    }

    if (!images || !Array.isArray(images) || images.length < 3 || images.length > 10) {
      return res.status(400).json({
        success: false,
        message: "A travel story must contain between 3 and 10 images."
      });
    }

    // ========================================================
    // CRITICAL SECURITY VALIDATION: OFFICIAL GALLERY IMAGES
    // Verify that every image marked 'official' truly belongs
    // to the official place's images array in the database.
    // ========================================================
    const officialImages = images.filter((img) => img.sourceType === "official");
    for (const officialImg of officialImages) {
      if (!officialImg.placeId && !officialImg.place) {
        return res.status(400).json({
          success: false,
          message: `Official gallery image '${officialImg.url}' lacks an associated placeId.`
        });
      }

      const placeRecord = await Place.findOne({
        $or: [
          { placeId: officialImg.placeId },
          { _id: officialImg.place && officialImg.place.toString().match(/^[0-9a-fA-F]{24}$/) ? officialImg.place : null }
        ]
      });

      if (!placeRecord) {
        return res.status(400).json({
          success: false,
          message: `Security validation failed: Place '${officialImg.placeId || officialImg.place}' does not exist.`
        });
      }

      // Check that the URL is actually in the verified official images of this Place
      const isOfficialImage = (placeRecord.images || []).includes(officialImg.url);
      if (!isOfficialImage) {
        return res.status(400).json({
          success: false,
          message: `Security violation: Image '${officialImg.url}' is not a verified official image for place '${placeRecord.placeName}'.`
        });
      }
    }

    // Prepare validated image array with sequential order
    const orderedImages = images.map((img, idx) => ({
      sourceType: img.sourceType === "official" ? "official" : "personal",
      url: img.url.trim(),
      place: img.place || null,
      placeId: img.placeId || "",
      originalName: img.originalName || `photo_${idx + 1}`,
      order: typeof img.order === "number" ? img.order : idx,
      caption: (img.caption || "").trim().slice(0, 300),
      altText: (img.altText || "").trim()
    }));

    const story = await TravelStory.create({
      user: userId,
      title: title.trim(),
      introduction: (introduction || "").trim(),
      closingMessage: (closingMessage || "").trim(),
      theme: theme || "heritage",
      transition: transition || "fade",
      slideDuration: Math.max(2, Math.min(8, Number(slideDuration) || 3)),
      places: Array.isArray(places) ? places : [],
      images: orderedImages,
      status: status || "ready"
    });

    return res.status(201).json({
      success: true,
      message: "Travel story saved successfully.",
      data: story
    });
  } catch (error) {
    console.error("Create travel story error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to save travel story.",
      error: error.message
    });
  }
};

// ============================================================
// 5. GET LOGGED-IN USER'S SAVED STORIES
// ============================================================

const getMyStories = async (req, res) => {
  try {
    const userId = req.user.userId;
    const stories = await TravelStory.find({ user: userId })
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: stories.length,
      data: stories
    });
  } catch (error) {
    console.error("Get my stories error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve your travel stories.",
      error: error.message
    });
  }
};

// ============================================================
// 6. GET SINGLE STORY BY ID (OWNER OR ADMIN)
// ============================================================

const getStoryById = async (req, res) => {
  try {
    const { storyId } = req.params;
    const userId = req.user.userId;
    const userRole = req.user.role;

    if (!storyId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        message: "Invalid story ID format."
      });
    }

    const story = await TravelStory.findById(storyId);
    if (!story) {
      return res.status(404).json({
        success: false,
        message: "Travel story not found."
      });
    }

    // Ownership check
    if (story.user.toString() !== userId.toString() && userRole !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Access denied. You do not have permission to view this private story."
      });
    }

    return res.status(200).json({
      success: true,
      data: story
    });
  } catch (error) {
    console.error("Get story error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch travel story.",
      error: error.message
    });
  }
};

// ============================================================
// 7. UPDATE USER'S OWN STORY
// ============================================================

const updateStory = async (req, res) => {
  try {
    const { storyId } = req.params;
    const userId = req.user.userId;
    const {
      title,
      introduction,
      closingMessage,
      theme,
      transition,
      slideDuration,
      places,
      images,
      status
    } = req.body;

    if (!storyId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        message: "Invalid story ID format."
      });
    }

    const story = await TravelStory.findById(storyId);
    if (!story) {
      return res.status(404).json({
        success: false,
        message: "Travel story not found."
      });
    }

    // Ownership check
    if (story.user.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: "Access denied. You can only modify your own travel stories."
      });
    }

    if (title) story.title = title.trim();
    if (typeof introduction === "string") story.introduction = introduction.trim();
    if (typeof closingMessage === "string") story.closingMessage = closingMessage.trim();
    if (theme) story.theme = theme;
    if (transition) story.transition = transition;
    if (slideDuration) story.slideDuration = Math.max(2, Math.min(8, Number(slideDuration)));
    if (Array.isArray(places)) story.places = places;
    if (status) story.status = status;

    if (Array.isArray(images)) {
      if (images.length < 3 || images.length > 10) {
        return res.status(400).json({
          success: false,
          message: "A travel story must contain between 3 and 10 images."
        });
      }

      // Security check for any newly added official images
      const officialImages = images.filter((img) => img.sourceType === "official");
      for (const officialImg of officialImages) {
        const placeRecord = await Place.findOne({
          $or: [{ placeId: officialImg.placeId }, { _id: officialImg.place && officialImg.place.match(/^[0-9a-fA-F]{24}$/) ? officialImg.place : null }]
        });
        if (!placeRecord || !(placeRecord.images || []).includes(officialImg.url)) {
          return res.status(400).json({
            success: false,
            message: `Security violation: Image '${officialImg.url}' is not a verified official image for place '${placeRecord ? placeRecord.placeName : officialImg.placeId}'.`
          });
        }
      }

      story.images = images.map((img, idx) => ({
        sourceType: img.sourceType === "official" ? "official" : "personal",
        url: img.url.trim(),
        place: img.place || null,
        placeId: img.placeId || "",
        originalName: img.originalName || `photo_${idx + 1}`,
        order: typeof img.order === "number" ? img.order : idx,
        caption: (img.caption || "").trim().slice(0, 300),
        altText: (img.altText || "").trim()
      }));
    }

    await story.save();

    return res.status(200).json({
      success: true,
      message: "Travel story updated successfully.",
      data: story
    });
  } catch (error) {
    console.error("Update story error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update travel story.",
      error: error.message
    });
  }
};

// ============================================================
// 8. DELETE USER'S OWN STORY
// ============================================================

const deleteStory = async (req, res) => {
  try {
    const { storyId } = req.params;
    const userId = req.user.userId;

    if (!storyId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        message: "Invalid story ID format."
      });
    }

    const story = await TravelStory.findById(storyId);
    if (!story) {
      return res.status(404).json({
        success: false,
        message: "Travel story not found."
      });
    }

    // Ownership check
    if (story.user.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: "Access denied. You can only delete your own travel stories."
      });
    }

    // Clean up local exported video file if exists
    const exportFile = path.join(EXPORTS_DIR, `story_${story._id}.mp4`);
    if (fs.existsSync(exportFile)) {
      try {
        fs.unlinkSync(exportFile);
      } catch (_) {}
    }

    await TravelStory.findByIdAndDelete(storyId);

    return res.status(200).json({
      success: true,
      message: "Travel story deleted successfully."
    });
  } catch (error) {
    console.error("Delete story error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete travel story.",
      error: error.message
    });
  }
};

// ============================================================
// 9. EXPORT STORY TO MP4 VIDEO
// ============================================================

const exportStoryVideo = async (req, res) => {
  try {
    const { storyId } = req.params;
    const userId = req.user.userId;

    if (!storyId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        message: "Invalid story ID format."
      });
    }

    const story = await TravelStory.findById(storyId);
    if (!story) {
      return res.status(404).json({
        success: false,
        message: "Travel story not found."
      });
    }

    // Ownership check
    if (story.user.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: "Access denied. You can only export your own stories."
      });
    }

    story.status = "exporting";
    await story.save();

    // Render MP4 using FFmpeg
    await renderStoryToMP4(story);

    story.status = "exported";
    story.exportedVideoUrl = `/api/travel-stories/download/${story._id}`;
    await story.save();

    return res.status(200).json({
      success: true,
      message: "Video rendered successfully. Ready to download.",
      downloadUrl: story.exportedVideoUrl
    });
  } catch (error) {
    console.error("Export story video error:", error);

    // Reset status to ready on failure so user can retry
    try {
      await TravelStory.findByIdAndUpdate(req.params.storyId, { status: "ready" });
    } catch (_) {}

    return res.status(500).json({
      success: false,
      message: "Failed to render video export.",
      error: error.message
    });
  }
};

// ============================================================
// 10. DOWNLOAD / STREAM EXPORTED VIDEO FILE
// ============================================================

const downloadStoryVideo = async (req, res) => {
  try {
    const { storyId } = req.params;

    if (!storyId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        message: "Invalid story ID format."
      });
    }

    let videoFilePath = path.join(EXPORTS_DIR, `story_${storyId}.mp4`);

    if (!fs.existsSync(videoFilePath)) {
      const story = await TravelStory.findById(storyId);
      if (!story) {
        return res.status(404).json({
          success: false,
          message: "Travel story not found."
        });
      }

      // Auto-render video on the fly!
      try {
        await renderStoryToMP4(story);
      } catch (renderErr) {
        console.warn("Auto-render fallback error:", renderErr.message);
        return res.status(500).json({
          success: false,
          message: "Video is still generating. Please try again shortly.",
          error: renderErr.message
        });
      }
    }

    const story = await TravelStory.findById(storyId).select("title").lean();
    const cleanTitle = (story ? story.title : "Vellore_Story")
      .replace(/[^a-zA-Z0-9_-]/g, "_")
      .slice(0, 30);
    const downloadName = `${cleanTitle}_VelloreDiscover.mp4`;

    const isInline = req.query.inline === "true";
    const dispositionType = isInline ? "inline" : "attachment";
    res.setHeader("Content-Disposition", `${dispositionType}; filename="${downloadName}"`);
    res.setHeader("Content-Type", "video/mp4");

    const fileStream = fs.createReadStream(videoFilePath);
    fileStream.pipe(res);
  } catch (error) {
    console.error("Download story video error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to download video file.",
      error: error.message
    });
  }
};

// ============================================================
// 11. GET PUBLIC STORY DETAILS (FOR SHARED LINKS)
// ============================================================

const getPublicStoryById = async (req, res) => {
  try {
    const { storyId } = req.params;

    if (!storyId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        message: "Invalid story ID format."
      });
    }

    const story = await TravelStory.findById(storyId).populate("user", "name").lean();
    if (!story) {
      return res.status(404).json({
        success: false,
        message: "Travel story not found or may have been deleted."
      });
    }

    const videoFilePath = path.join(EXPORTS_DIR, `story_${storyId}.mp4`);
    const hasExportedVideo = fs.existsSync(videoFilePath);

    return res.status(200).json({
      success: true,
      data: {
        ...story,
        hasExportedVideo,
        videoStreamUrl: `/travel-stories/download/${storyId}?inline=true`
      }
    });
  } catch (error) {
    console.error("Get public story error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to load public story.",
      error: error.message
    });
  }
};

module.exports = {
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
};
