const User = require('../models/User');

// Purchase credits controller
exports.purchaseCredits = async (req, res) => {
  try {
    const userId = req.user.id;
    const { amount } = req.body; // amount in dollars

    if (!amount || amount <= 0) {
      return res.status(400).json({ message: 'Invalid purchase amount' });
    }

    // Calculate credits to add: $50 = 10,000 credits
    const creditsToAdd = Math.floor((amount / 50) * 10000);

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.credits += creditsToAdd;
    await user.save();

    res.status(200).json({
      success: true,
      message: `Purchased ${creditsToAdd} credits successfully`,
      credits: user.credits,
    });
  } catch (error) {
    console.error('Error purchasing credits:', error);
    res.status(500).json({ message: 'Failed to purchase credits' });
  }
};
