const express = require('express');
const { applyToOffer, getMyApplications, updateApplicationStatus, getApplicationDetail } = require('../controllers/applicationController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

router.post('/', authenticate, authorize('STUDENT'), applyToOffer);
router.get('/mine', authenticate, authorize('STUDENT'), getMyApplications);
router.get('/:id', authenticate, authorize('COMPANY'), getApplicationDetail);
router.patch('/:id/status', authenticate, authorize('COMPANY'), updateApplicationStatus);

module.exports = router;
