const express = require('express');
const { getSuggestedCompanies } = require('../controllers/companiesController');

const router = express.Router();

router.get('/suggested', getSuggestedCompanies);

module.exports = router;
