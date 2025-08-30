// backend/seed.js
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Bot = require('./models/Bot');

// Load environment variables
dotenv.config();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ai-website-builder', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
  .then(() => console.log('Connected to MongoDB for seeding'))
  .catch(err => console.error('MongoDB connection error:', err));

// Sample bot data
const botData = [
  {
    name: 'SEO Optimizer',
    description: 'Automatically optimizes your website for search engines',
    price: 50,
    isActive: true,
    features: [
      'Keyword analysis',
      'Meta tag optimization',
      'Content suggestions',
      'Performance reports'
    ]
  },
  {
    name: 'Content Writer',
    description: 'AI-powered content generation for your website',
    price: 75,
    isActive: true,
    features: [
      'Blog post generation',
      'Product descriptions',
      'SEO-friendly content',
      'Multiple tones and styles'
    ]
  },
  {
    name: 'Analytics Dashboard',
    description: 'Comprehensive analytics for your website traffic',
    price: 60,
    isActive: true,
    features: [
      'Real-time visitor tracking',
      'Conversion analytics',
      'User behavior insights',
      'Custom reports'
    ]
  },
  {
    name: 'Social Media Manager',
    description: 'Automate your social media presence',
    price: 45,
    isActive: true,
    features: [
      'Post scheduling',
      'Content suggestions',
      'Performance analytics',
      'Multi-platform support'
    ]
  },
  {
    name: 'E-commerce Helper',
    description: 'Tools to enhance your online store',
    price: 80,
    isActive: true,
    features: [
      'Product recommendation engine',
      'Abandoned cart recovery',
      'Pricing optimization',
      'Inventory management'
    ]
  },
  {
    name: 'Form Builder',
    description: 'Create custom forms for your website',
    price: 35,
    isActive: true,
    features: [
      'Drag-and-drop interface',
      'Custom validation rules',
      'Data export options',
      'Integration with popular CRMs'
    ]
  }
];

// Seed function
const seedBots = async () => {
  try {
    // Clear existing bots
    await Bot.deleteMany({});
    console.log('Cleared existing bots');
    
    // Insert new bots
    const createdBots = await Bot.insertMany(botData);
    console.log(`Seeded ${createdBots.length} bots successfully`);
    
    // Close the connection
    mongoose.connection.close();
  } catch (error) {
    console.error('Error seeding bots:', error);
    process.exit(1);
  }
};

// Run the seed function
seedBots();