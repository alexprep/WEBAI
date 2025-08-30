const express = require('express');
const router = express.Router();
const { purchaseCredits } = require('../controllers/paymentsController');
const { protect } = require('../controllers/authController');

router.post('/purchase', protect, purchaseCredits);

module.exports = router;
