const mongoose = require('mongoose');

// ============================================
// ORGANIZATION MODEL
// ============================================
// This stores all organizations that can appear in dropdowns
const organizationSchema = new mongoose.Schema({
    // Organization name (what users see in dropdown)
    name: {
        type: String,
        required: [true, 'Organization name is required'],
        unique: true, // No duplicate organization names
        trim: true,
        index: true // Create index for faster searches
    },

    // Reference to sector (cascade dropdown)
    sector: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Sector',
        required: [true, 'Sector is required']
    },

    // Organization details
    address: {
        street: String,
        city: String,
        state: String,
        country: String,
        postalCode: String
    },

    // Contact information
    contactPerson: String,
    contactEmail: {
        type: String,
        match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email']
    },
    contactPhone: String,

    // Status
    isActive: {
        type: Boolean,
        default: true // Active by default, inactive won't show in dropdowns
    },

    // Metadata
    description: String,
    website: String,

    // Timestamps
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
}, {
    timestamps: true // Automatically manage createdAt and updatedAt
});

// ============================================
// SECTOR MODEL
// ============================================
// Business sectors (e.g., Healthcare, Education, Manufacturing)
const sectorSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    description: String,
    isActive: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now }
});

// ============================================
// REGION MODEL
// ============================================
// Geographic regions (first level of location hierarchy)
const regionSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    country: String, // Country this region belongs to
    isActive: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now }
});

// ============================================
// SUB-CITY MODEL
// ============================================
// Sub-cities within a region (second level)
const subCitySchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    // Parent reference - which region this sub-city belongs to
    region: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Region',
        required: true
    },
    isActive: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now }
});

// Ensure sub-city names are unique within a region
subCitySchema.index({ name: 1, region: 1 }, { unique: true });

// ============================================
// DISTRICT MODEL
// ============================================
// Districts within a sub-city (third level)
const districtSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    // Parent reference - which sub-city this district belongs to
    subCity: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'SubCity',
        required: true
    },
    isActive: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now }
});

// Ensure district names are unique within a sub-city
districtSchema.index({ name: 1, subCity: 1 }, { unique: true });

// ============================================
// TOWN MODEL
// ============================================
// Towns within a district (fourth level)
const townSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    // Parent reference - which district this town belongs to
    district: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'District',
        required: true
    },
    isActive: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now }
});

// Ensure town names are unique within a district
townSchema.index({ name: 1, district: 1 }, { unique: true });

// ============================================
// INCIDENT TYPE MODEL
// ============================================
// Types of incidents (can be customized)
const incidentTypeSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true
    },
    description: String,
    category: {
        type: String,
        enum: ['manmade', 'accident', 'natural'],
        required: true
    },
    isActive: { type: Boolean, default: true }
});
const roleSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true
    },

    description: String,

    permissions: [String]
});
// ============================================
// EXPORT ALL MODELS
// ============================================
const Organization =
    mongoose.models.Organization ||
    mongoose.model("Organization", organizationSchema);

const Sector =
    mongoose.models.Sector ||
    mongoose.model("Sector", sectorSchema);

const Region =
    mongoose.models.Region ||
    mongoose.model("Region", regionSchema);

const SubCity =
    mongoose.models.SubCity ||
    mongoose.model("SubCity", subCitySchema);

const District =
    mongoose.models.District ||
    mongoose.model("District", districtSchema);

const Town =
    mongoose.models.Town ||
    mongoose.model("Town", townSchema);

const IncidentType =
    mongoose.models.IncidentType ||
    mongoose.model("IncidentType", incidentTypeSchema);

const Role =
    mongoose.models.Role ||
    mongoose.model("Role", roleSchema);

module.exports = {
    Organization,
    Sector,
    Region,
    SubCity,
    District,
    Town,
    IncidentType,
    Role
};