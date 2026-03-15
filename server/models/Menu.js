const mongoose = require("mongoose");

const MenuSchema = new mongoose.Schema({
  name: String,
  key: String,
  path: String,
  icon: String,
  group: String,
  order: Number,
  isActive: {
    type: Boolean,
    default: true
  }
});

module.exports = mongoose.model("Menu", MenuSchema);