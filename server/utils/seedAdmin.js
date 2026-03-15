const User = require("../models/User");
const Role = require("../models/Role");

const {
  Organization,
  Sector
} = require("../models/lookup");

const seedRoles = require("./roleSeeder");

const seedAdmin = async () => {

  try {

    await seedRoles();

    // ===============================
    // Sector
    // ===============================
    let sector = await Sector.findOne({
      name: "Default Sector"
    });

    if (!sector) {
      sector = await Sector.create({
        name: "Default Sector",
        description: "System Default Sector"
      });
    }

    // ===============================
    // Organization
    // ===============================
    let organization = await Organization.findOne({
      name: "Default Organization"
    });

    if (!organization) {
      organization = await Organization.create({
        name: "Default Organization",
        sector: sector._id,
        description: "System Default Organization"
      });
    }

    // ===============================
    // Admin User
    // ===============================
    const username = process.env.DEFAULT_ADMIN_USERNAME;
    const password = process.env.DEFAULT_ADMIN_PASSWORD;

    if (!username || !password) {
      console.log("⚠ Admin credentials missing");
      return;
    }

    const existingAdmin = await User.findOne({ username });

    if (!existingAdmin) {

      const adminRole = await Role.findOne({
        name: /admin/i
      });

      if (!adminRole) {
        console.log("❌ Admin role not found");
        return;
      }

      await User.create({
        username,
        email: "admin@system.com",
        firstName: "System",
        lastName: "Admin",
        password,
        role: adminRole._id,
        organization: organization._id,
        isActive: true
      });

      console.log("✅ Default admin created");
    }

  } catch (error) {
    console.log("Seeder Error:", error.message);
  }

};

module.exports = seedAdmin;
