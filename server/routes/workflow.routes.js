const express = require("express");
const router = express.Router();

const WorkflowService = require("../services/workflow.service");
const WorkflowDefinition = require("../models/WorkflowDefinition");
const auth = require("../middleware/auth");


// Get all available document types (models) for dropdown
router.get("/models", auth, async (req, res) => {
    try {
        const mongoose = require('mongoose');

        // Get all model names from mongoose
        const modelNames = mongoose.modelNames();

        console.log('All registered models:', modelNames); // Debug log

        // Define internal/system models to exclude
        const internalModels = ['Connection', 'Schema', 'Model', 'ObjectId'];

        // Filter out internal models
        const models = modelNames
            .filter(name => !internalModels.includes(name))
            .map(name => {
                try {
                    const Model = mongoose.model(name);
                    return {
                        _id: name,
                        name: name,
                        collectionName: Model.collection.name,
                        description: `Workflow for ${name} documents`
                    };
                } catch (err) {
                    console.error(`Error getting model ${name}:`, err);
                    return null;
                }
            })
            .filter(model => model !== null); // Remove any failed models

        console.log('Filtered models:', models.map(m => m.name)); // Debug log

        // If no models found, provide a more helpful message
        if (models.length === 0) {
            console.warn('No models found! Check if models are properly registered.');
            return res.status(404).json({
                message: 'No models found'
            });
        }

        res.json(models);
    } catch (error) {
        console.error('Error in /models endpoint:', error);
        res.status(500).json({
            message: "Failed to fetch models",
            error: error.message
        });
    }
});


// Get all active workflow definitions (Admin)
router.get("/definitions", auth, async (req, res) => {
    try {
        const definitions = await WorkflowDefinition.find({
            is_active: true  // Changed from isActive to is_active
        }).populate('createdBy', 'username email');

        res.json(definitions);
    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch workflow definitions",
            error: error.message
        });
    }
});

// Get workflow definition by document type and ID
router.get("/definitions/:documentType/:documentId", auth, async (req, res) => {
    try {
        const { documentType, documentId } = req.params;

        // Find workflow for this specific document type
        const definition = await WorkflowDefinition.findOne({
            document_type: documentType,  // Use document_type instead of incident
            is_active: true
        })
            .populate('states.allow_edit', 'name')
            .populate('transitions.allowed', 'name');

        if (!definition) {
            return res.status(404).json({
                message: `No active workflow found for ${documentType}`
            });
        }

        res.json(definition);
    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch workflow definition",
            error: error.message
        });
    }
});

// Get workflow definition by ID
router.get("/definitions/:id", auth, async (req, res) => {
    try {
        const definition = await WorkflowDefinition.findById(req.params.id)
            .populate('states.allow_edit', 'name')
            .populate('transitions.allowed', 'name')
            .populate('createdBy', 'username email');

        if (!definition) {
            return res.status(404).json({ message: "Workflow definition not found" });
        }

        res.json(definition);
    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch workflow definition",
            error: error.message
        });
    }
});

router.delete("/definitions/:id", auth, async (req, res) => {
    try {

        const definition = await WorkflowDefinition.findById(req.params.id);

        if (!definition) {
            return res.status(404).json({ message: "Workflow definition not found" });
        }

        definition.is_active = false; // soft delete
        await definition.save();

        res.json({
            success: true,
            message: "Workflow definition deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to delete workflow definition",
            error: error.message
        });
    }
});

router.put("/definitions/:id", auth, async (req, res) => { 
    try { 
        const definition = await WorkflowDefinition.findById(req.params.id);
        if (!definition) {
            return res.status(404).json({ message: "Workflow definition not found" });
        }
    } catch (error) {
        res.status(500).json({
            message: "Failed to update workflow definition",
            error: error.message
        });
    }
});
// Create or update workflow definition
router.post("/definitions", auth, async (req, res) => {
    try {
        // Validate that document_type exists as a model
        const mongoose = require('mongoose');
        const modelNames = mongoose.modelNames();

        if (!modelNames.includes(req.body.document_type)) {
            return res.status(400).json({
                message: `Invalid document type: ${req.body.document_type}. Model does not exist.`
            });
        }

        const definition = await WorkflowService.createOrUpdateWorkflowDefinition({
            ...req.body,
            createdBy: req.user._id
        });

        res.json(definition);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// Get all workflows for a specific document type
router.get("/definitions/by-type/:documentType", auth, async (req, res) => {
    try {
        const definitions = await WorkflowDefinition.find({
            document_type: req.params.documentType,
            is_active: true
        }).populate('createdBy', 'username email');

        res.json(definitions);
    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch workflows",
            error: error.message
        });
    }
});

// Initialize workflow for new document (Incident, Task, Project, etc.)
router.post("/documents/:documentType/:documentId/initialize", auth, async (req, res) => {
    try {
        const { documentType, documentId } = req.params;

        const workflow = await WorkflowService.initializeDocumentWorkflow(
            documentType,
            documentId,
            req.body.document
        );

        res.json(workflow);
    } catch (error) {
        res.status(500).json({
            message: "Failed to initialize workflow",
            error: error.message
        });
    }
});

// Get available actions for document
router.get("/documents/:documentType/:documentId/actions", auth, async (req, res) => {
    try {
        const { documentType, documentId } = req.params;

        const actions = await WorkflowService.getAvailableActions(
            documentType,
            documentId,
            req.user._id
        );

        res.json(actions);
    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch actions",
            error: error.message
        });
    }
});

// Perform workflow action
router.post("/documents/:documentType/:documentId/actions/:actionName", auth, async (req, res) => {
    try {
        const { documentType, documentId, actionName } = req.params;

        const result = await WorkflowService.performAction(
            documentType,
            documentId,
            req.user._id,
            actionName,
            req.body
        );

        res.json(result);
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});



// Get workflow status
router.get("/documents/:documentType/:documentId/status", auth, async (req, res) => {
    try {
        const { documentType, documentId } = req.params;

        const status = await WorkflowService.getWorkflowStatus(
            documentType,
            documentId
        );

        res.json(status);
    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch workflow status",
            error: error.message
        });
    }
});

// Assign document to user
router.post("/documents/:documentType/:documentId/assign", auth, async (req, res) => {
    try {
        const { documentType, documentId } = req.params;

        const result = await WorkflowService.assignDocument(
            documentType,
            documentId,
            req.body.userId,
            req.user._id
        );

        res.json(result);
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});

module.exports = router;