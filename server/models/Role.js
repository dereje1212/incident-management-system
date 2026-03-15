const mongoose = require("mongoose");

const roleSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
        unique: true
    },

    description: String,

    permissions: [{
        module: String,
        actions: [{
            type: String,
            enum: ["create", "read", "update", "delete", "approve"]
        }]
    }],
    menus: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Menu"
        }
    ],
    isActive: {
        type: Boolean,
        default: true
    }

}, { timestamps: true });

module.exports = mongoose.model("Role", roleSchema);