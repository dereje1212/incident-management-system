// models/WorkflowDefinition.js
const mongoose = require('mongoose');

const workflowDefinitionSchema = new mongoose.Schema({
    workflow_name: {
        type: String,
        required: [true, 'Workflow name is required'],
        unique: true,
        trim: true
    },

    // This stores the actual model name as a string
    document_type: {
        type: String,
        required: [true, 'Document type is required'],
        validate: {
            validator: function (v) {
                // Validate that the model exists in mongoose
                const modelNames = mongoose.modelNames();
                return modelNames.includes(v);
            },
            message: props => `${props.value} is not a valid model name!`
        }
    },

    is_active: {
        type: Boolean,
        default: true
    },

    workflow_state_field: {
        type: String,
        default: "workflow_state"
    },

    states: [{
        state: {
            type: String,
            required: true
        },
        doc_status: {
            type: Number,
            enum: [0, 1, 2],
            default: 0,
            description: "0=Saved, 1=Submitted, 2=Cancelled"
        },
        update_field: String,
        update_value: String,
        allow_edit: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Role',
            default: null
        }
    }],

    transitions: [{
        state: String,
        action: {
            type: String,
            required: true
        },
        next_state: {
            type: String,
            required: true
        },
        allowed: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Role',
            default: null
        }
    }],

    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, {
    timestamps: true
});

// Indexes
workflowDefinitionSchema.index({ document_type: 1, is_active: 1 });
workflowDefinitionSchema.index({ workflow_name: 1 }, { unique: true });

// Pre-save middleware to validate document_type
workflowDefinitionSchema.pre('save', async function (next) {
    const modelNames = mongoose.modelNames();
    if (!modelNames.includes(this.document_type)) {
        next(new Error(`Invalid document type: ${this.document_type}`));
    }
    next();
});

module.exports = mongoose.model('WorkflowDefinition', workflowDefinitionSchema);