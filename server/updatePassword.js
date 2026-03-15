// updatePassword.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();
const User = require('./models/User'); // adjust path if needed
const Role = require('./models/Role'); 

async function updatePassword(username, newPassword) {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });

    const user = await User.findOne({ username }).select('+password');
    if (!user) {
      console.log('User not found');
      return;
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    user.password = hashedPassword;
    await user.save();

    console.log(`Password updated successfully for ${username}`);
    console.log(`Hashed password: ${hashedPassword}`); // <-- This line prints the hash

    mongoose.disconnect();
  } catch (error) {
    console.error(error);
  }
}

// Usage: node updatePassword.js
updatePassword('kefe', 'Pass123');