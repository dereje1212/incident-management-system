const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const UserSchema = new mongoose.Schema({

  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 3
  },

  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },

  firstName: {
    type: String,
    required: true,
    trim: true
  },

  lastName: {
    type: String,
    required: true,
    trim: true
  },

  password: {
    type: String,
    required: true,
    minlength: 6,
    select: false
  },

  role: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Role",
    required: true
  },

  organization: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Organization",
    required: true

  },

  isActive: {
    type: Boolean,
    default: true
  },
  signature: {
    type: String,  // Stores base64 image data
    required: false
  },

  lastLogin: Date,

  profilePicture: String,

  preferences: {
    theme: {
      type: String,
      enum: ["light", "dark"],
      default: "light"
    },
    notifications: {
      type: Boolean,
      default: true
    },
    language: {
      type: String,
      default: "en"
    }
  }

}, {
  timestamps: true
});


// ===============================
// Password Hash Middleware
// ===============================
UserSchema.pre("save", async function (next) {

  if (!this.isModified("password")) return next();

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();

  } catch (error) {
    next(error);
  }

});


// ===============================
// Password Compare Method
// ===============================
UserSchema.methods.comparePassword = async function (password) {

  return await bcrypt.compare(password, this.password);

};


// ===============================
// JWT Token Generator
// ===============================
UserSchema.methods.generateAuthToken = function () {

  return jwt.sign(
    {
      id: this._id,
      role: this.role
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "1d"
    }
  );

};


// ===============================
// Authentication Helper
// ===============================
UserSchema.statics.findByCredentials = async function (username, password) {

  const user = await this.findOne({
    $or: [
      { username },
      { email: username }
    ]
  }).select("+password");

  if (!user) {
    throw new Error("Invalid login credentials");
  }

  const isMatch = await user.comparePassword(password);

  if (!isMatch) {
    throw new Error("Invalid login credentials");
  }

  if (!user.isActive) {
    throw new Error("Account is deactivated");
  }

  return user;
};


// ===============================
// Auto Populate Role
// ===============================
UserSchema.pre(/^find/, function (next) {

  this.populate("role", "name permissions");

  next();

});


module.exports = mongoose.model("User", UserSchema);
