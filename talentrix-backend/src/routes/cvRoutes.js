const express = require('express');
const { uploadCV, getMyCVs, getCVAnalysis, previewAnalyzeCV } = require('../controllers/cvController');
const { authenticate, authorize } = require('../middleware/auth');
const { uploadCV: uploadMiddleware } = require('../middleware/upload');

const router = express.Router();

router.post('/preview-analyze', uploadMiddleware.single('cv'), previewAnalyzeCV);
router.post('/upload', authenticate, authorize('STUDENT'), uploadMiddleware.single('cv'), uploadCV);
router.get('/mine', authenticate, authorize('STUDENT'), getMyCVs);
router.get('/:id/analysis', authenticate, getCVAnalysis);

module.exports = router;
