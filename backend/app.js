const express = require('express');
const cors = require('cors');

const searchRouter = require('./routes/search');
const authRouter = require('./routes/auth');

const app = express();

app.use(cors());
app.use(express.json());

// Root route
app.get('/', (req, res) => {
  res.json({
    message: 'TalkWise API Server',
    version: '1.0.0',
    endpoints: {
      search: '/api/search',
      auth: '/api/auth'
    }
  });
});

// API routes
app.use('/api/search', searchRouter);
app.use('/api/auth', authRouter);

module.exports = app;
