const express = require("express");
const router = express.Router();
const StockTransaction = require("../models/StockTransaction");

// GET stock transaction history
router.get("/", async (req, res) => {
  try {
    const { product, type, limit } = req.query;
    const filter = {};

    if (product) filter.product = product;
    if (type) filter.transactionType = type;

    const transactions = await StockTransaction.find(filter)
      .populate("product", "name sku")
      .populate("roll", "rollId")
      .populate("vendor", "name")
      .sort({ transactionDate: -1 })
      .limit(Math.min(Number(limit) || 100, 500));

    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;