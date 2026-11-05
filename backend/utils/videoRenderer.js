const path = require("path");
const fs = require("fs");
const fsPromises = require("fs").promises;
const http = require("http");
const https = require("https");
const { spawn } = require("child_process");
const ffmpegInstaller = require("@ffmpeg-installer/ffmpeg");

// Path to bundled FFmpeg binary
const FFMPEG_PATH = ffmpegInstaller.path;

// Directories
const EXPORTS_DIR = path.join(__dirname, "../exports");
const TEMP_DIR = path.join(__dirname, "../temp_stories");

// Ensure export and temp directories exist
if (!fs.existsSync(EXPORTS_DIR)) {
  fs.mkdirSync(EXPORTS_DIR, { recursive: true });
}
if (!fs.existsSync(TEMP_DIR)) {
  fs.mkdirSync(TEMP_DIR, { recursive: true });
}

/**
 * Downloads a file from an HTTP/HTTPS URL and writes it to disk.
 */
function downloadFile(url, destPath) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(destPath);
    const client = url.startsWith("https") ? https : http;

    const request = client.get(url, (response) => {
      // Follow 301/302 redirects if needed
      if (
        response.statusCode >= 300 &&
        response.statusCode < 400 &&
        response.headers.location
      ) {
        file.close();
        try {
          fs.unlinkSync(destPath);
        } catch (_) {}
        return downloadFile(response.headers.location, destPath)
          .then(resolve)
          .catch(reject);
      }

      if (response.statusCode !== 200) {
        file.close();
        try {
          fs.unlinkSync(destPath);
        } catch (_) {}
        return reject(
          new Error(
            `Failed to download image. Status code: ${response.statusCode}`
          )
        );
      }

      response.pipe(file);
      file.on("finish", () => {
        file.close(() => resolve(destPath));
      });
    });

    request.on("error", (err) => {
      file.close();
      try {
        fs.unlinkSync(destPath);
      } catch (_) {}
      reject(err);
    });

    request.setTimeout(25000, () => {
      request.destroy();
      file.close();
      try {
        fs.unlinkSync(destPath);
      } catch (_) {}
      reject(new Error("Image download timed out"));
    });
  });
}

/**
 * Escapes text for FFmpeg drawtext filter
 */
function escapeDrawText(text) {
  if (!text) return "";
  return text
    .replace(/\\/g, "\\\\")
    .replace(/'/g, "'\\\\''")
    .replace(/:/g, "\\:")
    .replace(/%/g, "\\%")
    .replace(/\[/g, "\\[")
    .replace(/\]/g, "\\]");
}

/**
 * Breaks long caption into multiple lines for video overlays (max ~35 chars/line)
 */
function wrapText(text, maxChars = 34) {
  if (!text) return "";
  const words = text.split(" ");
  const lines = [];
  let currentLine = "";

  for (const word of words) {
    if ((currentLine + " " + word).trim().length <= maxChars) {
      currentLine = (currentLine + " " + word).trim();
    } else {
      if (currentLine) lines.push(currentLine);
      currentLine = word;
    }
  }
  if (currentLine) lines.push(currentLine);
  return lines.slice(0, 3).join("\n"); // Cap at 3 lines for clean 9:16 layout
}

/**
 * Executes an FFmpeg command with promise wrapping and timeout
 */
function runFFmpeg(args, timeoutMs = 120000) {
  return new Promise((resolve, reject) => {
    const proc = spawn(FFMPEG_PATH, args);
    let stderr = "";

    proc.stderr.on("data", (data) => {
      stderr += data.toString();
    });

    const timer = setTimeout(() => {
      proc.kill("SIGKILL");
      reject(new Error("FFmpeg video rendering timed out"));
    }, timeoutMs);

    proc.on("close", (code) => {
      clearTimeout(timer);
      if (code === 0) {
        resolve(true);
      } else {
        console.error("FFmpeg error output:", stderr.slice(-1500));
        reject(
          new Error(`FFmpeg exited with error code ${code}`)
        );
      }
    });

    proc.on("error", (err) => {
      clearTimeout(timer);
      reject(err);
    });
  });
}

/**
 * Renders a full 9:16 vertical MP4 video for a Travel Story
 * @param {Object} story The Mongoose story document
 * @returns {Promise<string>} Output MP4 file path
 */
async function renderStoryToMP4(storyInput) {
  const story = storyInput && storyInput.story ? storyInput.story : storyInput;
  const jobId = `story_${story._id}_${Date.now()}`;
  const jobDir = path.join(TEMP_DIR, jobId);
  const outputFileName = `story_${story._id}.mp4`;
  const outputPath = path.join(EXPORTS_DIR, outputFileName);

  await fsPromises.mkdir(jobDir, { recursive: true });

  try {
    const images = (story.images || []).sort((a, b) => a.order - b.order);
    if (!images || images.length < 3) {
      throw new Error("Story must contain at least 3 images for video export");
    }

    const slideDuration = Math.max(2, Math.min(8, story.slideDuration || 3));
    const slideVideoPaths = [];

    // Step 1: Download all images & generate individual slide videos
    for (let i = 0; i < images.length; i++) {
      const img = images[i];
      const ext = img.url.toLowerCase().includes(".png") ? "png" : "jpg";
      const localImagePath = path.join(jobDir, `image_${i}.${ext}`);
      const slideVideoPath = path.join(jobDir, `slide_${i}.mp4`);

      await downloadFile(img.url, localImagePath);

      const totalSlides = images.length;
      const slideNumText = `PHOTO ${i + 1} OF ${totalSlides}`;
      const storyTitle = escapeDrawText(story.title || "Vellore Discover Story");
      const wrappedCaption = wrapText(img.caption || story.title || "");
      const escapedCaption = escapeDrawText(wrappedCaption);

      // FFmpeg filter graph:
      // 1. Scale down to fit inside 720x1280 while preserving aspect ratio
      // 2. Pad to 720x1280 centered on dark background (#0f172a)
      // 3. Draw top header card with story title & indicator
      // 4. Draw bottom frosted caption box with caption text
      const filterComplex = [
        `scale=720:1280:force_original_aspect_ratio=decrease`,
        `pad=720:1280:(720-iw)/2:(1280-ih)/2:color=0x0f172a`,
        // Top banner background box
        `drawbox=x=0:y=0:w=720:h=120:color=0x000000@0.65:t=fill`,
        // Slide counter indicator
        `drawtext=text='${slideNumText}':fontsize=18:fontcolor=0x38bdf8:x=40:y=30`,
        // Story Title header
        `drawtext=text='${storyTitle}':fontsize=28:fontcolor=white:x=40:y=60`,
        // Bottom caption background card
        `drawbox=x=30:y=1040:w=660:h=190:color=0x000000@0.72:t=fill`,
        // Bottom caption border accent
        `drawbox=x=30:y=1040:w=6:h=190:color=0x1e724c@0.95:t=fill`,
        // Caption text
        `drawtext=text='${escapedCaption}':fontsize=24:fontcolor=white:line_spacing=8:x=56:y=1070`
      ].join(",");

      const slideArgs = [
        "-y",
        "-loop", "1",
        "-t", String(slideDuration),
        "-i", localImagePath,
        "-vf", filterComplex,
        "-c:v", "libx264",
        "-pix_fmt", "yuv420p",
        "-r", "30",
        "-movflags", "+faststart",
        slideVideoPath
      ];

      await runFFmpeg(slideArgs);
      slideVideoPaths.push(slideVideoPath);
    }

    // Step 2: Create concat list file
    const concatListPath = path.join(jobDir, "concat_list.txt");
    const concatFileContent = slideVideoPaths
      .map((p) => `file '${p.replace(/\\/g, "/")}'`)
      .join("\n");
    await fsPromises.writeFile(concatListPath, concatFileContent, "utf8");

    // Total story duration in seconds
    const totalDuration = images.length * slideDuration;

    // Step 3: Concat all slide videos and add audio stream (AAC)
    // Audio: soothing ambient low-frequency chord bed generated safely via aevalsrc
    // or clean silent stereo audio track so video plays perfectly on all phones/players
    const finalArgs = [
      "-y",
      "-f", "concat",
      "-safe", "0",
      "-i", concatListPath,
      // Generate clean stereo audio track matching video duration
      "-f", "lavfi",
      "-t", String(totalDuration),
      "-i", "anullsrc=r=44100:cl=stereo",
      "-c:v", "copy",
      "-c:a", "aac",
      "-b:a", "128k",
      "-shortest",
      "-movflags", "+faststart",
      outputPath
    ];

    await runFFmpeg(finalArgs);

    return outputPath;
  } finally {
    // Clean up temporary job files safely
    try {
      const files = await fsPromises.readdir(jobDir);
      for (const f of files) {
        await fsPromises.unlink(path.join(jobDir, f)).catch(() => {});
      }
      await fsPromises.rmdir(jobDir).catch(() => {});
    } catch (_) {}
  }
}

module.exports = {
  renderStoryToMP4,
  EXPORTS_DIR
};
