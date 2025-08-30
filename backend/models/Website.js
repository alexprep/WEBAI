// backend/models/Website.js
const mongoose = require('mongoose');

const websiteSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Website name is required'],
    trim: true,
  },
  prompt: {
    type: String,
    required: [true, 'Prompt is required'],
  },
  content: {
    type: String,
    required: [true, 'Content is required'],
  },
  thumbnail: {
    type: String,
  },
  subdomain: {
    type: String,
    unique: true,
    sparse: true,
  },
  published: {
    type: Boolean,
    default: false,
  },
  publishedAt: {
    type: Date,
  },
  customDomain: {
    type: String,
    sparse: true,
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Update the updatedAt field before saving
websiteSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  
  // If published status is changing to true, set publishedAt
  if (this.isModified('published') && this.published === true && !this.publishedAt) {
    this.publishedAt = Date.now();
  }
  
  next();
});

// Generate a unique subdomain if one doesn't exist
websiteSchema.pre('save', async function(next) {
  if (!this.subdomain && this.name) {
    let subdomain = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
    
    // Check if subdomain is unique
    let existingWebsite = await this.constructor.findOne({ subdomain });
    let counter = 1;
    
    while (existingWebsite) {
      subdomain = `${subdomain}-${counter}`;
      existingWebsite = await this.constructor.findOne({ subdomain });
      counter++;
    }
    
    this.subdomain = subdomain;
  }
  
  next();
});

module.exports = mongoose.model('Website', websiteSchema);