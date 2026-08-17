const express = require('express');
const {
  getDashboard,
  getProfile,
  updateProfile,
  updatePreferences,
  getMatchingCompanies,
  followCompanies,
  updatePassword,
  deleteAccount,
} = require('../controllers/studentController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate, authorize('STUDENT'));

router.get('/dashboard', getDashboard);
router.get('/profile', getProfile);
router.patch('/profile', updateProfile);
router.patch('/preferences', updatePreferences);
router.get('/matching-companies', getMatchingCompanies);
router.post('/follow-companies', followCompanies);
router.patch('/settings/password', updatePassword);
router.delete('/account', deleteAccount);

module.exports = router;
