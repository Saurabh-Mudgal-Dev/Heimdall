const express = require('express');
const cors = require('cors');
const { clientUrl } = require('./config/env');
const errorMiddleware = require('./middlewares/errorMiddleware');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors({ origin: clientUrl, credentials: true }));

app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Heimdall API is running', timestamp: new Date() });
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);

app.use(errorMiddleware);

module.exports = app;
