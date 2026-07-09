import { downloadStreamVideo } from './downloader-helper.js';
import { runPreProcessingPipeline, losslessVideoCut } from './ffmpeg-helper.js';
import { analyzeStreamHybrid } from './gemini-helper.js';
import { CONFIG } from './config.js';

function processClipsTimeline(viralMoments) {
    // Sort moments chronologically based on real seconds timeline
    const rawTimeline = viralMoments.sort((a, b) => a.start_time_seconds - b.start_time_seconds);

    // Automatically pad clips to ensure they meet the minimum duration
    return rawTimeline.filter(moment => {
        return (moment.end_time_seconds - moment.start_time_seconds) >= 8;
    }).map(moment => {
        // Unconditional safety padding to prevent abrupt mid-fight cutoffs
        moment.start_time_seconds = Math.max(0, moment.start_time_seconds - CONFIG.CLIPS.PADDING_START);
        moment.end_time_seconds = moment.end_time_seconds + CONFIG.CLIPS.PADDING_END;

        let duration = moment.end_time_seconds - moment.start_time_seconds;

        // If the clip is still shorter than the minimum, add all extra padding to the END.
        if (duration < CONFIG.CLIPS.MIN_DURATION) {
            const extraPadding = CONFIG.CLIPS.MIN_DURATION - duration;
            moment.end_time_seconds = moment.end_time_seconds + extraPadding;
        }
        return moment;
    });
}

async function main() {
    console.log("🚀 =================================================== 🚀");
    console.log("🚀  CLIPS SAAS MULTI-CLIP HIGHLIGHT DETECTOR ENGINE  🚀");
    console.log("🚀 =================================================== 🚀\n");

    const defaultUrl = 'https://youtu.be/thRhzslq7jY?si=L4307MZXUS0PeDnr';
    const targetStreamUrl = process.argv[2] || defaultUrl;

    try {
        if (!targetStreamUrl) {
            console.log("⚠️ Please provide a video link via command line!");
            return;
        }

        const proxyVideoName = await downloadStreamVideo(targetStreamUrl);
        const pipelineData = await runPreProcessingPipeline(proxyVideoName);

        console.log("\n🧠 Transmitting optimized data to Gemini AI...");
        const jsonResultString = await analyzeStreamHybrid();

        const clipData = JSON.parse(jsonResultString);

        if (clipData.viral_moments_found && clipData.viral_moments && clipData.viral_moments.length > 0) {
            
            const filteredMoments = processClipsTimeline(clipData.viral_moments);

            // Extract maximum premium highlights
            const finalMomentsToCut = filteredMoments.slice(0, Math.min(filteredMoments.length, CONFIG.GEMINI.MAX_CLIPS));

            console.log(`\n🎯 Visual Shift Engine Active: Found ${finalMomentsToCut.length} potential fights.`);

            for (let i = 0; i < finalMomentsToCut.length; i++) {
                const moment = finalMomentsToCut[i];
                const clipDuration = moment.end_time_seconds - moment.start_time_seconds;

                if (moment.hype_score < CONFIG.GEMINI.MIN_HYPE_SCORE) {
                    console.log(`\n⏭️ Skipping Clip [${i + 1}] - Hype Score (${moment.hype_score}/10) is below standard.`);
                    continue;
                }

                console.log(`---------------------------------------------------`);
                console.log(`📹 Extracting ELITE Location Clip [${i + 1}/${finalMomentsToCut.length}]`);
                console.log(`📝 Description: ${moment.reason_or_description}`);
                console.log(`🔥 Hype Rating: ${moment.hype_score}/10`);
                console.log(`⏱️ Timestamps: ${moment.start_time_seconds}s - ${moment.end_time_seconds}s (${clipDuration} seconds)`);

                const finalClipPath = await losslessVideoCut(
                    targetStreamUrl,
                    moment.start_time_seconds,
                    moment.end_time_seconds
                );

                console.log(`✅ Elite Clip ${i + 1} Saved Successfully at: ${finalClipPath}`);
            }

            console.log(`\n🎉 MULTI-CLIPPING COMPLETE! All premium clips are exported.`);
        } else {
            console.log("\n🤷‍♂️ The AI did not find any high-energy highlights in the video.");
        }

    } catch (error) {
        console.error("\n💥 Critical Engine Crash:", error.message);
    }
}

main();