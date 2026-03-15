const express = require('express');
const router = express.Router();
const multer = require('multer');
const auth = require('../middleware/auth');
const User = require('../models/User');
const Role = require('../models/Role');
const { validationResult, body } = require('express-validator');

// Configure multer for signature uploads
const upload = multer({
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    // Accept only images
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});


// @route   GET /api/users
// @desc    Get all users
// @access  Private (Admin only)
router.get('/', auth, auth.authorize('admin'), async (req, res) => {
  try {
    const users = await User.find()
      .select('-password')
      .populate('role', 'name label permissions')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: users.length,
      users
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   GET /api/users/:id
// @desc    Get single user by ID
// @access  Private (Admin only)
router.get('/:id', auth, auth.authorize('admin'), async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password')
      .populate('role', 'name label permissions');

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    res.json({
      success: true,
      user
    });
  } catch (error) {
    console.error('Error fetching user:', error);

    if (error.kind === 'ObjectId') {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   POST /api/users
// @desc    Create a new user
// @access  Private (Admin only)
router.post('/', [
  auth,
  auth.authorize('admin'),
  body('username').notEmpty().withMessage('Username is required'),
  body('email').isEmail().withMessage('Please include a valid email'),
  body('firstName').notEmpty().withMessage('First name is required'),
  body('lastName').notEmpty().withMessage('Last name is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role').optional().isMongoId().withMessage('Invalid role ID'),
  body('organization').notEmpty().withMessage('Organization is required'),

  body('signature').optional().isString().withMessage('Invalid signature format'),
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { username, email, firstName, lastName, role, password, organization, signature } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ $or: [{ username }, { email }] });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: 'Username or email already exists'
      });
    }

    // Get role ID
    let roleId = role;
    if (!roleId) {
      // Get default role (reporter)
      const defaultRole = await Role.findOne({ isDefault: true });
      if (!defaultRole) {
        return res.status(500).json({
          success: false,
          error: 'Default role not configured'
        });
      }
      roleId = defaultRole._id;
    } else {
      // Verify role exists
      const roleExists = await Role.findById(roleId);
      if (!roleExists) {
        return res.status(400).json({
          success: false,
          error: 'Invalid role'
        });
      }
    }
    console.log("REQ.BODY:", req.body);

    // Create new user
    const newUser = new User({
      username,
      email,
      firstName,
      lastName,
      role: roleId,
      organization,
      password,
      signature,
    });

    await newUser.save();

    // Return user without password and with populated role
    const userResponse = await User.findById(newUser._id)
      .select('-password')
      .populate('role', 'name label permissions');

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      user: userResponse
    });
  } catch (error) {
    console.error('Error creating user:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   PUT /api/users/:id
// @desc    Update a user
// @access  Private (Admin only)
router.put('/:id', [
  auth,
  auth.authorize('admin'),
  body('email').optional().isEmail().withMessage('Please include a valid email'),
  body('role').optional().isMongoId().withMessage('Invalid role ID'),
  body('signature').optional().isString().withMessage('Invalid signature format'),

], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { username, email, firstName, lastName, role, organization, isActive, signature } = req.body;

    // Build user object
    const userFields = {};
    if (username) userFields.username = username;
    if (email) userFields.email = email;
    if (firstName) userFields.firstName = firstName;
    if (lastName) userFields.lastName = lastName;
    if (req.body.organization) userFields.organization = req.body.organization;
    if (role) {
      // Verify role exists
      const roleExists = await Role.findById(role);
      if (!roleExists) {
        return res.status(400).json({
          success: false,
          error: 'Invalid role'
        });
      }
      userFields.role = role;
    }
    if (isActive !== undefined) userFields.isActive = isActive;


    if (signature !== undefined) {
      userFields.signature = signature;
    }

    // Update user
    let user = await User.findByIdAndUpdate(
      req.params.id,
      { $set: userFields },
      { new: true, runValidators: true }
    ).select('-password')
      .populate('role', 'name label permissions');

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'User updated successfully',
      user
    });
  } catch (error) {
    console.error('Error updating user:', error);

    if (error.kind === 'ObjectId') {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   DELETE /api/users/:id
// @desc    Delete a user
// @access  Private (Admin only)
router.delete('/:id', auth, auth.authorize('admin'), async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'User deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   GET /api/users/profile/me
// @desc    Get current user profile
// @access  Private
router.get('/profile/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .select('-password')
      .populate('role', 'name label permissions');

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    res.json({
      success: true,
      user
    });
  } catch (error) {
    console.error('Error fetching profile:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   PUT /api/users/profile
// @desc    Update current user profile
// @access  Private
router.put('/profile',
  auth,
  [
    body('firstName').optional().notEmpty().withMessage('First name cannot be empty'),
    body('lastName').optional().notEmpty().withMessage('Last name cannot be empty'),
    body('email').optional().isEmail().withMessage('Please include a valid email')
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          errors: errors.array()
        });
      }

      const { firstName, lastName, email, organization } = req.body;

      // Build update object
      const updateFields = {};
      if (firstName) updateFields.firstName = firstName;
      if (lastName) updateFields.lastName = lastName;
      if (email) updateFields.email = email;
      if (organization) updateFields.organization = organization;

      const user = await User.findByIdAndUpdate(
        req.user.id,
        { $set: updateFields },
        { new: true, runValidators: true }
      ).select('-password')
        .populate('role', 'name label permissions');

      res.json({
        success: true,
        message: 'Profile updated successfully',
        user
      });

    } catch (error) {
      console.error('Error updating profile:', error);
      res.status(500).json({
        success: false,
        error: 'Server error'
      });
    }
  }
);

// ============================================
// ROLE MANAGEMENT ROUTES (Admin Only)
// ============================================

// @route   GET /api/users/metadata/roles
// @desc    Get all available roles
// @access  Private (Admin only)
router.get('/metadata/roles', auth, auth.authorize('admin'), async (req, res) => {
  try {
    const roles = await Role.find({ isActive: true })
      .select('name label description permissions isDefault')
      .sort({ label: 1 });

    res.json({
      success: true,
      count: roles.length,
      roles
    });
  } catch (error) {
    console.error('Error fetching roles:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   POST /api/users/roles
// @desc    Create a new role
// @access  Private (Admin only)
router.post('/roles', [
  auth,
  auth.authorize('admin'),
  body('name').notEmpty().withMessage('Role name is required'),
  body('label').notEmpty().withMessage('Role label is required'),
  body('permissions').isArray().withMessage('Permissions must be an array')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { name, label, description, permissions, isDefault } = req.body;

    // Check if role already exists
    const existingRole = await Role.findOne({ name });
    if (existingRole) {
      return res.status(400).json({
        success: false,
        error: 'Role already exists'
      });
    }

    // If setting as default, remove default from other roles
    if (isDefault) {
      await Role.updateMany({}, { $set: { isDefault: false } });
    }

    const role = new Role({
      name,
      label,
      description,
      permissions,
      isDefault: isDefault || false,
      createdBy: req.user.id
    });

    await role.save();

    res.status(201).json({
      success: true,
      message: 'Role created successfully',
      role
    });
  } catch (error) {
    console.error('Error creating role:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   PUT /api/users/roles/:id
// @desc    Update a role
// @access  Private (Admin only)
router.put('/roles/:id', [
  auth,
  auth.authorize('admin'),
  body('permissions').optional().isArray().withMessage('Permissions must be an array')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { label, description, permissions, isActive, isDefault } = req.body;

    // If setting as default, remove default from other roles
    if (isDefault) {
      await Role.updateMany({}, { $set: { isDefault: false } });
    }

    const role = await Role.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          label,
          description,
          permissions,
          isActive,
          isDefault
        }
      },
      { new: true, runValidators: true }
    );

    if (!role) {
      return res.status(404).json({
        success: false,
        error: 'Role not found'
      });
    }

    res.json({
      success: true,
      message: 'Role updated successfully',
      role
    });
  } catch (error) {
    console.error('Error updating role:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   GET /api/users/metadata/permissions
// @desc    Get all available permissions
// @access  Private (Admin only)
router.get('/metadata/permissions', auth, auth.authorize('admin'), (req, res) => {
  const permissions = [
    { value: 'view_dashboard', label: 'View Dashboard', category: 'Dashboard' },
    { value: 'manage_users', label: 'Manage Users', category: 'User Management' },
    { value: 'manage_roles', label: 'Manage Roles', category: 'Role Management' },
    { value: 'view_reports', label: 'View Reports', category: 'Reports' },
    { value: 'create_reports', label: 'Create Reports', category: 'Reports' },
    { value: 'edit_reports', label: 'Edit Reports', category: 'Reports' },
    { value: 'delete_reports', label: 'Delete Reports', category: 'Reports' },
    { value: 'manage_investigations', label: 'Manage Investigations', category: 'Investigations' },
    { value: 'view_investigations', label: 'View Investigations', category: 'Investigations' },
    { value: 'system_config', label: 'System Configuration', category: 'System' },
    { value: 'audit_logs', label: 'View Audit Logs', category: 'System' }
  ];

  res.json({
    success: true,
    count: permissions.length,
    permissions
  });
});

module.exports = router;