const { GoogleGenAI } = require('@google/genai');
const path = require('path');
const fs = require('fs');
const dotenv = require('dotenv');
const { CONFIG } = require('./config.js');

dotenv.config();

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Highly Constrained Schema to enforce length and depth
const responseSchema = {
    type: "OBJECT",
    properties: {
        viral_moments_found: {
            type: "BOOLEAN",
            description: "True if the stream contains any highly engaging PUBG clutches or viral moments."
        },
        viral_moments: {
            type: "ARRAY",
            description: "List of absolute gold-tier PUBG highlights, specifically 1v3 clutches or insane kills.",
            items: {
                type: "OBJECT",
                properties: {
                    start_time_seconds: { type: "INTEGER", description: "Start time in seconds (e.g. 522 for 08:42)." },
                    end_time_seconds: { type: "INTEGER", description: "End time in seconds (e.g. 568 for 09:28)." },
                    hype_score: { type: "NUMBER", description: "Viral Score: Rating from 8.0 to 10.0 based on gameplay skill." },
                    category: { type: "STRING", description: "e.g., '1v3 Clutch', 'Sniper Shot'" },
                    enemies_killed: { type: "INTEGER", description: "Number of enemies killed in the sequence" },
                    title: { type: "STRING", description: "Catchy title for the clip (e.g. '1v3 SQUAD WIPE')" },
                    hook: { type: "STRING", description: "Text hook for short-form video" },
                    weapons_used: { type: "ARRAY", items: { type: "STRING" }, description: "List of weapons used" },
                    confidence: { type: "NUMBER", description: "Confidence score from 0.0 to 1.0" }
                },
                required: ["start_time_seconds", "end_time_seconds", "hype_score", "title", "category"]
            }
        }
    },
    required: ["viral_moments_found", "viral_moments"]
};

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function analyzeStreamHybrid(retryCount = 0) {
    const framesDir = CONFIG.PATHS.FRAMES_DIR;
    const audioPath = path.join(CONFIG.PATHS.INPUT_DIR, CONFIG.FILES.AUDIO_TRACK);

    if (!fs.existsSync(framesDir) || !fs.existsSync(audioPath)) {
        throw new Error("Pre-processed media assets missing in workspace!");
    }

    const frameFiles = fs.readdirSync(framesDir)
        .filter(file => file.endsWith('.jpg'))
        .sort();

    if (frameFiles.length === 0) {
        throw new Error("No optimized frames found for AI analysis!");
    }

    const contentsPayload = [];

    // 1. Pack Audio Track
    const audioBuffer = fs.readFileSync(audioPath);
    contentsPayload.push({
        inlineData: { data: audioBuffer.toString("base64"), mimeType: "audio/mp3" }
    });

    // 🎯 LOCKED PRECISION: 1 frame every 2 seconds
    const sampleRate = 2;

    if (retryCount === 0) {
        console.log(`🧠 Transmitting optimized data to Gemini...`);
        console.log(`📊 Total Clean Frames Found: ${frameFiles.length} | Strictly Locked Sample Rate: 1 frame every ${sampleRate}s`);
    }

    for (let i = 0; i < frameFiles.length; i += sampleRate) {
        const framePath = path.join(framesDir, frameFiles[i]);
        const frameBuffer = fs.readFileSync(framePath);
        contentsPayload.push({
            inlineData: { data: frameBuffer.toString("base64"), mimeType: "image/jpeg" }
        });
    }

    // 3. System Master Prompt: PUBG CLUTCH DETECTOR
    const systemPrompt = `
You are an AI Video Editor specializing in PUBG Mobile / Battlegrounds gaming streams. Your goal is to detect highly viral gameplay moments, specifically "1v3 Clutches" or insane plays.

### 1v3 Clutch Detection Rules:
- Detect when a single player is fighting 3 enemies simultaneously or in very quick succession.
- Include third-party situations (fighting one squad, another joins).
- Count kills: 3 kills in quick succession = 1v3 clutch.

### Duration & Timing Examples:
- Quick sniper shot: 15 seconds (3s setup + shot + reaction)
- 1v4 clutch: 30-60 seconds (full fight sequence)
- Extended 1v3 with rotations: Up to 90 seconds if action continues
IMPORTANT: Output the timings exactly in SECONDS using 'start_time_seconds' and 'end_time_seconds'. Do NOT use MM:SS strings.

### Output Instructions:
- Provide a catchy 'title' and a 'hook' for TikTok/Shorts.
- List the 'weapons_used' and 'enemies_killed'.
- Rate the 'hype_score' (your viral_score) out of 10.0 based on intensity.
- Respond STRICTLY with valid JSON matching the schema. No markdown formatting.
`;

    contentsPayload.push({ text: systemPrompt });

    try {
        const response = await ai.models.generateContent({
            model: CONFIG.GEMINI.MODEL,
            contents: contentsPayload,
            config: {
                responseMimeType: "application/json",
                responseSchema: responseSchema,
                temperature: 0.1,
                maxOutputTokens: 8192
            }
        });

        let rawText = response.text;
        rawText = rawText.replace(/```json/g, '').replace(/```/g, '').trim();

        // Safe evaluation pass
        JSON.parse(rawText);

        // AUTOMATED AUTO-CLEAN LAYER
        console.log("🧹 Automating Cleanup: Flushing temporary keyframes from workspace...");
        const files = fs.readdirSync(framesDir);
        let deletedCount = 0;
        for (const file of files) {
            if (file.endsWith('.jpg')) {
                fs.unlinkSync(path.join(framesDir, file));
                deletedCount++;
            }
        }
        console.log(`✨ Auto-Clean Success: Safely deleted ${deletedCount} cache frames from the system.`);

        return rawText;

    } catch (error) {
        const isJsonCrash = error.message.includes("JSON") || error.message.includes("Unterminated");
        const isServerBusy = error.message.includes("503") || error.message.includes("UNAVAILABLE");

        if ((isJsonCrash || isServerBusy) && retryCount < CONFIG.GEMINI.MAX_RETRIES) {
            const backoffTime = (retryCount + 1) * 4000;
            console.log(`\n⚠️ [Engine Recovering] Unterminated JSON String or Token Cut Detected. Attempt ${retryCount + 1}/${CONFIG.GEMINI.MAX_RETRIES}. Sleeping for ${backoffTime / 1000}s...`);
            await sleep(backoffTime);
            return analyzeStreamHybrid(retryCount + 1);
        }

        throw new Error(`Gemini API Core Payload Transmission Failed: ${error.message}`);
    }
}

module.exports = { analyzeStreamHybrid };