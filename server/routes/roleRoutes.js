const express = require("express");
const router = express.Router();

const Role = require("../models/Role");

/* GET Roles */
router.get("/", async (req, res) => {
    try {
        const roles = await Role.find({ isActive: true });
        res.json({ success: true, data: roles });
    } catch (err) {
        res.status(500).json({
            success: false,
            error: err.message
        });
    }
});

/* CREATE Role */
router.post("/", async (req, res) => {
    try {
        const role = await Role.create(req.body);
        res.status(201).json({
            success: true,
            data: role
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            error: err.message
        });
    }
});

/* UPDATE Role */
router.put("/:id", async (req, res) => {
    try {
        const role = await Role.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );

        res.json({
            success: true,
            data: role
        });

    } catch (err) {
        res.status(500).json({
            success: false,
            error: err.message
        });
    }
});

router.delete("/:id", async (req, res) => {
    try {

        const role = await Role.findByIdAndUpdate(
            req.params.id,
            { isActive: false },
            { new: true }
        );

        if (!role) {
            return res.status(404).json({
                success: false,
                error: "Role not found"
            });
        }

        res.json({
            success: true,
            message: "Role deleted",
            data: role
        });

    } catch (err) {
        res.status(500).json({
            success: false,
            error: err.message
        });
    }

});

module.exports = router;