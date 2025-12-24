const express = require('express');
const cors = require('cors');

const searchRouter = require('./routes/search');
const authRouter = require('./routes/auth');
const userRouter = require('./routes/user');

const app = express();

app.use(cors());
app.use(express.json());

// API routes
app.use('/api/search', searchRouter);
app.use('/api/auth', authRouter);
app.use('/api/user', userRouter);

module.exports = app;
