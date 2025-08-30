// backend/routes/websites.js
const express = require('express');
const {
  getWebsites,
  getWebsite,
  createWebsite,
  updateWebsite,
  deleteWebsite,
  publishWebsite,
  getPublishedWebsite,
} = require('../controllers/websiteController');
const { protect } = require('../controllers/authController');

const router = express.Router();

// All routes below require authentication
router.use(protect);

router.route('/')
  .get(getWebsites)
  .post(createWebsite);

router.route('/:id')
  .get(getWebsite)
  .put(updateWebsite)
  .delete(deleteWebsite);

router.post('/:id/publish', publishWebsite);

// Public route for viewing published websites
router.get('/published/:subdomain', getPublishedWebsite);

module.exports = router;