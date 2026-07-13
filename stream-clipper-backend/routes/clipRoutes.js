const express = require('express');
const { generateClips, getClipStatus, getUserStats } = require('../controllers/clipController');
const { protect } = require('../middleware/auth'); // Need to ensure auth middleware exists

const router = express.Router();

// All clip routes require authentication
router.use(protect);

router.post('/generate', generateClips);
router.get('/status/:id', getClipStatus);
router.get('/stats', getUserStats);

module.exports = router;
