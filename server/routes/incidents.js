const express = require('express');
const router = express.Router();
const incidentController = require('../controllers/incidentController');
const auth = require('../middleware/auth');


// All routes require authentication
router.use(auth);

/**
 * @route   POST /api/incidents
 * @desc    Create new incident report
 * @access  Private (all authenticated users)
 */
router.post('/', incidentController.createIncident);


/**
 * @route   GET /api/incidents
 * @desc    Get all incidents with filtering and pagination
 * @access  Private (role-based)
 */
router.get('/', incidentController.getIncidents);



/**
 * @route   GET /api/incidents/:id
 * @desc    Get single incident by ID
 * @access  Private (role-based)
 */
router.get('/:id', incidentController.getIncidentById);

/**
 * @route   PUT /api/incidents/:id
 * @desc    Update incident
 * @access  Private (role-based)
 */
router.put('/:id', incidentController.updateIncident);

/**
 * @route   DELETE /api/incidents/:id
 * @desc    Delete incident (soft delete)
 * @access  Private (admin or reporter)
 */
router.delete('/:id', incidentController.deleteIncident);





module.exports = router;