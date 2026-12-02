
const mongoose = require("mongoose");

const vendorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    contactPerson: {
      type: String,
      default: "",
    },
    phone: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      default: "",
      lowercase: true,
    },
    address: {
      type: String,
      default: "",
    },
    gstNumber: {
      type: String,
      default: "",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Vendor", vendorSchema);
