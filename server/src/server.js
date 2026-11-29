const http = require('http');
const app = require('./app');
const connectDB = require('./config/db');
const { initializeSocket } = require('./config/socket');
const { port, nodeEnv } = require('./config/env');

process.on('uncaughtException', (err) => {
  console.error('UNCAUGHT EXCEPTION:', err.message);
  process.exit(1);
});

const server = http.createServer(app);
initializeSocket(server);

const startServer = async () => {
  await connectDB();
  server.listen(port, () => {
    console.log(`[Heimdall] Server running in ${nodeEnv} mode on port ${port}`);
    console.log(`[Heimdall] PID: ${process.pid}`);
    console.log(`[Heimdall] Platform: ${process.platform}`);
    console.log(`[Heimdall] Node Version: ${process.version}`);
  });
};

startServer();

process.on('unhandledRejection', (err) => {
  console.error('UNHANDLED REJECTION:', err.message);
  server.close(() => process.exit(1));
});
