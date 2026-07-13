const { downloadStreamVideo } = require('./downloader-helper.js');
const { runPreProcessingPipeline, losslessVideoCut } = require('./ffmpeg-helper.js');
const { analyzeStreamHybrid } = require('./gemini-helper.js');
const { CONFIG } = require('./config.js');
const { uploadVideoToCloudinary } = require('../cloudinaryService.js');
const path = require('path');

function processClipsTimeline(viralMoments) {
    const rawTimeline = viralMoments.sort((a, b) => a.start_time_seconds - b.start_time_seconds);

    return rawTimeline.filter(moment => {
        return (moment.end_time_seconds - moment.start_time_seconds) >= 8;
    }).map(moment => {
        moment.start_time_seconds = Math.max(0, moment.start_time_seconds - CONFIG.CLIPS.PADDING_START);
        moment.end_time_seconds = moment.end_time_seconds + CONFIG.CLIPS.PADDING_END;

        let duration = moment.end_time_seconds - moment.start_time_seconds;

        if (duration < CONFIG.CLIPS.MIN_DURATION) {
            const extraPadding = CONFIG.CLIPS.MIN_DURATION - duration;
            moment.end_time_seconds = moment.end_time_seconds + extraPadding;
        }
        return moment;
    });
}

async function processVideo(targetStreamUrl, onProgress) {
    try {
        if (onProgress) onProgress('DOWNLOADING');
        const proxyVideoName = await downloadStreamVideo(targetStreamUrl);
        
        if (onProgress) onProgress('EXTRACTING_FRAMES');
        const pipelineData = await runPreProcessingPipeline(proxyVideoName);

        if (onProgress) onProgress('AI_ANALYZING');
        const jsonResultString = await analyzeStreamHybrid();
        const clipData = JSON.parse(jsonResultString);

        if (clipData.viral_moments_found && clipData.viral_moments && clipData.viral_moments.length > 0) {
            
            const filteredMoments = processClipsTimeline(clipData.viral_moments);
            const finalMomentsToCut = filteredMoments.slice(0, Math.min(filteredMoments.length, CONFIG.GEMINI.MAX_CLIPS));

            if (onProgress) onProgress('EXPORTING_CLIPS');
            const generatedClips = [];

            for (let i = 0; i < finalMomentsToCut.length; i++) {
                const moment = finalMomentsToCut[i];
                if (moment.hype_score < CONFIG.GEMINI.MIN_HYPE_SCORE) continue;

                // finalClipPath is relative e.g., 'viral_clips/clip_0_to_10.mp4'
                const finalClipPath = await losslessVideoCut(
                    targetStreamUrl,
                    moment.start_time_seconds,
                    moment.end_time_seconds
                );
                
                // Get absolute path
                const absoluteClipPath = path.resolve(CONFIG.PATHS.ROOT, finalClipPath);
                
                // Upload to Cloudinary
                const cloudinaryUrl = await uploadVideoToCloudinary(absoluteClipPath);
                
                generatedClips.push(cloudinaryUrl);
            }
            return { success: true, clips: generatedClips };
        } else {
            return { success: true, clips: [], message: 'No high-energy highlights found.' };
        }
    } catch (error) {
        console.error("Critical Engine Crash:", error);
        throw error;
    }
}

module.exports = { processVideo };