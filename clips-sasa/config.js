import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const CONFIG = {
    PATHS: {
        ROOT: __dirname,
        YTDLP: path.resolve(__dirname, 'yt-dlp'),
        FFMPEG: path.resolve(__dirname, 'ffmpeg'),
        INPUT_DIR: path.resolve(__dirname, 'input_video'),
        FRAMES_DIR: path.resolve(__dirname, 'extracted_frames'),
        CLIPS_DIR: path.resolve(__dirname, 'viral_clips')
    },
    FILES: {
        PROXY_VIDEO: 'proxy_low_quality.mp4',
        PROCESSED_VIDEO: 'processed_480p.mp4',
        AUDIO_TRACK: 'stream_audio.mp3'
    },
    GEMINI: {
        MODEL: 'gemini-2.5-flash-lite',
        MAX_RETRIES: 3,
        MIN_HYPE_SCORE: 8.0,
        MAX_CLIPS: 6
    },
    CLIPS: {
        MIN_DURATION: 35,
        PADDING_START: 4,
        PADDING_END: 12
    }
};
