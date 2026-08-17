const express = require('express');
const { getDashboardStats, getAnalytics } = require('../controllers/companyAnalyticsController');
const { getSettings, updateCompanyInfo, updatePassword } = require('../controllers/companySettingsController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/dashboard', authenticate, authorize('COMPANY'), getDashboardStats);
router.get('/analytics', authenticate, authorize('COMPANY'), getAnalytics);
router.get('/settings', authenticate, authorize('COMPANY'), getSettings);
router.patch('/settings', authenticate, authorize('COMPANY'), updateCompanyInfo);
router.patch('/settings/password', authenticate, authorize('COMPANY'), updatePassword);

module.exports = router;
