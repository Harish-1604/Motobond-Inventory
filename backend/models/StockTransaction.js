
const mongoose = require("mongoose");

const stockTransactionSchema = new mongoose.Schema(
  {
    transactionType: {
      type: String,
      enum: ["receipt", "cut", "adjustment", "damage"],
      required: true,
    },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    roll: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Roll",
      default: null,
    },
    vendor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vendor",
      default: null,
    },
    quantity: {
      type: Number,
      default: 1,
      min: 0,
    },
    length: {
      type: Number,
      required: true,
      min: 0,
    },
    previousLength: {
      type: Number,
      default: 0,
    },
    remainingLength: {
      type: Number,
      default: 0,
    },
    purchasePrice: {
      type: Number,
      default: 0,
    },
    notes: {
      type: String,
      default: "",
    },
    transactionDate: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

stockTransactionSchema.index({ product: 1, transactionDate: -1 });

module.exports = mongoose.model(
  "StockTransaction",
  stockTransactionSchema
);
