const cloudinary = require('cloudinary').v2;
const env = require('../config/env');
const fs = require('fs');

cloudinary.config({
  cloud_name: env.CLOUDINARY_CLOUD_NAME,
  api_key: env.CLOUDINARY_API_KEY,
  api_secret: env.CLOUDINARY_API_SECRET
});

/**
 * Uploads a local video file to Cloudinary and deletes the local file on success
 * @param {string} localFilePath - Absolute path to the local video file
 * @returns {Promise<string>} - The secure URL of the uploaded video on Cloudinary
 */
async function uploadVideoToCloudinary(localFilePath) {
    try {
        console.log(`☁️ Uploading ${localFilePath} to Cloudinary...`);
        const result = await cloudinary.uploader.upload(localFilePath, {
            resource_type: "video",
            folder: "viral_clips", // Store in a specific folder
            eager_async: true // Don't block for extra transformations if any
        });
        
        console.log(`✅ Upload successful: ${result.secure_url}`);
        
        // Delete local file to free up space
        if (fs.existsSync(localFilePath)) {
            fs.unlinkSync(localFilePath);
            console.log(`🧹 Deleted local file: ${localFilePath}`);
        }
        
        return result.secure_url;
    } catch (error) {
        console.error(`❌ Cloudinary upload failed for ${localFilePath}:`, error);
        throw error;
    }
}

module.exports = { uploadVideoToCloudinary };
