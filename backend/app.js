const express = require('express');
const cors = require('cors');

const searchRouter = require('./routes/search');

const app = express();

app.use(cors());
app.use(express.json());

// API routes
app.use('/api/search', searchRouter);

module.exports = app;
