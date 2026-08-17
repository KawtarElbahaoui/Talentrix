const express = require('express');
const { scheduleInterview, getCompanyInterviews, cancelInterview } = require('../controllers/interviewController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

router.post('/', authenticate, authorize('COMPANY'), scheduleInterview);
router.get('/mine', authenticate, authorize('COMPANY'), getCompanyInterviews);
router.patch('/:id/cancel', authenticate, authorize('COMPANY'), cancelInterview);

module.exports = router;
