const mongoose = require("mongoose");

// ============================================================
// VELLORE DISCOVER — TRAVEL STORY MODEL
// ============================================================

const travelStorySchema = new mongoose.Schema(
  {
    // The authenticated user who created and owns this story
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Story owner (user) is required"],
      index: true
    },

    // Story Title
    title: {
      type: String,
      required: [true, "Story title is required"],
      trim: true,
      maxlength: [150, "Title must not exceed 150 characters"]
    },

    // Story Introduction / Hook
    introduction: {
      type: String,
      trim: true,
      default: "",
      maxlength: [500, "Introduction must not exceed 500 characters"]
    },

    // Story Closing Message
    closingMessage: {
      type: String,
      trim: true,
      default: "",
      maxlength: [400, "Closing message must not exceed 400 characters"]
    },

    // Visual theme
    theme: {
      type: String,
      enum: ["heritage", "nature", "temple", "colorful", "minimal"],
      default: "heritage"
    },

    // Transition effect between slides
    transition: {
      type: String,
      enum: ["fade", "slide", "zoom", "crossfade"],
      default: "fade"
    },

    // Seconds per slide in story playback / video export
    slideDuration: {
      type: Number,
      default: 3,
      min: [2, "Slide duration must be at least 2 seconds"],
      max: [8, "Slide duration must not exceed 8 seconds"]
    },

    // Associated Vellore Discover places (optional, can be empty for pure personal stories)
    places: [
      {
        place: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Place"
        },
        placeId: {
          type: String,
          trim: true
        },
        placeName: {
          type: String,
          trim: true
        }
      }
    ],

    // Ordered collection of story images (3 to 10 images)
    images: {
      type: [
        {
          sourceType: {
            type: String,
            enum: ["official", "personal"],
            required: [true, "Image source type is required"]
          },
          url: {
            type: String,
            required: [true, "Image URL is required"],
            trim: true
          },
          place: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Place"
          },
          placeId: {
            type: String,
            trim: true
          },
          originalName: {
            type: String,
            trim: true
          },
          order: {
            type: Number,
            required: [true, "Image display order is required"]
          },
          caption: {
            type: String,
            trim: true,
            default: "",
            maxlength: [300, "Caption must not exceed 300 characters"]
          },
          altText: {
            type: String,
            trim: true,
            default: ""
          }
        }
      ],
      validate: {
        validator: function (val) {
          // Allow draft stories during assembly, but validate limits
          return Array.isArray(val) && val.length <= 10;
        },
        message: "A travel story cannot exceed 10 images"
      }
    },

    // Current lifecycle status of the story
    status: {
      type: String,
      enum: ["draft", "ready", "exporting", "exported"],
      default: "ready"
    },

    // Optional relative or absolute URL to downloadable exported MP4
    exportedVideoUrl: {
      type: String,
      default: ""
    }
  },
  {
    timestamps: true
  }
);

// Index for fast query of user's stories sorted by creation date
travelStorySchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model("TravelStory", travelStorySchema);
