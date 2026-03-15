const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * =====================================================
 * Authentication Middleware
 * =====================================================
 */

module.exports = async (req, res, next) => {
    try {

        const authHeader = req.header('Authorization');

        if (!authHeader) {
            return res.status(401).json({
                error: 'Access denied. No token provided.'
            });
        }

        const token = authHeader.replace('Bearer ', '');

        if (!token) {
            return res.status(401).json({
                error: 'Invalid token format.'
            });
        }

        // Verify JWT
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // ⭐ IMPORTANT — Populate role + organization
        const user = await User.findById(decoded.id)
            .select('-password')
            .populate('organization', 'name')
            .populate('role', 'name permissions');

        if (!user) {
            return res.status(401).json({
                error: 'User not found.'
            });
        }

        if (!user.isActive) {
            return res.status(401).json({
                error: 'Account is deactivated.'
            });
        }

        req.user = user;
        req.token = token;

        next();

    } catch (error) {

        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({
                error: 'Invalid token.'
            });
        }

        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                error: 'Token expired.'
            });
        }

        return res.status(401).json({
            error: 'Authentication failed.'
        });
    }
};

/**
 * =====================================================
 * Role Authorization Middleware
 * =====================================================
 */

module.exports.authorize = (...allowedRoles) => {
    return (req, res, next) => {

        const userRole =
            req.user?.role?.name ||
            req.user?.role?.toString();

        // ⭐ Admin override
        if (userRole?.toLowerCase() === 'admin') {
            return next();
        }

        if (!allowedRoles.map(r => r.toLowerCase())
            .includes(userRole?.toLowerCase())) {

            return res.status(403).json({
                error: `Access denied. Required roles: ${allowedRoles.join(', ')}`
            });
        }

        next();
    };
};

/**
 * =====================================================
 * Permission Authorization
 * =====================================================
 */

module.exports.hasPermission = (permission) => {
    return (req, res, next) => {

        const userRole =
            req.user?.role?.name ||
            req.user?.role;

        // ⭐ Admin bypass permission checks
        if (userRole?.toLowerCase() === 'admin') {
            return next();
        }

        if (
            !req.user?.role?.permissions ||
            !req.user.role.permissions.includes(permission)
        ) {
            return res.status(403).json({
                error: `Access denied. Required permission: ${permission}`
            });
        }

        next();
    };
};

/**
 * =====================================================
 * Organization Authorization
 * =====================================================
 */

module.exports.authorizeOrganization = (paramName = 'organizationId') => {
    return (req, res, next) => {

        const userRole =
            req.user?.role?.name ||
            req.user?.role;

        // ⭐ Admin can access everything
        if (userRole?.toLowerCase() === 'admin') {
            return next();
        }

        const requestedOrgId =
            req.params[paramName] ||
            req.query[paramName] ||
            req.body[paramName];

        if (
            !requestedOrgId ||
            requestedOrgId === req.user.organization?.toString()
        ) {
            return next();
        }

        return res.status(403).json({
            error: 'Access denied. You can only access your organization data.'
        });
    };
};
