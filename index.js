require('dotenv').config();
const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/auth');
const eventRoutes = require('./routes/events');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// In-memory data storage
global.users = [];
global.events = [];

// Routes
app.use('/auth', authRoutes);
app.use('/events', eventRoutes);

// Default route
app.get('/', (req, res) => {
  res.send('Virtual Event Management Platform API');
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

module.exports = app;
