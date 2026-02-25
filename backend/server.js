const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

// Load env vars
dotenv.config();

// Import routes
const authRoutes = require('./routes/authRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');

const app = express();

// Body parser
app.use(express.json());

// Enable CORS
app.use(cors());

// Simple test route
app.get('/test', (req, res) => {
    res.json({ message: 'Backend is working!' });
});

// Use routes - THIS WAS MISSING!
app.use('/api/auth', authRoutes);
app.use('/api/appointments', appointmentRoutes);

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/meditrack')
    .then(() => console.log('✅ MongoDB Connected successfully'))
    .catch(err => console.log('❌ MongoDB Connection Error:', err));

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`✅ Server running on port ${PORT}`);
    console.log(`📍 Test: http://localhost:${PORT}/test`);
    console.log(`📍 Auth routes: http://localhost:${PORT}/api/auth/register`);
    console.log(`📍 Auth routes: http://localhost:${PORT}/api/auth/login`);
});