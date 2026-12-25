require('dotenv').config();

const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const employeeRoutes = require('./routes/employeeRoutes');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const app = express();

const clientOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

// In production CLIENT_ORIGIN is set to the Render frontend URL.
// During development it defaults to localhost:5173.
const corsOrigin = !clientOrigin || clientOrigin === '*'
  ? true
  : clientOrigin.split(',').map((o) => o.trim());

app.use(cors({ origin: corsOrigin, credentials: true }));
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: true }));

// Health check endpoint (also used by deployment platforms).
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Employee Management System API is running',
    database: require('mongoose').connection.readyState === 1 ? 'connected' : 'disconnected',
  });
});

app.use('/api/employees', employeeRoutes);

// Unknown API routes return JSON 404 instead of HTML.
app.use(notFoundHandler);
app.use(errorHandler);

// When run directly (npm start / npm run dev) connect to MongoDB and listen.
// When required (tests) the app is exported without starting a server.
if (require.main === module) {
  const PORT = process.env.PORT || 5000;

  connectDB().then(() => {
    const server = app.listen(PORT, () => {
      console.log(`API listening on http://localhost:${PORT}`);
    });

    server.on('error', (err) => {
      console.error(`Server error: ${err.message}`);
      process.exit(1);
    });
  });
}

module.exports = app;
