const express = require('express');
const mongoose = require('mongoose');

const cors = require('cors');
const dotenv = require('dotenv');

const seedAdmin = require("./utils/seedAdmin");
const seedRoles = require("./utils/roleSeeder");

// Load environment variables
dotenv.config();

// Create Express app
const app = express();

// ==============================
// Middleware
// ==============================
app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ==============================
// Routes
// ==============================
const authRoutes = require('./routes/auth');
const incidentRoutes = require('./routes/incidents');
const lookupRoutes = require('./routes/lookups');
const userRoutes = require('./routes/users');
const roleRoutes = require("./routes/roleRoutes");
const workflowRoutes = require("./routes/workflow.routes");
const menuRoutes = require("./routes/menuRoutes");

// Register routes
app.use('/api/auth', authRoutes);
app.use('/api/incidents', incidentRoutes);
app.use('/api/lookups', lookupRoutes);
app.use('/api/users', userRoutes);
app.use('/api/roles', roleRoutes);
app.use('/api/workflow', workflowRoutes);
app.use('/api/menus', menuRoutes);

// ==============================
// Health + Test Routes
// ==============================
app.get('/', (req, res) => {
    res.json({
        message: 'Incident Management API',
        status: 'Server running',
        mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
    });
});

app.get('/api/health', (req, res) => {
    res.json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
        uptime: process.uptime()
    });
});

// ==============================
// Error Handling
// ==============================
app.use((err, req, res, next) => {
    console.error('Error:', err.stack);

    res.status(500).json({
        error: 'Something went wrong',
        message: err.message,
        stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
    });
});

// ==============================
// Database + Server Bootstrap
// ==============================
const startServer = async () => {
    try {

        await mongoose.connect(process.env.MONGO_URI);

        console.log('✅ Connected to MongoDB');
        console.log(`📊 Database: ${mongoose.connection.name}`);
        console.log(`🌐 Host: ${mongoose.connection.host}`);

        // Seed data AFTER DB connection
        try {
            await seedRoles();
            await seedAdmin();
        } catch (seedErr) {
            console.log("⚠ Seeder Warning:", seedErr.message);
        }

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, () => {
            console.log(`🚀 Server running on port ${PORT}`);
            console.log(`📝 API → http://localhost:${PORT}/api`);
            console.log(`🌍 Environment → ${process.env.NODE_ENV || 'development'}`);
            console.log(`🔗 Client → ${process.env.CLIENT_URL || 'http://localhost:3000'}`);
        });

    } catch (err) {
        console.error("❌ Database Connection Failed:", err.message);
        process.exit(1);
    }
};

startServer();
