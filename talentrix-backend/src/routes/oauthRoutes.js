const express = require('express');
const { oauthStart, oauthCallback } = require('../controllers/oauthController');
const router = express.Router();
router.get('/:provider/start', oauthStart);
router.get('/:provider/callback', oauthCallback);
module.exports = router;
