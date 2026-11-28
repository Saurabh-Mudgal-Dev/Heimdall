const express = require('express');
const cors = require('cors');
const { clientUrl } = require('./config/env');
const errorMiddleware = require('./middlewares/errorMiddleware');

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors({ origin: clientUrl, credentials: true }));

app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Heimdall API is running', timestamp: new Date() });
});

// routes will be mounted here

app.use(errorMiddleware);

module.exports = app;
