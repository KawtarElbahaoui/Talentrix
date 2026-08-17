const express = require('express');
const {
  createOffer,
  listOffers,
  getMyOffers,
  getOfferCandidates,
  getRecommendedCandidates,
  getOfferDetail,
  getRecommendedOffers,
  saveOffer,
  unsaveOffer,
} = require('../controllers/offerController');
const { authenticate, optionalAuthenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// --- Routes spécifiques AVANT les routes dynamiques /:id ---
router.get('/', listOffers);
router.get('/mine', authenticate, authorize('COMPANY'), getMyOffers);
router.get('/recommended', authenticate, authorize('STUDENT'), getRecommendedOffers);
router.get('/candidates/recommended', authenticate, authorize('COMPANY'), getRecommendedCandidates);

router.post('/', authenticate, authorize('COMPANY'), createOffer);

router.get('/:id', optionalAuthenticate, getOfferDetail);
router.get('/:id/candidates', authenticate, authorize('COMPANY'), getOfferCandidates);
router.post('/:id/save', authenticate, authorize('STUDENT'), saveOffer);
router.delete('/:id/save', authenticate, authorize('STUDENT'), unsaveOffer);

module.exports = router;
