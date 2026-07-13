const { exec } = require('child_process');
const { promisify } = require('util');
const path = require('path');
const fs = require('fs');
const { CONFIG } = require('./config.js');

const execAsync = promisify(exec);

async function downloadStreamVideo(streamUrl) {
    if (!fs.existsSync(CONFIG.PATHS.INPUT_DIR)) {
        fs.mkdirSync(CONFIG.PATHS.INPUT_DIR, { recursive: true });
    }

    const outputPath = path.join(CONFIG.PATHS.INPUT_DIR, CONFIG.FILES.PROXY_VIDEO);

    if (fs.existsSync(outputPath)) {
        fs.unlinkSync(outputPath);
    }

    console.log(`📥 Ingestion Active: Downloading low-quality proxy video from the internet...`);

    // Using worstvideo to save processing bytes and download faster
    const downloadCmd = `"${CONFIG.PATHS.YTDLP}" --ffmpeg-location "${CONFIG.PATHS.ROOT}" -f "worstvideo[ext=mp4]+bestaudio[ext=m4a]/best[ext=mp4]" --merge-output-format mp4 "${streamUrl}" -o "${outputPath}"`;

    try {
        await execAsync(downloadCmd, { maxBuffer: 1024 * 1024 * 100 });
        console.log("✅ Proxy low-quality video ready for AI analysis!");
        return CONFIG.FILES.PROXY_VIDEO;
    } catch (error) {
        throw new Error(`Proxy Download Failed: ${error.message}`);
    }
}

module.exports = { downloadStreamVideo };