const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const Role = require('../models/Role');
const Menu = require('../models/Menu');

// REGISTER NEW USER
// ============================================
exports.register = async (req, res) => {
  try {
    // Extract user data from request body
    const {
      username,
      email,
      password,
      firstName,
      lastName,
      role,
      organization,
      signature,
      ...otherData
    } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ email }, { username }]
    });

    if (existingUser) {
      // Determine which field is duplicate
      if (existingUser.email === email) {
        return res.status(400).json({
          error: 'Email already registered'
        });
      }
      if (existingUser.username === username) {
        return res.status(400).json({
          error: 'Username already taken'
        });
      }
    }

    // Create new user instance
    const user = new User({
      username,
      email,
      password, // Will be hashed by pre-save middleware
      firstName,
      lastName,
      role: role || 'reporter', // Default to reporter if not specified
      organization,
      signature,
      ...otherData
    });

    // Save to database
    await user.save();

    // Generate JWT token for auto-login after registration
    const token = user.generateAuthToken();

    // Return success with user data (excluding password)
    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        organization: user.organization,
        signature: user.signature,
        language: user.language
      },
      menus: user.role?.menus || []

    });

  } catch (error) {
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({ error: errors.join(', ') });
    }

    // Handle duplicate key errors
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      return res.status(400).json({
        error: `${field} already exists`
      });
    }

    // Generic error
    res.status(500).json({ error: error.message });
  }
};


// LOGIN USER - FIXED VERSION
exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;
  

    if (!username || !password) {
      return res.status(400).json({
        error: 'Please provide username and password'
      });
    }

    // Find user with password only
    const user = await User.findOne({ username })
      .select('+password')
      .populate('organization');

    if (!user) {
      return res.status(401).json({ error: 'Invalid login credentials' });
    }


    // Manually populate the role with menus
    if (user.role) {
      const Role = require('../models/Role');

      // Get the role ID (handle both object and string)
      const roleId = user.role._id || user.role;

      // Fetch the role with menus populated
      const populatedRole = await Role.findById(roleId)
        .populate({
          path: 'menus',
          model: 'Menu',
          select: '_id name path icon group'
        })
        .lean();


      // Replace the user's role with the populated one
      user.role = populatedRole;
    }

    // Check password
    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid login credentials' });
    }

    if (!user.isActive) {
      return res.status(403).json({ error: 'Account is deactivated' });
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    // Generate token
    const token = user.generateAuthToken();

  

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        organization: user.organization,
        signature: user.signature,
        language: user.language
      },
      menus: user.role?.menus || []
    });

  } catch (error) {
    console.error("========== LOGIN ERROR ==========");
    console.error("Error details:", error);
    res.status(500).json({ error: error.message });
  }
};
// ============================================
// LOGOUT USER
// ============================================
exports.logout = async (req, res) => {
  try {
   
    res.json({
      message: 'Logged out successfully'
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


// GET CURRENT USER PROFILE - FIXED VERSION
// ============================================
exports.getProfile = async (req, res) => {
  try {
  

    // Find user without password first
    const user = await User.findById(req.user._id)
      .select("-password")
      .populate("organization");

    if (!user) {
      return res.status(404).json({
        error: "User not found"
      });
    }

    console.log("2. User found:", {
      username: user.username,
      roleId: user.role
    });

    // Manually populate the role with menus (same as login)
    if (user.role) {
      const Role = require('../models/Role');

      // Get the role ID (handle both object and string)
      const roleId = user.role._id || user.role;
      console.log("3. Looking up role with ID:", roleId);

      // Fetch the role with menus populated
      const populatedRole = await Role.findById(roleId)
        .populate({
          path: 'menus',
          model: 'Menu',
          select: '_id name path icon group order isActive'
        })
        .lean();

      if (populatedRole) {
        console.log("4. Role found:", {
          name: populatedRole.name,
          menusCount: populatedRole.menus?.length
        });

        // Log the menus for debugging
        if (populatedRole.menus && populatedRole.menus.length > 0) {
          console.log("5. Menus:", populatedRole.menus.map(m => ({
            id: m._id,
            name: m.name,
            path: m.path
          })));
        }

        // Replace the user's role with the populated one
        user.role = populatedRole;
      } else {
        console.log("4. ⚠️ Role not found with ID:", roleId);
      }
    }

   
    // Return the fully populated user
    res.json(user);

  } catch (error) {
    console.error("========== GET PROFILE ERROR ==========");
    console.error("Error details:", error);
    res.status(500).json({
      error: "Server error",
      message: error.message
    });
  }
};

// ============================================
// UPDATE USER PROFILE
// ============================================
exports.updateProfile = async (req, res) => {
  try {

    // Update user
    const user = await User.findByIdAndUpdate(
      req.user._id,
      updates,
      { new: true, runValidators: true }
    ).select('-password');

    res.json({
      message: 'Profile updated successfully',
      user
    });

  } catch (error) {
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({ error: errors.join(', ') });
    }
    res.status(500).json({ error: error.message });
  }
};

// ============================================
// CHANGE PASSWORD
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user._id).select("+password");

    if (!user) return res.status(404).json({ error: "User not found" });

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch)
      return res.status(400).json({ error: "Current password is incorrect" });

    // Only set the new password, middleware will hash it
    user.password = newPassword;

    await user.save();

    res.json({
      success: true,
      message: "Password changed successfully"
    });

  } catch (error) {
    console.error("Password Change Error:", error);
    res.status(500).json({ error: "Server error" });
  }
};