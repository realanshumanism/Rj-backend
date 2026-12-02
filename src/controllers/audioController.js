const { audioService } = require("../services/dataService");
const { uploadMedia, deleteMedia } = require("../config/cloudinary");
const { success, error } = require("../utils/apiResponse");
const { pickFields, asQueryString } = require("../utils/pickFields");

const AUDIO_UPDATABLE_FIELDS = [
  "title",
  "category",
  "duration",
  "durationSeconds",
  "description",
  "station",
  "badge",
  "isSample",
  "sortOrder",
  "active",
];

/**
 * Public: Get Active Audio Tracks
 * GET /api/v1/audio
 */
const getAudioTracks = async (req, res) => {
  try {
    const category = asQueryString(req.query.category);
    const tracks = await audioService.getAll({ active: "true", category });
    return success(res, tracks, `Found ${tracks.length} audio tracks.`);
  } catch (err) {
    console.error("Get Audio Tracks Error:", err);
    return error(res, "Failed to load audio tracks.", 500);
  }
};

/**
 * Admin: Create Audio Track
 * POST /api/v1/audio
 */
const createAudioTrack = async (req, res) => {
  try {
    const { title, category, duration, durationSeconds, description, station, badge, isSample } = req.body;

    if (!title || !category || !duration || !description) {
      return error(res, "Title, category, duration, and description are required.", 400);
    }

    let audioFile = {
      url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
      publicId: "",
    };

    if (req.file) {
      const uploadResult = await uploadMedia(req.file.buffer, {
        folder: "rj_anshuman/audio",
        resource_type: "video", // Cloudinary uses 'video' for audio files
        mimetype: req.file.mimetype,
      });
      audioFile = {
        url: uploadResult.secure_url,
        publicId: uploadResult.public_id,
      };
    } else if (req.body.audioUrl) {
      audioFile.url = req.body.audioUrl;
    }

    const trackData = {
      title,
      category,
      duration,
      durationSeconds: Number(durationSeconds) || 120,
      description,
      audioFile,
      station: station || "92.7 BIG FM",
      badge: badge || "Live Radio",
      isSample: isSample !== undefined ? (isSample === "true" || isSample === true) : true,
    };

    const newTrack = await audioService.create(trackData);
    return success(res, newTrack, "Audio track added successfully.", 201);
  } catch (err) {
    console.error("Create Audio Track Error:", err);
    return error(res, "Failed to create audio track.", 500);
  }
};

/**
 * Admin: Update Audio Track
 * PUT /api/v1/audio/:id
 */
const updateAudioTrack = async (req, res) => {
  try {
    const updateData = pickFields(req.body, AUDIO_UPDATABLE_FIELDS);
    if (req.file) {
      const uploadResult = await uploadMedia(req.file.buffer, {
        folder: "rj_anshuman/audio",
        resource_type: "video",
        mimetype: req.file.mimetype,
      });
      updateData.audioFile = {
        url: uploadResult.secure_url,
        publicId: uploadResult.public_id,
      };
    } else if (typeof req.body.audioUrl === "string" && req.body.audioUrl.trim()) {
      updateData.audioFile = {
        url: req.body.audioUrl.trim(),
        publicId: "",
      };
    }
    const updated = await audioService.update(req.params.id, updateData);
    if (!updated) {
      return error(res, "Audio track not found.", 404);
    }
    return success(res, updated, "Audio track updated successfully.");
  } catch (err) {
    return error(res, "Failed to update audio track.", 500);
  }
};

/**
 * Admin: Delete Audio Track
 * DELETE /api/v1/audio/:id
 */
const deleteAudioTrack = async (req, res) => {
  try {
    const deleted = await audioService.delete(req.params.id);
    if (!deleted) {
      return error(res, "Audio track not found.", 404);
    }

    if (deleted.audioFile?.publicId) {
      await deleteMedia(deleted.audioFile.publicId, "video");
    }

    return success(res, null, "Audio track deleted successfully.");
  } catch (err) {
    return error(res, "Failed to delete audio track.", 500);
  }
};

module.exports = {
  getAudioTracks,
  createAudioTrack,
  updateAudioTrack,
  deleteAudioTrack,
};

