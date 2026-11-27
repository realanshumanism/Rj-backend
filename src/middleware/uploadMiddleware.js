const multer = require("multer");

// Use memory storage so file buffers can be directly streamed to Cloudinary
const storage = multer.memoryStorage();

// File filter for images and audio files
const fileFilter = (req, file, cb) => {
  const allowedImageTypes = ["image/jpeg", "image/png", "image/webp", "image/avif"];
  const allowedAudioTypes = ["audio/mpeg", "audio/mp3", "audio/wav", "audio/aac", "audio/ogg"];

  if (
    allowedImageTypes.includes(file.mimetype) ||
    allowedAudioTypes.includes(file.mimetype)
  ) {
    cb(null, true);
  } else {
    cb(
      new Error(
        `Unsupported file type (${file.mimetype}). Only JPG, PNG, WEBP images and MP3, WAV, AAC audio files are supported.`
      ),
      false
    );
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB max limit
  },
});

module.exports = { upload };

