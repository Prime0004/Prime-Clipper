const Project = require('../models/Project');
const { processVideo } = require('../services/clipper/index');

exports.generateClips = async (req, res, next) => {
    try {
        const { youtubeUrl } = req.body;
        if (!youtubeUrl) {
            return res.status(400).json({ success: false, error: 'YouTube URL is required' });
        }

        // Create the project in database
        const project = await Project.create({
            userId: req.user.id, // Assumes authentication middleware sets req.user
            youtubeUrl,
            status: 'PENDING'
        });

        // Trigger processing asynchronously (do not await)
        processVideo(youtubeUrl, async (progressStatus) => {
            // Update progress in DB
            await Project.findByIdAndUpdate(project._id, { status: progressStatus });
        }).then(async (result) => {
            if (result.success) {
                await Project.findByIdAndUpdate(project._id, {
                    status: 'COMPLETED',
                    clips: result.clips,
                    message: result.message || 'Clips generated successfully'
                });
            } else {
                await Project.findByIdAndUpdate(project._id, {
                    status: 'FAILED',
                    message: result.message || 'Failed to generate clips'
                });
            }
        }).catch(async (error) => {
            console.error(`Project ${project._id} failed:`, error);
            await Project.findByIdAndUpdate(project._id, {
                status: 'FAILED',
                message: error.message
            });
        });

        // Return immediately with the project ID
        res.status(202).json({
            success: true,
            data: {
                projectId: project._id,
                status: project.status
            }
        });

    } catch (error) {
        next(error);
    }
};

exports.getClipStatus = async (req, res, next) => {
    try {
        const project = await Project.findById(req.params.id);
        if (!project) {
            return res.status(404).json({ success: false, error: 'Project not found' });
        }

        // Optional: Ensure the user requesting is the owner
        if (project.userId.toString() !== req.user.id) {
            return res.status(403).json({ success: false, error: 'Not authorized to view this project' });
        }

        res.status(200).json({
            success: true,
            data: project
        });
    } catch (error) {
        next(error);
    }
};

exports.getUserStats = async (req, res, next) => {
    try {
        const projects = await Project.find({ userId: req.user.id }).sort({ createdAt: -1 });
        
        const streamsProcessed = projects.length;
        let clipsGenerated = 0;
        let recentClips = [];
        
        projects.forEach(project => {
            if (project.status === 'COMPLETED' && project.clips && Array.isArray(project.clips)) {
                clipsGenerated += project.clips.length;
                project.clips.forEach((clipPath, idx) => {
                    let videoId = 'Video';
                    if (project.youtubeUrl && project.youtubeUrl.includes('v=')) {
                        videoId = project.youtubeUrl.split('v=')[1].substring(0, 8);
                    } else if (project.youtubeUrl) {
                        videoId = project.youtubeUrl.substring(0, 8);
                    }
                    
                    let finalUrl = clipPath;
                    if (!clipPath.startsWith('http')) {
                        const fileName = clipPath.split('/').pop();
                        finalUrl = `http://localhost:8000/api/static/clips/${fileName}`;
                    }
                    
                    recentClips.push({
                        title: `Clip ${idx + 1} - ${videoId}`,
                        url: finalUrl,
                        createdAt: project.createdAt
                    });
                });
            }
        });

        // Return up to 100 recent clips instead of just 3
        recentClips = recentClips.slice(0, 100);

        res.status(200).json({
            success: true,
            data: {
                streamsProcessed,
                clipsGenerated,
                recentClips
            }
        });
    } catch (error) {
        next(error);
    }
};
