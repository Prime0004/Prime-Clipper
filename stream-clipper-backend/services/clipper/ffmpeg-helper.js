const { exec } = require('child_process');
const { promisify } = require('util');
const path = require('path');
const fs = require('fs');
const { CONFIG } = require('./config.js');

const execAsync = promisify(exec);

async function downscaleAndNormalizeAudio(videoInputName) {
    const inputPath = path.join(CONFIG.PATHS.INPUT_DIR, videoInputName);
    const output480pPath = path.join(CONFIG.PATHS.INPUT_DIR, CONFIG.FILES.PROCESSED_VIDEO);
    const outputAudioPath = path.join(CONFIG.PATHS.INPUT_DIR, CONFIG.FILES.AUDIO_TRACK);

    console.log("📥 Phase 1 & 2: Starting 480p Proxy Downscaling and Audio Normalization...");

    const cmd = `"${CONFIG.PATHS.FFMPEG}" -y -i "${inputPath}" \
    -vf "scale=854:480" -c:v libx264 -crf 28 -preset ultrafast "${output480pPath}" \
    -vn -af "loudnorm=I=-16:TP=-1.5:LRA=11" -acodec libmp3lame -ac 1 -ar 16000 -ab 32k "${outputAudioPath}"`;

    try {
        await execAsync(cmd, { maxBuffer: 1024 * 1024 * 100 });
        console.log("✅ Optimized video ready for AI and Audio normalized to -16 LUFS!");
        return { output480pPath, outputAudioPath };
    } catch (error) {
        throw new Error(`Proxy Downscale failed: ${error.message}`);
    }
}

async function extractAndFilterFrames(video480pPath) {
    if (!fs.existsSync(CONFIG.PATHS.FRAMES_DIR)) {
        fs.mkdirSync(CONFIG.PATHS.FRAMES_DIR, { recursive: true });
    } else {
        fs.readdirSync(CONFIG.PATHS.FRAMES_DIR).forEach(file => fs.unlinkSync(path.join(CONFIG.PATHS.FRAMES_DIR, file)));
    }

    console.log("📸 Phase 3: Visual Pipeline Active. Mapping strict 1 frame per second for full combat visibility...");

    const frameCmd = `"${CONFIG.PATHS.FFMPEG}" -y -i "${video480pPath}" \
    -vf "fps=1,blackdetect=d=0.5,mpdecimate,scale=854:480" -vsync vfr "${CONFIG.PATHS.FRAMES_DIR}/frame_%04d.jpg"`;

    try {
        await execAsync(frameCmd, { maxBuffer: 1024 * 1024 * 100 });
        const totalCleanFrames = fs.readdirSync(CONFIG.PATHS.FRAMES_DIR).filter(f => f.endsWith('.jpg')).length;
        console.log(`🧹 Duplicate/Black frames dropped! Clean frames saved: ${totalCleanFrames}`);
        return totalCleanFrames;
    } catch (error) {
        throw new Error(`Visual Filtering failed: ${error.message}`);
    }
}

async function losslessVideoCut(streamUrl, startTime, endTime) {
    if (!fs.existsSync(CONFIG.PATHS.CLIPS_DIR)) {
        fs.mkdirSync(CONFIG.PATHS.CLIPS_DIR, { recursive: true });
    }

    const clipName = `clip_${startTime}_to_${endTime}.mp4`;
    const outputPath = path.join(CONFIG.PATHS.CLIPS_DIR, clipName);
    const duration = endTime - startTime;

    console.log(`✨ Direct HD Extraction: Downloading clip from ${startTime}s to next ${duration} seconds...`);

    const cutHdCmd = `"${CONFIG.PATHS.YTDLP}" --ffmpeg-location "${CONFIG.PATHS.ROOT}" -f "bestvideo[ext=mp4]+bestaudio[ext=m4a]/best[ext=mp4]" --download-sections "*${startTime}-${endTime}" --force-keyframes-at-cuts "${streamUrl}" -o "${outputPath}"`;

    try {
        await execAsync(cutHdCmd, { maxBuffer: 1024 * 1024 * 100 });
        return `viral_clips/${clipName}`;
    } catch (error) {
        throw new Error(`HD cutting/download failed: ${error.message}`);
    }
}

async function runPreProcessingPipeline(videoInputName) {
    const mediaPaths = await downscaleAndNormalizeAudio(videoInputName);
    const totalFrames = await extractAndFilterFrames(mediaPaths.output480pPath);
    
    return {
        totalFrames,
        audioPath: mediaPaths.outputAudioPath,
        video480pPath: mediaPaths.output480pPath
    };
}

module.exports = { 
    runPreProcessingPipeline,
    losslessVideoCut
};