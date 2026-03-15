

const mongoose = require('mongoose');
const WorkflowDefinition = require('../models/WorkflowDefinition');
const Incident = require('../models/Incident');
const User = require('../models/User'); 

class WorkflowService {

    /**
     * Initialize workflow for a document
     */
    async initializeDocumentWorkflow(documentType, documentId, documentData) {
        try {
            console.log(`Initializing workflow for ${documentType}:`, documentId);

            let Model;
            if (documentType === 'Incident') {
                Model = Incident;
            } else {
                Model = mongoose.model(documentType);
            }

            const document = await Model.findById(documentId);

            if (!document) {
                throw new Error(`${documentType} not found`);
            }

            const workflowDef = await WorkflowDefinition.findOne({
                document_type: documentType,
                is_active: true
            });

            if (!workflowDef) {
                throw new Error(`No active workflow definition found for ${documentType}`);
            }

            // Initialize only workflow_state - NO HISTORY
            document.workflow_state = document.status || 'New';
            document.workflow_definition = workflowDef._id;

            await document.save();

            return {
                success: true,
                workflow_state: document.workflow_state
            };

        } catch (error) {
            console.error('Error initializing workflow:', error);
            throw error;
        }
    }

    /**
     * Get available actions for a document - WITH ROLE CHECKING
     */
    async getAvailableActions(documentType, documentId, userId) {
        try {
            console.log(`Getting actions for ${documentType}:`, documentId);

            let Model;
            if (documentType === 'Incident') {
                Model = Incident;
            } else {
                Model = mongoose.model(documentType);
            }

            const document = await Model.findById(documentId);

            if (!document) {
                throw new Error(`${documentType} not found`);
            }

            // Check if workflow is initialized
            if (!document.workflow_state) {
                return {
                    availableActions: [],
                    needsInitialization: true,
                    currentState: null
                };
            }

            // 🔥 POPULATE the allowed field to get role details
            const workflowDef = await WorkflowDefinition.findById(document.workflow_definition)
                .populate('transitions.allowed');

            if (!workflowDef) {
                return {
                    availableActions: [],
                    currentState: document.workflow_state
                };
            }

            // 🔥 Get user's role
            const user = await User.findById(userId).populate('role');
            const userRoleId = user?.role?._id?.toString();
            const userRoleName = user?.role?.name || 'Unknown';
            
            console.log(`User ${userId} has role: ${userRoleName} (ID: ${userRoleId})`);

            // Get transitions for current state
            const transitions = workflowDef.transitions.filter(
                t => t.state === document.workflow_state
            );

            console.log(`Found ${transitions.length} transitions for state ${document.workflow_state}`);

            // 🔥 FILTER actions based on allowed roles
            const availableActions = transitions
                .filter(transition => {
                    // If no role restriction, allow for everyone
                    if (!transition.allowed) {
                        console.log(`✅ Action ${transition.action} - No role restriction (ALLOWED)`);
                        return true;
                    }
                    
                    // Get the allowed role ID (handle both object and string)
                    const allowedRoleId = transition.allowed._id?.toString() || transition.allowed.toString();
                    
                    // Check if user has the required role
                    const hasPermission = userRoleId === allowedRoleId;
                    
                    console.log(`🔐 Action ${transition.action} - Required role: ${allowedRoleId}, User has: ${userRoleId} - ${hasPermission ? '✅ ALLOWED' : '❌ DENIED'}`);
                    
                    return hasPermission;
                })
                .map(t => ({
                    action: t.action,
                    next_state: t.next_state
                }));

            return {
                availableActions,
                currentState: document.workflow_state
            };

        } catch (error) {
            console.error('Error getting actions:', error);
            throw error;
        }
    }

    /**
     * Perform an action on a document - WITH ROLE CHECKING
     */
    async performAction(documentType, documentId, userId, actionName, data = {}) {
        try {
            console.log(`Performing action ${actionName} on ${documentType}:`, documentId);

            let Model;
            if (documentType === 'Incident') {
                Model = Incident;
            } else {
                Model = mongoose.model(documentType);
            }

            const document = await Model.findById(documentId);

            if (!document) {
                throw new Error(`${documentType} not found`);
            }

            if (!document.workflow_state || !document.workflow_definition) {
                throw new Error('Workflow not initialized. Please initialize first.');
            }

            // 🔥 POPULATE the allowed field to get role details
            const workflowDef = await WorkflowDefinition.findById(document.workflow_definition)
                .populate('transitions.allowed');

            if (!workflowDef) {
                throw new Error('Workflow definition not found');
            }

            const transition = workflowDef.transitions.find(
                t => t.state === document.workflow_state && t.action === actionName
            );

            if (!transition) {
                throw new Error(`Action '${actionName}' not available from state '${document.workflow_state}'`);
            }

            // 🔥 CHECK ROLE PERMISSION HERE TOO
            const user = await User.findById(userId).populate('role');
            const userRoleId = user?.role?._id?.toString();
            
            // Check if user is allowed to perform this action
            if (transition.allowed) {
                const allowedRoleId = transition.allowed._id?.toString() || transition.allowed.toString();
                
                if (userRoleId !== allowedRoleId) {
                    console.error(`❌ Permission denied: User ${userId} with role ${userRoleId} cannot perform '${actionName}'`);
                    throw new Error(`You don't have permission to perform '${actionName}' action`);
                }
            }

            // Update state
            const oldState = document.workflow_state;
            const newState = transition.next_state;
            document.workflow_state = newState;
            document.status = newState; // Keep in sync if desired

            // Check if the new state is terminal (doc_status === 2)
            const targetStateObj = workflowDef.states.find(s => s.state === newState);
            if (targetStateObj && targetStateObj.doc_status === 2) {
                document.completed = true;
            }

            await document.save();

            return {
                success: true,
                oldState,
                newState,
                completed: document.completed,
                message: `Status changed from ${oldState} to ${newState}`
            };

        } catch (error) {
            console.error('Error performing action:', error);
            throw error;
        }
    }

    /**
     * Get workflow status - SIMPLE VERSION WITHOUT HISTORY
     */
    async getWorkflowStatus(documentType, documentId) {
        try {
            let Model;
            if (documentType === 'Incident') {
                Model = Incident;
            } else {
                Model = mongoose.model(documentType);
            }

            const document = await Model.findById(documentId)
                .populate('workflow_definition', 'workflow_name');

            if (!document) {
                throw new Error(`${documentType} not found`);
            }

            return {
                current_state: document.workflow_state || 'Not initialized',
                workflow_name: document.workflow_definition?.workflow_name
            };

        } catch (error) {
            console.error('Error getting status:', error);
            throw error;
        }
    }

    /**
     * Create or update workflow definition
     */
    async createOrUpdateWorkflowDefinition(data) {
        try {
            const { _id, ...workflowData } = data;

            if (_id) {
                const definition = await WorkflowDefinition.findByIdAndUpdate(
                    _id,
                    workflowData,
                    { new: true, runValidators: true }
                );
                return definition;
            } else {
                const definition = new WorkflowDefinition(workflowData);
                await definition.save();
                return definition;
            }

        } catch (error) {
            console.error('Error creating workflow definition:', error);
            throw error;
        }
    }
}

module.exports = new WorkflowService();