const mongoose = require('mongoose');

const incidentSchema = new mongoose.Schema({

  reportDate: Date,
  reportTime: String,

  organization: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization'
  },

  sector: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Sector'
  },

  region: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Region'
  },

  subCity: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SubCity'
  },

  district: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'District'
  },

  town: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Town'
  },
  

  specificArea: String,

  incidentType: String,
  incidentCategory: String,

  damageInflicted: [{
    type: String
  }],

  personDamage: {
    type: {
      type: String,
      enum: ['death', 'bodily Injured', 'minor']
    },
    deathCount: Number,
    injuredCount: Number,
    noneVictim: Boolean
  },

  propertyDamage: {
    estimatedAmount: Number,
    cost: Number
  },

  financialLoss: {
    amount: Number
  },

  brandDamage: {
    description: String,
    estimatedCost: Number
  },

  description: String,
  modusOperandi: String,

  actionsTaken: [{
    type: String
  }],

  executedBy: String,

  suspects: {
    arrestedCount: Number,
    escapedCount: Number,
    noneSuspect: Boolean
  },

  mainCause: String,

  status: String,

  expectedSupport: String,
  reportedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  reportedByName: String,
  reportedByDate: Date,
  reportedBySignature: String,

  // ========== ADD THESE 2 FIELDS ==========
  workflow_state: {
    type: String,
    default: 'New'
  },

  workflow_definition: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'WorkflowDefinition'
  },
  // ========================================
  completed: {
    type: Boolean,
    default: false
  }

}, {
  timestamps: true
});

module.exports = mongoose.model('Incident', incidentSchema);