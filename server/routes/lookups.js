const express = require("express");
const router = express.Router();

/* ===========================
   Import Models
=========================== */

const {
  Organization,
  Sector,
  Region,
  SubCity,
  District,
  Town,
  IncidentType,
} = require ("../models/Lookup");

/* ===========================
   Model Mapper (Master Lookup Map)
=========================== */

const modelMap = {
  organizations: Organization,
  sectors: Sector,
  regions: Region,
  subcities: SubCity,
  districts: District,
  towns: Town,
  incidenttypes: IncidentType,

};

/* ===========================
   GET All Lookup Items
=========================== */

router.get("/:type", async (req, res) => {
  try {
    const { type } = req.params;

    const Model = modelMap[type];

    if (!Model) {
      return res.status(404).json({
        success: false,
        error: "Lookup type not found"
      });
    }

    const data = await Model.find({ isActive: true });

    res.json({
      success: true,
      data
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
});

/* ===========================
   CREATE Lookup Item
=========================== */

router.post("/:type", async (req, res) => {
  try {
    const { type } = req.params;

    const Model = modelMap[type];

    if (!Model) {
      return res.status(404).json({
        success: false,
        error: "Lookup type not found"
      });
    }

    const newItem = await Model.create(req.body);

    res.status(201).json({
      success: true,
      data: newItem
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
});

/* ===========================
   UPDATE Lookup Item
=========================== */

router.put("/:type/:id", async (req, res) => {
  try {
    const { type, id } = req.params;

    const Model = modelMap[type];

    if (!Model) {
      return res.status(404).json({
        success: false,
        error: "Lookup type not found"
      });
    }

    const updatedItem = await Model.findByIdAndUpdate(
      id,
      req.body,
      { new: true }
    );

    if (!updatedItem) {
      return res.status(404).json({
        success: false,
        error: "Item not found"
      });
    }

    res.json({
      success: true,
      data: updatedItem
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
});

/* ===========================
   DELETE Lookup Item
=========================== */

router.delete("/:type/:id", async (req, res) => {
  try {
    const { type, id } = req.params;

    const Model = modelMap[type];

    if (!Model) {
      return res.status(404).json({
        success: false,
        error: "Lookup type not found"
      });
    }

    await Model.findByIdAndUpdate(id, {
      isActive: false
    });

    res.json({
      success: true,
      message: "Deleted successfully"
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
});

module.exports = router;
