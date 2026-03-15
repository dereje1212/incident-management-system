
const Incident = require('../models/Incident');
const User = require('../models/User');
const workflowService = require('../services/workflow.service')
const WorkflowDefinition = require('../models/WorkflowDefinition'); // 🔥 ADD THIS IMPORT


// CREATE NEW INCIDENT REPORT
// ============================================
exports.createIncident = async (req, res) => {
    try {
        const incidentData = req.body;

        // Reporter info
        incidentData.reportedBy = req.user._id;
        incidentData.reporterName = `${req.user.firstName} ${req.user.lastName}`;
        incidentData.reportedByDate = new Date();
        incidentData.status = "Draft";

        // --- NEW: Automatically link to active workflow definition ---
        const activeWorkflow = await WorkflowDefinition.findOne({
            document_type: 'Incident',
            is_active: true
        });

        if (activeWorkflow) {
            incidentData.workflow_definition = activeWorkflow._id;
            // Set initial workflow_state from the first state in the definition, or keep 'New'
            const firstState = activeWorkflow.states[0]?.state || 'New';
            incidentData.workflow_state = firstState;
        } else {
            console.warn('No active workflow definition found for Incident');
            // Optionally set a default workflow_state
            incidentData.workflow_state = 'New';
        }
        // --------------------------------------------------------------

        const incident = new Incident(incidentData);
        await incident.save();

        await incident.populate([
            { path: 'organization', select: 'name' },
            { path: 'sector', select: 'name' },
            { path: 'region', select: 'name' },
            { path: 'subCity', select: 'name' },
            { path: 'district', select: 'name' },
            { path: 'town', select: 'name' },
            { path: 'reportedBy', select: 'firstName lastName' }
        ]);

        res.status(201).json({
            message: "Incident reported successfully",
            incident
        });

    } catch (error) {

        if (error.name === "ValidationError") {
            const errors = Object.values(error.errors).map(e => e.message);
            return res.status(400).json({ error: errors.join(", ") });
        }

        res.status(500).json({ error: error.message });
    }
};
exports.getIncidents = async (req, res) => {

    try {

        const {
            page = 1,
            limit = 10,
            status,
            category,
            organization,
            region,
            startDate,
            endDate,
            search
        } = req.query;

        // Base query
        let query = {
            $or: [
                { isDeleted: false },
                { isDeleted: { $exists: false } }
            ]
        };



        // Restrict access based on organization for non-admin users
        const userRole = req.user.role?.name || req.user.role;
        const userOrganization = req.user.organization; // Assuming this exists

        if (userRole.toLowerCase() !== 'admin') {
            // Non-admin users can only access incidents from their organization
            query.organization = userOrganization;
        }

        // Filters
        if (status) query.status = status;
        if (category) query.incidentCategory = category;
        if (organization) query.organization = organization;
        if (region) query.region = region;

        // Date filter
        if (startDate || endDate) {
            query.reportDate = {};
            if (startDate) query.reportDate.$gte = new Date(startDate);
            if (endDate) query.reportDate.$lte = new Date(endDate);
        }

        // Search
        if (search && search.trim() !== '') {
            const searchRegex = new RegExp(search, 'i');

            // Build search conditions
            const searchConditions = [
                { incidentType: searchRegex },
                { incidentCategory: searchRegex },
                { description: searchRegex },
                { status: searchRegex },
                { workflow_state: searchRegex },
                { reporterName: searchRegex },
                { 'organization.name': searchRegex },
                { 'sector.name': searchRegex },
                { 'region.name': searchRegex },
                { 'subCity.name': searchRegex },
                { 'district.name': searchRegex },
                { 'town.name': searchRegex }
            ];

            // If search is a number, also search in counts
            if (!isNaN(search)) {
                const searchNum = parseInt(search);
                searchConditions.push(
                    { 'personDamage.deathCount': searchNum },
                    { 'personDamage.injuredCount': searchNum }
                );
            }

            // Combine with existing $or or create new one
            if (query.$or) {
                // If there's already an $or (for isDeleted), we need to combine carefully
                const existingOr = query.$or;
                delete query.$or;
                query.$and = [
                    { $or: existingOr },
                    { $or: searchConditions }
                ];
            } else {
                query.$or = searchConditions;
            }
        }
        const skip = (page - 1) * limit;

        const incidents = await Incident.find(query)
            .populate('organization', 'name')
            .populate('sector', 'name')
            .populate('region', 'name')
            .populate('subCity', 'name')
            .populate('district', 'name')
            .populate('town', 'name')
            .populate('reportedBy', 'firstName lastName')
            .sort({ reportDate: -1 })
            .skip(skip)
            .limit(parseInt(limit))
            .lean();


        const total = await Incident.countDocuments(query);

        // Safe stats aggregation
        const stats = await Incident.aggregate([
            { $match: query },
            {
                $group: {
                    _id: null,
                    total: { $sum: 1 },
                    totalDeaths: {
                        $sum: {
                            $ifNull: ["$personDamage.deathCount", 0]
                        }
                    },
                    totalInjured: {
                        $sum: {
                            $ifNull: ["$personDamage.injuredCount", 0]
                        }
                    }
                }
            }
        ]);

        res.json({
            success: true,
            incidents,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / limit)
            },
            stats: stats[0] || {
                total: 0,
                totalDeaths: 0,
                totalInjured: 0
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};
exports.getIncidentById = async (req, res) => {

    try {

        const { id } = req.params;
        // Build query based on organization access
        let query = { _id: id };

        // Restrict access based on organization for non-admin users
        const userRole = req.user.role?.name || req.user.role;
        const userOrganization = req.user.organization; // Assuming this exists

        if (userRole.toLowerCase() !== 'admin') {
            // Non-admin users can only access incidents from their organization
            query.organization = userOrganization;


        }

        const incident = await Incident.findOne(query)

            .populate('organization', 'name code contactPerson')
            .populate('sector', 'name')
            .populate('region', 'name')
            .populate('subCity', 'name')
            .populate('district', 'name')
            .populate('town', 'name')
            .populate('reportedBy', 'firstName lastName signature')

        if (!incident) {
            return res.status(404).json({
                error: "Incident not found"
            });
        }

        res.json({
            success: true,
            incident
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

exports.updateIncident = async (req, res) => {

    try {

        const { id } = req.params;
        const updates = req.body;

        const incident = await Incident.findById(id);

        if (!incident) {
            return res.status(404).json({
                error: "Incident not found"
            });
        }

        const changes = [];

        Object.keys(updates).forEach(key => {
            if (JSON.stringify(incident[key]) !== JSON.stringify(updates[key])) {
                changes.push({
                    field: key,
                    oldValue: incident[key],
                    newValue: updates[key]
                });
            }
        });

        Object.assign(incident, updates);

        incident.lastModifiedBy = req.user._id;
        incident.updatedAt = new Date();

        await incident.save();

        res.json({
            success: true,
            message: "Incident updated successfully",
            incident,
            changes
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            error: error.message
        });

    }
};
// exports.softDeleteIncident = async (req, res) => {
//     try {
//         const { id } = req.params;
//         const incident = await Incident.findById(id);

//         if (!incident) {
//             return res.status(404).json({
//                 success: false,
//                 error: "Incident not found"
//             });
//         }

//         incident.isDeleted = true;
//         incident.deletedBy = req.user._id;
//         incident.deletedAt = new Date();
//         await incident.save();

//         res.json({
//             success: true,
//             message: "Incident moved to trash"
//         });

//     } catch (error) {
//         res.status(500).json({
//             success: false,
//             error: error.message
//         });
//     }
// };

// // PERMANENT DELETE - Completely remove
// exports.permanentDeleteIncident = async (req, res) => {
//     try {
//         const { id } = req.params;

//         const incident = await Incident.findByIdAndDelete(id);

//         if (!incident) {
//             return res.status(404).json({
//                 success: false,
//                 error: "Incident not found"
//             });
//         }

//         // Delete associated workflow instances
//         await WorkflowInstance.deleteMany({
//             document_id: id,
//             document_type: 'Incident'
//         });

//         res.json({
//             success: true,
//             message: "Incident permanently deleted"
//         });

//     } catch (error) {
//         res.status(500).json({
//             success: false,
//             error: error.message
//         });
//     }
// };
exports.deleteIncident = async (req, res) => {
    try {
        const { id } = req.params;

        // Permanently delete the incident
        const incident = await Incident.findByIdAndDelete(id);

        if (!incident) {
            return res.status(404).json({
                success: false,
                error: "Incident not found"
            });
        }

        // Also delete associated workflow instances if they exist
        try {
            await WorkflowInstance.deleteMany({
                document_id: id,
                document_type: 'Incident'
            });
        } catch (workflowError) {
            console.error("Error deleting workflow instances:", workflowError);
            // Continue even if workflow delete fails
        }

        res.json({
            success: true,
            message: "Incident permanently deleted successfully"
        });

    } catch (error) {
        console.error("Delete error:", error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};


