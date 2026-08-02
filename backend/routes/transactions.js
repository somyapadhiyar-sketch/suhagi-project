const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Transaction = require('../models/Transaction');
const auth = require('../middleware/auth');

// Middleware to check DB connection
const checkDbConnection = (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ 
      message: 'Database is connecting or MONGODB_URI is not configured in Render Environment settings yet.' 
    });
  }
  next();
};

router.use(checkDbConnection);
router.use(auth); // Protect all transaction routes with JWT authentication

// Get user's transactions
router.get('/', async (req, res) => {
  try {
    const { search, category, startDate, endDate } = req.query;
    let query = { userId: req.user.id };

    if (search) {
      query.description = { $regex: search, $options: 'i' };
    }
    if (category && category !== 'All') {
      query.category = category;
    }
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const transactions = await Transaction.find(query).sort({ date: -1 });
    res.json(transactions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create a transaction for logged in user
router.post('/', async (req, res) => {
  if (!req.body.amount || Number(req.body.amount) <= 0) {
    return res.status(400).json({ message: 'Amount must be a positive number greater than ₹0.' });
  }

  const transaction = new Transaction({
    ...req.body,
    amount: Math.abs(Number(req.body.amount)),
    userId: req.user.id
  });
  try {
    const newTransaction = await transaction.save();
    res.status(201).json(newTransaction);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Update a transaction (only if owned by user)
router.put('/:id', async (req, res) => {
  if (req.body.amount && Number(req.body.amount) <= 0) {
    return res.status(400).json({ message: 'Amount must be a positive number greater than ₹0.' });
  }

  try {
    const updateData = { ...req.body };
    if (updateData.amount) {
      updateData.amount = Math.abs(Number(updateData.amount));
    }

    const updatedTransaction = await Transaction.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      updateData,
      { new: true }
    );
    if (!updatedTransaction) return res.status(404).json({ message: 'Transaction not found or unauthorized' });
    res.json(updatedTransaction);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Delete a transaction (only if owned by user)
router.delete('/:id', async (req, res) => {
  try {
    const transaction = await Transaction.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!transaction) return res.status(404).json({ message: 'Transaction not found or unauthorized' });
    res.json({ message: 'Transaction deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
