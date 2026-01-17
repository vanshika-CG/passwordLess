const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const authRoutes = require('./routes/authRoutes');

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Request logger
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
    next();
});

// Routes
app.use('/api/auth', authRoutes);

// DEBUG: Immediate route to verify connectivity
app.get('/ping', (req, res) => res.send('Backend is alive!'));

// DEBUG: IP Diagnostic
app.get('/api/auth/my-ip', async (req, res) => {
    try {
        const axios = require('axios');
        const { data } = await axios.get('https://api64.ipify.org?format=json');
        res.json({
            server_ip: data.ip,
            message: "WHITELIST THIS IP IN MSG91",
            hint: "Go to MSG91 Dashboard -> Settings -> API Keys"
        });
    } catch (err) {
        res.json({ message: "Could not detect public IP", error: err.message });
    }
});

// Move the problem route here temporarily to rule out router issues
const { verifyWidget } = require('./controllers/authController');
app.post('/api/auth/verify-widget', verifyWidget);

// 404 Handler for undefined routes
app.use((req, res) => {
    console.log(`404 - Not Found: ${req.method} ${req.url}`);
    res.status(404).json({ message: `Route ${req.method} ${req.url} not found` });
});

// Database connection
mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('Connected to MongoDB'))
    .catch(err => console.error('MongoDB connection error:', err));

const PORT = 5050;
app.listen(PORT, () => {
    console.log(`========================================`);
    console.log(`SERVER VERSION: 8.0 (MONOCHROME)`);
    console.log(`Server running on port ${PORT}`);
    console.log(`IP DIAGNOSTIC: http://localhost:${PORT}/api/auth/my-ip`);
    console.log(`========================================`);
});
