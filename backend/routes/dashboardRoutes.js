const express = require("express");
const router = express.Router();

const Product = require("../models/Product");
const Roll = require("../models/Roll");
const StockTransaction = require("../models/StockTransaction");

// GET dashboard statistics
router.get("/", async (req, res) => {
  try {
    const [
      productCount,
      availableRollCount,
      stockTotals,
      inventoryValues,
      products,
      recentTransactions,
    ] = await Promise.all([
      Product.countDocuments({ isActive: true }),

      Roll.countDocuments({ status: "available" }),

      Roll.aggregate([
        { $match: { status: "available" } },
        {
          $group: {
            _id: null,
            totalMetres: { $sum: "$remainingLength" },
          },
        },
      ]),

      Roll.aggregate([
        { $match: { status: "available" } },
        {
          $group: {
            _id: null,
            totalValue: {
              $sum: {
                $multiply: [
                  "$purchasePrice",
                  {
                    $divide: [
                      "$remainingLength",
                      "$originalLength",
                    ],
                  },
                ],
              },
            },
          },
        },
      ]),

      Product.find({ isActive: true }).lean(),

      StockTransaction.find()
        .populate("product", "name sku")
        .populate("roll", "rollId")
        .populate("vendor", "name")
        .sort({ transactionDate: -1 })
        .limit(10),
    ]);

    const rollCounts = await Roll.aggregate([
      { $match: { status: "available" } },
      {
        $group: {
          _id: "$product",
          count: { $sum: 1 },
        },
      },
    ]);

    const countMap = {};
    rollCounts.forEach((item) => {
      countMap[item._id.toString()] = item.count;
    });

    const lowStockProducts = products
      .map((product) => ({
        ...product,
        availableRolls: countMap[product._id.toString()] || 0,
      }))
      .filter(
        (product) =>
          product.availableRolls <= product.minimumStock
      );

    res.json({
      productCount,
      availableRollCount,
      totalMetres: stockTotals[0]?.totalMetres || 0,
      inventoryValue: inventoryValues[0]?.totalValue || 0,
      lowStockCount: lowStockProducts.length,
      lowStockProducts,
      recentTransactions,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;