// backend/routes/admin.js
const express = require('express');
const router = express.Router();
const { isAdmin } = require('../middleware/authMiddleware');
const Plan = require('../models/Plan');

// Get all plans
router.get('/plans', isAdmin, async (req, res) => {
  try {
    const plans = await Plan.find();
    res.json({ plans });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching plans' });
  }
});

// Create new plan
router.post('/plans', isAdmin, async (req, res) => {
  try {
    const { name, price, credits, features } = req.body;
    const plan = new Plan({
      name,
      price,
      credits,
      features
    });
    await plan.save();
    res.status(201).json({ plan });
  } catch (error) {
    res.status(500).json({ message: 'Error creating plan' });
  }
});

// Update plan
router.put('/plans/:id', isAdmin, async (req, res) => {
  try {
    const { name, price, credits, features } = req.body;
    const plan = await Plan.findByIdAndUpdate(
      req.params.id,
      { name, price, credits, features },
      { new: true }
    );
    if (!plan) {
      return res.status(404).json({ message: 'Plan not found' });
    }
    res.json({ plan });
  } catch (error) {
    res.status(500).json({ message: 'Error updating plan' });
  }
});

// Delete plan
router.delete('/plans/:id', isAdmin, async (req, res) => {
  try {
    const plan = await Plan.findByIdAndDelete(req.params.id);
    if (!plan) {
      return res.status(404).json({ message: 'Plan not found' });
    }
    res.json({ message: 'Plan deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting plan' });
  }
});

module.exports = router;
