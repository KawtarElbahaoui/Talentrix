const express = require('express');
const rateLimit = require('express-rate-limit');
const { register, login, refresh, logout, me, registerStudentOnboarding, registerSchoolOnboarding } = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const { uploadCV } = require('../middleware/upload');

const router = express.Router();

// Anti brute-force sur le login : max 10 tentatives / 15 min / IP
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { success: false, message: 'Trop de tentatives, réessayez dans 15 minutes.' },
  standardHeaders: true,
  legacyHeaders: false,
});

router.post('/register', register);
router.post('/register/student-onboarding', uploadCV.single('cv'), registerStudentOnboarding);
router.post('/register/school-onboarding', registerSchoolOnboarding);
router.post('/login', loginLimiter, login);
router.post('/refresh', refresh);
router.post('/logout', logout);
router.get('/me', authenticate, me);

module.exports = router;
