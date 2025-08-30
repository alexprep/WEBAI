const Bot = require('../models/Bot');
const User = require('../models/User');

// Update bot details
exports.updateBot = async (req, res) => {
  try {
    const botId = req.params.botId;
    const updateData = req.body;
    const userId = req.user.id;

    const bot = await Bot.findById(botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }

    // Check if bot is paid and user has enough credits
    if (bot.price > 0) {
      const user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      if (user.credits < bot.price) {
        return res.status(403).json({ message: 'Insufficient credits to update this paid bot' });
      }

      // Deduct credits for paid bot update
      user.credits -= bot.price;
      await user.save();
    }

    // Update bot fields
    Object.assign(bot, updateData);
    await bot.save();

    res.status(200).json({
      success: true,
      message: 'Bot updated successfully',
      bot,
    });
  } catch (error) {
    console.error('Error updating bot:', error);
    res.status(500).json({ message: 'Failed to update bot' });
  }
};

// Remove bot
exports.removeBot = async (req, res) => {
  try {
    const botId = req.params.botId;
    const userId = req.user.id;

    const bot = await Bot.findById(botId);
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }

    // Check if bot is paid and user has enough credits
    if (bot.price > 0) {
      const user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      if (user.credits < bot.price) {
        return res.status(403).json({ message: 'Insufficient credits to remove this paid bot' });
      }

      // Deduct credits for paid bot removal
      user.credits -= bot.price;
      await user.save();
    }

    await bot.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Bot removed successfully',
    });
  } catch (error) {
    console.error('Error removing bot:', error);
    res.status(500).json({ message: 'Failed to remove bot' });
  }
};
