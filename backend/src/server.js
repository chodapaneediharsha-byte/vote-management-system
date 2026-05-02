const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const express = require('express');
const mongoose = require('mongoose');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const cors = require('cors');
const { MongoMemoryReplSet } = require('mongodb-memory-server');

const authRoutes = require('./routes/authRoutes');
const voteRoutes = require('./routes/voteRoutes');
const electionRoutes = require('./routes/electionRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();

// Security Middleware
app.use(helmet()); // Sets HTTP headers for security
app.use(cors());
app.use(express.json()); // Parse JSON bodies

// Rate Limiting for login/voting routes
// const limiter = rateLimit({
//   windowMs: 15 * 60 * 1000, // 15 minutes
//   max: 5000, // Increased for development
//   message: 'Too many requests from this IP, please try again later.'
// });
// Apply to /api specifically
// app.use('/api', limiter);

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/votes', voteRoutes);
app.use('/api/elections', electionRoutes);
app.use('/api/admin', adminRoutes);

// Add a basic health check route
app.get('/health', (req, res) => res.status(200).json({ status: 'ok' }));

// Setup Database and Start Server
const startServer = async () => {
  try {
    let mongoUri = process.env.MONGO_URI;

    // Use In-Memory Replica Set for testing transactions locally if no URI is provided
    if (!mongoUri) {
      console.log('No MONGO_URI provided. Starting in-memory MongoDB Replica Set for testing...');
      // Transactions require a Replica
      //  Set
      const replSet = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
      mongoUri = replSet.getUri();
    }

    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
    });
    console.log(`Successfully connected to MongoDB at ${mongoUri}`);

    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Server startup failed:', error);
    process.exit(1);
  }
};

startServer();
