const Role = require("../models/Role");

const seedRoles = async () => {
    try {

        // Check Admin role
        const adminExists = await Role.findOne({ name: "Admin" });

        if (!adminExists) {
            await Role.create({
                name: "Admin",
                description: "System Administrator",
                permissions: [
                    {
                        module: "system",
                        actions: ["create", "read", "update", "delete", "approve"]
                    }
                ]
            });

            console.log("✅ Admin role created");
        }

        // Check User role
        const userExists = await Role.findOne({ name: "User" });

        if (!userExists) {
            await Role.create({
                name: "User",
                description: "Normal User",
                permissions: [
                    {
                        module: "incident",
                        actions: ["create", "read"]
                    }
                ]
            });

            console.log("✅ User role created");
        }

    } catch (err) {
        console.error("Role seeding error:", err.message);
    }
};

module.exports = seedRoles;
