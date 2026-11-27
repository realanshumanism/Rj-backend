const cloudinary = require("cloudinary").v2;

const isConfigured = Boolean(
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET
);

if (isConfigured) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
  console.log("☁️  [CLOUDINARY]: Production Media Service Configured.");
} else {
  console.log("☁️  [CLOUDINARY]: Credentials not configured. Using Mock Media Upload Handler.");
}

/**
 * Upload buffer to Cloudinary or return a simulated media object for development.
 * @param {Buffer} buffer - File buffer
 * @param {Object} options - Upload options (folder, resource_type, etc.)
 */
const uploadMedia = async (buffer, options = {}) => {
  if (!isConfigured) {
    const resourceType = options.resource_type || "image";
    const timestamp = Date.now();
    const fakeId = `mock_${resourceType}_${timestamp}`;

    // Convert small files to base64 data uri for instant local preview
    let previewUrl = `/images/gallery/radio/rj-studio.jpg`;
    if (buffer && buffer.length > 0) {
      const mime = options.mimetype || (resourceType === "audio" ? "audio/mpeg" : "image/jpeg");
      previewUrl = `data:${mime};base64,${buffer.toString("base64")}`;
    }

    return {
      secure_url: previewUrl,
      public_id: fakeId,
      format: options.format || (resourceType === "audio" ? "mp3" : "jpg"),
      resource_type: resourceType,
      isMock: true,
    };
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: options.folder || "rj_anshuman",
        resource_type: options.resource_type || "auto",
        transformation: options.transformation || [{ quality: "auto", fetch_format: "auto" }],
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    stream.end(buffer);
  });
};

/**
 * Delete media asset from Cloudinary or acknowledge mock deletion.
 */
const deleteMedia = async (publicId, resourceType = "image") => {
  if (!isConfigured || !publicId || publicId.startsWith("mock_")) {
    return { result: "ok", mock: true };
  }
  return await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
};

module.exports = {
  cloudinary,
  isCloudinaryConfigured: () => isConfigured,
  uploadMedia,
  deleteMedia,
};

