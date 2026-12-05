const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const { clientUrl } = require('./config/env');
const errorMiddleware = require('./middlewares/errorMiddleware');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const departmentRoutes = require('./routes/departmentRoutes');
const caseRoutes = require('./routes/caseRoutes');
const evidenceRoutes = require('./routes/evidenceRoutes');
const custodyRoutes = require('./routes/custodyRoutes');
const forensicReportRoutes = require('./routes/forensicReportRoutes');
const warrantRoutes = require('./routes/warrantRoutes');
const auditLogRoutes = require('./routes/auditLogRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const chatRoutes = require('./routes/chatRoutes');

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors({ origin: clientUrl, credentials: true }));

app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Heimdall API is running', timestamp: new Date() });
});

app.use('/api', async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    next(err);
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/cases', caseRoutes);
app.use('/api/evidence', evidenceRoutes);
app.use('/api/custody', custodyRoutes);
app.use('/api/forensic-reports', forensicReportRoutes);
app.use('/api/warrants', warrantRoutes);
app.use('/api/audit-logs', auditLogRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/chat', chatRoutes);

app.use(errorMiddleware);

module.exports = app;
