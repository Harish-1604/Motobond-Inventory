
const express = require("express");
const mongoose = require("mongoose");
const { randomBytes } = require("crypto");

const router = express.Router();

const Product = require("../models/Product");
const Vendor = require("../models/Vendor");
const Roll = require("../models/Roll");
const StockTransaction = require("../models/StockTransaction");

// GET all rolls, with optional product filter
router.get("/", async (req, res) => {
  try {
    const filter = {};

    if (req.query.product) {
      filter.product = req.query.product;
    }

    if (req.query.status) {
      filter.status = req.query.status;
    }

    const rolls = await Roll.find(filter)
      .populate("product", "name sku")
      .populate("vendor", "name")
      .sort({ createdAt: -1 });

    res.json(rolls);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// RECEIVE STOCK: create one unique record per roll
router.post("/receipt", async (req, res) => {
  const {
    productId,
    vendorId,
    rollCount,
    lengthPerRoll,
    purchasePrice,
    notes,
  } = req.body;

  if (
    !mongoose.isValidObjectId(productId) ||
    !Number.isInteger(Number(rollCount)) ||
    Number(rollCount) < 1 ||
    !Number.isFinite(Number(lengthPerRoll)) ||
    Number(lengthPerRoll) <= 0
  ) {
    return res.status(400).json({
      message: "Enter a valid product, roll count and roll length.",
    });
  }

  if (
    purchasePrice !== undefined &&
    (!Number.isFinite(Number(purchasePrice)) || Number(purchasePrice) < 0)
  ) {
    return res.status(400).json({ message: "Invalid purchase price." });
  }

  if (vendorId && !mongoose.isValidObjectId(vendorId)) {
    return res.status(400).json({ message: "Invalid vendor." });
  }

  const session = await mongoose.startSession();

  try {
    let createdRolls = [];

    await session.withTransaction(async () => {
      const product = await Product.findOne({
        _id: productId,
        isActive: true,
      }).session(session);

      if (!product) {
        throw new Error("Active product not found.");
      }

      if (vendorId) {
        const vendor = await Vendor.findOne({
          _id: vendorId,
          isActive: true,
        }).session(session);

        if (!vendor) {
          throw new Error("Active vendor not found.");
        }
      }

      const count = Number(rollCount);
      const length = Number(lengthPerRoll);
      const price = Number(purchasePrice || 0);

      const rolls = Array.from({ length: count }, (_, index) => ({
        rollId: `MB-${Date.now()}-${randomBytes(3).toString("hex")}-${index + 1}`,
        product: productId,
        vendor: vendorId || null,
        originalLength: length,
        remainingLength: length,
        purchasePrice: price,
        status: "available",
      }));

      createdRolls = await Roll.create(rolls, {
        session,
        ordered: true,
      });

      await StockTransaction.create(
        [
          {
            transactionType: "receipt",
            product: productId,
            vendor: vendorId || null,
            quantity: count,
            length: length * count,
            purchasePrice: price,
            notes: notes || "Stock received",
          },
        ],
        {
          session,
          ordered: true,
        }
      );
    });

    res.status(201).json({
      message: "Stock received successfully.",
      rolls: createdRolls,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  } finally {
    await session.endSession();
  }
});

// CUT TAPE: update one selected roll only
router.post("/cut", async (req, res) => {
  const { rollId, cutLength, notes } = req.body;

  if (
    !mongoose.isValidObjectId(rollId) ||
    !Number.isFinite(Number(cutLength)) ||
    Number(cutLength) <= 0
  ) {
    return res.status(400).json({
      message: "Select a valid roll and enter a positive cutting length.",
    });
  }

  const session = await mongoose.startSession();

  try {
    let updatedRoll;
    const length = Number(cutLength);

    await session.withTransaction(async () => {
      const roll = await Roll.findOne({
        _id: rollId,
        status: "available",
      }).session(session);

      if (!roll) {
        throw new Error("Available roll not found.");
      }

      if (length > roll.remainingLength) {
        throw new Error(
          `Cannot cut ${length} metres. This roll has only ${roll.remainingLength} metres remaining.`
        );
      }

      const previousLength = roll.remainingLength;
      const remainingLength = previousLength - length;

      updatedRoll = await Roll.findOneAndUpdate(
        {
          _id: rollId,
          status: "available",
          remainingLength: { $gte: length },
        },
        {
          $set: {
            remainingLength,
            status: remainingLength === 0 ? "consumed" : "available",
          },
        },
        { new: true, session, runValidators: true }
      );

      if (!updatedRoll) {
        throw new Error("Roll changed during cutting. Please try again.");
      }

      await StockTransaction.create(
        [
          {
            transactionType: "cut",
            product: roll.product,
            roll: roll._id,
            quantity: 1,
            length,
            previousLength,
            remainingLength,
            notes: notes || "Tape cut",
          },
        ],
        {
          session,
          ordered: true,
        }
      );
    });

    res.json({
      message: "Tape cut recorded successfully.",
      roll: updatedRoll,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  } finally {
    await session.endSession();
  }
});
// MARK ONE ROLL AS DAMAGED
router.post("/damage", async (req, res) => {
  const { rollId, notes } = req.body;

  if (!mongoose.isValidObjectId(rollId)) {
    return res.status(400).json({ message: "Select a valid roll." });
  }

  const session = await mongoose.startSession();

  try {
    let damagedRoll;

    await session.withTransaction(async () => {
      const roll = await Roll.findOne({
        _id: rollId,
        status: "available",
      }).session(session);

      if (!roll) {
        throw new Error("Available roll not found.");
      }

      const previousLength = roll.remainingLength;

      damagedRoll = await Roll.findOneAndUpdate(
        { _id: rollId, status: "available" },
        { $set: { status: "damaged" } },
        { new: true, session, runValidators: true }
      );

      if (!damagedRoll) {
        throw new Error("Could not update the roll.");
      }

      await StockTransaction.create(
        [
          {
            transactionType: "damage",
            product: roll.product,
            roll: roll._id,
            quantity: 1,
            length: previousLength,
            previousLength,
            remainingLength: 0,
            notes: notes || "Roll marked as damaged",
          },
        ],
        { session, ordered: true }
      );
    });

    res.json({
      message: "Roll marked as damaged successfully.",
      roll: damagedRoll,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  } finally {
    await session.endSession();
  }
});
module.exports = router;
