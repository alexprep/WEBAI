// backend/controllers/botController.js
const Bot = require('../models/Bot');
const User = require('../models/User');

// Get all bots
exports.getAllBots = async (req, res) => {
  try {
    const bots = await Bot.find({ isActive: true });
    res.status(200).json(bots);
  } catch (error) {
    console.error('Error fetching bots:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get a single bot by ID
exports.getBotById = async (req, res) => {
  try {
    const bot = await Bot.findById(req.params.id);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    res.status(200).json(bot);
  } catch (error) {
    console.error('Error fetching bot:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Purchase a bot
exports.purchaseBot = async (req, res) => {
  try {
    const userId = req.user.id;
    const botId = req.params.id;

    // Find the bot
    const bot = await Bot.findById(botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }

    // Find the user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check if user has enough credits
    if (user.credits < bot.price) {
      return res.status(400).json({ message: 'Insufficient credits' });
    }

    // Check if user already owns this bot
    if (user.purchasedBots && user.purchasedBots.includes(botId)) {
      return res.status(400).json({ message: 'Bot already purchased' });
    }

    // Update user's credits and add bot to purchased bots
    user.credits -= bot.price;
    if (!user.purchasedBots) {
      user.purchasedBots = [];
    }
    user.purchasedBots.push(botId);
    await user.save();

    res.status(200).json({ 
      message: 'Bot purchased successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        credits: user.credits,
        purchasedBots: user.purchasedBots
      }
    });
  } catch (error) {
    console.error('Error purchasing bot:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get user's purchased bots
exports.getUserBots = async (req, res) => {
  try {
    const userId = req.user.id;

    // Find the user and populate purchased bots
    const user = await User.findById(userId).populate('purchasedBots');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.status(200).json(user.purchasedBots || []);
  } catch (error) {
    console.error('Error fetching user bots:', error);
    res.status(500).json({ message: 'Server error' });
  }
};