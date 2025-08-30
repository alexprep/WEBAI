// backend/routes/botRoutes.js
const express = require('express');
const router = express.Router();
const botController = require('../controllers/botController');
const authMiddleware = require('../middleware/authMiddleware');

// Get all bots
router.get('/', authMiddleware, botController.getAllBots);

// Get a single bot by ID
router.get('/:id', authMiddleware, botController.getBotById);

// Purchase a bot
router.post('/:id/purchase', authMiddleware, botController.purchaseBot);

// Get user's purchased bots
router.get('/user/purchased', authMiddleware, botController.getUserBots);

module.exports = router;