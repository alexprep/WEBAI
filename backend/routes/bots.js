const express = require('express');
const router = express.Router();
const { protect } = require('../controllers/authController');
const botController = require('../controllers/botController');

// Get all bots
router.get('/', protect, botController.getAllBots);

// Get a single bot by ID
router.get('/:id', protect, botController.getBotById);

// Purchase a bot
router.post('/:id/purchase', protect, botController.purchaseBot);

// Get user's purchased bots
router.get('/user/purchased', protect, botController.getUserBots);

module.exports = router;
