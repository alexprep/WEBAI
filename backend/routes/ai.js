// backend/routes/ai.js
const express = require('express');
const {
  generateWebsite,
  fixError,
  generateImage,
} = require('../controllers/aiController');
const { protect } = require('../controllers/authController');

const router = express.Router();

// All routes below require authentication
router.use(protect);

router.post('/generate', generateWebsite);
router.post('/fix', fixError);
router.post('/generate-image', generateImage);

module.exports = router;