const express = require('express');
const { getDashboard, getDepartments, getStudents, getPartners, getAnalytics } = require('../controllers/schoolController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate, authorize('SCHOOL'));

router.get('/dashboard', getDashboard);
router.get('/departments', getDepartments);
router.get('/students', getStudents);
router.get('/partners', getPartners);
router.get('/analytics', getAnalytics);

module.exports = router;
