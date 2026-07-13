const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    youtubeUrl: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ['PENDING', 'DOWNLOADING', 'EXTRACTING_FRAMES', 'AI_ANALYZING', 'EXPORTING_CLIPS', 'COMPLETED', 'FAILED'],
        default: 'PENDING'
    },
    clips: [{
        type: String // File paths to the generated clips
    }],
    message: {
        type: String // For error messages or AI feedback
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Project', projectSchema);
