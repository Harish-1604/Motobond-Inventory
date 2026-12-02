
const mongoose = require("mongoose");

const rollSchema = new mongoose.Schema(
  {
    rollId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    vendor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vendor",
      default: null,
    },
    originalLength: {
      type: Number,
      required: true,
      min: 0,
    },
    remainingLength: {
      type: Number,
      required: true,
      min: 0,
    },
    purchasePrice: {
      type: Number,
      default: 0,
      min: 0,
    },
    receivedAt: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ["available", "consumed", "damaged"],
      default: "available",
    },
  },
  { timestamps: true }
);

rollSchema.index({ product: 1, status: 1 });

module.exports = mongoose.model("Roll", rollSchema);
