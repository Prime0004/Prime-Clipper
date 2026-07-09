import { GoogleGenAI } from '@google/genai';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';
import { CONFIG } from './config.js';

dotenv.config();

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Highly Constrained Schema to enforce length and depth
const responseSchema = {
    type: "OBJECT",
    properties: {
        viral_moments_found: {
            type: "BOOLEAN",
            description: "Strictly true ONLY if the stream contains an outstanding 3 or 4 kill clutch, or an epic streamer reaction following a clutch."
        },
        viral_moments: {
            type: "ARRAY",
            description: "List of absolute gold-tier gaming highlights. Each clip MUST focus on pure gameplay, multi-kills, AND the streamer's reaction after the clutch.",
            items: {
                type: "OBJECT",
                properties: {
                    start_time_seconds: {
                        type: "INTEGER",
                        description: "CRITICAL: Set this EXACTLY 2 seconds BEFORE the first kill or engagement starts."
                    },
                    end_time_seconds: {
                        type: "INTEGER",
                        description: "CRITICAL: Set this EXACTLY after the streamer's reaction finishes. If no reaction, then 2 seconds AFTER the final kill of the clutch."
                    },
                    reason_or_description: { type: "STRING", description: "Keep it under 15 words. Highlighting the 3-4 kill clutch and the reaction." },
                    hype_score: { type: "NUMBER", description: "Strict rating from 8.0 to 10.0 based on raw gameplay skill and streamer reaction." }
                },
                required: ["start_time_seconds", "end_time_seconds", "reason_or_description", "hype_score"]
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

    // 3. System Master Prompt: HARDCORE GAMING CLUTCH V2.5 (Length-Enforced)
    const systemPrompt = `
You are an AI designed specifically for finding raw, hardcore gaming clutches and epic streamer reactions. Your target audience loves pure gameplay skill AND the hype of the streamer after a crazy play.

🚨 STRICT DURATION & TIMING LAWS (NON-NEGOTIABLE) 🚨
1. TIGHT CLIPPING: There is no minimum or maximum duration anymore. The clip should be exactly as long as the clutch and the subsequent streamer reaction requires.
2. PRE-FIGHT BUFFER (EXACTLY 2 SECONDS): You MUST start the clip EXACTLY 2 seconds before the first kill or bullet is fired. Do not include long buildups.
3. POST-FIGHT BUFFER (STREAMER REACTION): You MUST include the streamer's reaction if they hype up, celebrate, or react after the clutch. Cut the clip right after the reaction ends. If there is no reaction, cut it 2 seconds after the last kill.

💥 SELECTION CRITERIA (WHAT MAKES A CLUTCH & REACTION) 💥
- ACCEPT ONLY: Pure 1v3 or 1v4 squad wipes, insane mechanical clutches, AND the hype streamer reactions that follow them. We strictly want 3 or 4 continuous kills.
- INSTANT REJECT: Single kills, 2 kills, long rotations, vehicle driving, looting, or boring moments.

🧠 SCORING & OUTPUT RULES
- Rate the 'hype_score' based on mechanical skill, difficulty of the kills, AND the intensity of the streamer's reaction.
- Respond STRICTLY with valid JSON matching the requested schema. Do not include any markdown formatting, backticks, or conversational text.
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

export { analyzeStreamHybrid };