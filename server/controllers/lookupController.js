const {
    Organization,
    Sector,
    Region,
    SubCity,
    District,
    Town,
    IncidentType
} = require('../models/Lookups');

// ============================================
// GET ALL ORGANIZATIONS FOR DROPDOWN
// ============================================
exports.getOrganizations = async (req, res) => {
    try {
        // Get all active organizations
        // .select() specifies which fields to return
        // .lean() returns plain JavaScript objects (faster, no mongoose docs)
        const organizations = await Organization.find({ isActive: true })
            .select('name code sector address contactPerson')
            .populate('sector', 'name')
            .sort({ name: 1 }) // Sort alphabetically
            .lean();

        // Format for dropdown
        const formatted = organizations.map(org => ({
            value: org._id,
            label: org.name,
            sector: org.sector,
            address: org.address
        }));

        res.json({
            success: true,
            count: organizations.length,
            data: formatted
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// ============================================
// GET ORGANIZATIONS BY SECTOR
// ============================================
exports.getOrganizationsBySector = async (req, res) => {
    try {
        const { sectorId } = req.params;

        const organizations = await Organization.find({
            sector: sectorId,
            isActive: true
        })
            .select('name code')
            .sort({ name: 1 })
            .lean();

        res.json({
            success: true,
            data: organizations
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// ============================================
// GET ALL SECTORS
// ============================================
exports.getSectors = async (req, res) => {
    try {
        const sectors = await Sector.find({ isActive: true })
            .select('name code description')
            .sort({ name: 1 })
            .lean();

        const formatted = sectors.map(sector => ({
            value: sector._id,
            label: sector.name,
            description: sector.description
        }));

        res.json({
            success: true,
            data: formatted
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// ============================================
// GET HIERARCHICAL LOCATION DATA
// ============================================

// Get all regions
exports.getRegions = async (req, res) => {
    try {
        const regions = await Region.find({ isActive: true })
            .select('name code country')
            .sort({ name: 1 })
            .lean();

        const formatted = regions.map(region => ({
            value: region._id,
            label: region.name,
            country: region.country
        }));

        res.json({
            success: true,
            data: formatted
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// Get sub-cities by region (cascade dropdown)
exports.getSubCities = async (req, res) => {
    try {
        const { regionId } = req.query;

        // Build query
        let query = { isActive: true };
        if (regionId) {
            query.region = regionId;
        }

        const subCities = await SubCity.find(query)
            .select('name code region')
            .populate('region', 'name')
            .sort({ name: 1 })
            .lean();

        const formatted = subCities.map(city => ({
            value: city._id,
            label: city.name,
            region: city.region
        }));

        res.json({
            success: true,
            data: formatted
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// Get districts by sub-city
exports.getDistricts = async (req, res) => {
    try {
        const { subCityId } = req.query;

        let query = { isActive: true };
        if (subCityId) {
            query.subCity = subCityId;
        }

        const districts = await District.find(query)
            .select('name code subCity')
            .populate('subCity', 'name')
            .sort({ name: 1 })
            .lean();

        const formatted = districts.map(district => ({
            value: district._id,
            label: district.name,
            subCity: district.subCity
        }));

        res.json({
            success: true,
            data: formatted
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// Get towns by district
exports.getTowns = async (req, res) => {
    try {
        const { districtId } = req.query;

        let query = { isActive: true };
        if (districtId) {
            query.district = districtId;
        }

        const towns = await Town.find(query)
            .select('name code district')
            .populate('district', 'name')
            .sort({ name: 1 })
            .lean();

        const formatted = towns.map(town => ({
            value: town._id,
            label: town.name,
            code: town.code,
            district: town.district
        }));

        res.json({
            success: true,
            data: formatted
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// ============================================
// CREATE NEW LOOKUP ENTRIES (Admin only)
// These endpoints allow adding data through UI
// ============================================

// Create organization
exports.createOrganization = async (req, res) => {
    try {
        const { name, code, sector, ...otherData } = req.body;

        // Check if organization already exists
        const existing = await Organization.findOne({
            $or: [{ name }, { code }]
        });

        if (existing) {
            return res.status(400).json({
                success: false,
                error: 'Organization with this name or code already exists'
            });
        }

        // Create new organization
        const organization = new Organization({
            name,
            code,
            sector,
            ...otherData
        });

        await organization.save();

        res.status(201).json({
            success: true,
            message: 'Organization created successfully',
            data: organization
        });

    } catch (error) {
        if (error.name === 'ValidationError') {
            const errors = Object.values(error.errors).map(err => err.message);
            return res.status(400).json({
                success: false,
                error: errors.join(', ')
            });
        }
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// Create sector
exports.createSector = async (req, res) => {
    try {
        const { name, code, description } = req.body;

        const existing = await Sector.findOne({
            $or: [{ name }, { code }]
        });

        if (existing) {
            return res.status(400).json({
                success: false,
                error: 'Sector with this name or code already exists'
            });
        }

        const sector = new Sector({
            name,
            code,
            description
        });

        await sector.save();

        res.status(201).json({
            success: true,
            message: 'Sector created successfully',
            data: sector
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// Create region
exports.createRegion = async (req, res) => {
    try {
        const { name, code, country } = req.body;

        const existing = await Region.findOne({
            $or: [{ name }, { code }]
        });

        if (existing) {
            return res.status(400).json({
                success: false,
                error: 'Region with this name or code already exists'
            });
        }

        const region = new Region({
            name,
            code,
            country
        });

        await region.save();

        res.status(201).json({
            success: true,
            message: 'Region created successfully',
            data: region
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// Create sub-city
exports.createSubCity = async (req, res) => {
    try {
        const { name, code, region } = req.body;

        // Check if sub-city with same name exists in this region
        const existing = await SubCity.findOne({
            name,
            region
        });

        if (existing) {
            return res.status(400).json({
                success: false,
                error: 'Sub-city with this name already exists in the selected region'
            });
        }

        const subCity = new SubCity({
            name,
            code,
            region
        });

        await subCity.save();

        res.status(201).json({
            success: true,
            message: 'Sub-city created successfully',
            data: subCity
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// ============================================
// UPDATE LOOKUP ENTRIES
// ============================================
exports.updateOrganization = async (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;

        const organization = await Organization.findByIdAndUpdate(
            id,
            updates,
            { new: true, runValidators: true }
        );

        if (!organization) {
            return res.status(404).json({
                success: false,
                error: 'Organization not found'
            });
        }

        res.json({
            success: true,
            message: 'Organization updated successfully',
            data: organization
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// ============================================
// DELETE LOOKUP ENTRIES (Soft delete)
// ============================================
exports.deleteOrganization = async (req, res) => {
    try {
        const { id } = req.params;

        // Soft delete - just mark as inactive
        const organization = await Organization.findByIdAndUpdate(
            id,
            { isActive: false },
            { new: true }
        );

        if (!organization) {
            return res.status(404).json({
                success: false,
                error: 'Organization not found'
            });
        }

        res.json({
            success: true,
            message: 'Organization deleted successfully'
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// ============================================
// BULK IMPORT LOOKUP DATA
// ============================================
exports.bulkImport = async (req, res) => {
    try {
        const { type, data } = req.body;

        let Model;
        let results = [];

        switch (type) {
            case 'organizations':
                Model = Organization;
                break;
            case 'sectors':
                Model = Sector;
                break;
            case 'regions':
                Model = Region;
                break;
            default:
                return res.status(400).json({
                    success: false,
                    error: 'Invalid import type'
                });
        }

        // Insert multiple documents
        for (const item of data) {
            try {
                const doc = new Model(item);
                await doc.save();
                results.push({
                    success: true,
                    data: doc
                });
            } catch (error) {
                results.push({
                    success: false,
                    error: error.message,
                    data: item
                });
            }
        }

        res.json({
            success: true,
            message: `Imported ${results.filter(r => r.success).length} of ${data.length} items`,
            results
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};