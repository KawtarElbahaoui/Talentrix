const express = require('express');
const { chat } = require('../controllers/assistantController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

router.post('/chat', authenticate, authorize('STUDENT'), chat);

module.exports = router;
