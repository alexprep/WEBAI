// backend/controllers/websiteController.js
const Website = require('../models/Website');
const User = require('../models/User');

// Get all websites for a user
exports.getWebsites = async (req, res) => {
  try {
    const websites = await Website.find({ owner: req.user.id });
    
    res.status(200).json({
      success: true,
      count: websites.length,
      websites,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get a single website
exports.getWebsite = async (req, res) => {
  try {
    const website = await Website.findOne({
      _id: req.params.id,
      owner: req.user.id,
    });
    
    if (!website) {
      return res.status(404).json({ message: 'Website not found' });
    }
    
    res.status(200).json({
      success: true,
      website,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create a new website
exports.createWebsite = async (req, res) => {
  try {
    const { name, prompt, content } = req.body;
    
    // Check if user has enough credits
    const user = await User.findById(req.user.id);
    if (user.credits < 1) {
      return res.status(403).json({ message: 'Not enough credits' });
    }
    
    // Create website
    const website = await Website.create({
      name,
      prompt,
      content,
      owner: req.user.id,
    });
    
    // Deduct one credit from user
    user.credits -= 1;
    await user.save();
    
    res.status(201).json({
      success: true,
      website,
      credits: user.credits,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update a website
exports.updateWebsite = async (req, res) => {
  try {
    const { name, prompt, content } = req.body;
    
    // Find website
    const website = await Website.findOne({
      _id: req.params.id,
      owner: req.user.id,
    });
    
    if (!website) {
      return res.status(404).json({ message: 'Website not found' });
    }
    
    // Update website
    const updatedWebsite = await Website.findByIdAndUpdate(
      req.params.id,
      { name, prompt, content },
      { new: true, runValidators: true }
    );
    
    res.status(200).json({
      success: true,
      website: updatedWebsite,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete a website
exports.deleteWebsite = async (req, res) => {
  try {
    // Find website
    const website = await Website.findOne({
      _id: req.params.id,
      owner: req.user.id,
    });
    
    if (!website) {
      return res.status(404).json({ message: 'Website not found' });
    }
    
    // Delete website
    await Website.findByIdAndDelete(req.params.id);
    
    res.status(200).json({
      success: true,
      message: 'Website deleted successfully',
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Publish a website
exports.publishWebsite = async (req, res) => {
  try {
    // Find website
    const website = await Website.findOne({
      _id: req.params.id,
      owner: req.user.id,
    });
    
    if (!website) {
      return res.status(404).json({ message: 'Website not found' });
    }
    
    // Update website to published
    const updatedWebsite = await Website.findByIdAndUpdate(
      req.params.id,
      { published: true },
      { new: true }
    );
    
    res.status(200).json({
      success: true,
      website: updatedWebsite,
      message: 'Website published successfully',
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get published website by subdomain
exports.getPublishedWebsite = async (req, res) => {
  try {
    const { subdomain } = req.params;
    
    const website = await Website.findOne({
      subdomain,
      published: true,
    });
    
    if (!website) {
      return res.status(404).json({ message: 'Website not found' });
    }
    
    // Set content type to HTML and send the website content
    res.set('Content-Type', 'text/html');
    res.send(website.content);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};