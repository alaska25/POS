require('dotenv').config();

const express = require('express');
const cors    = require('cors');
const morgan  = require('morgan');

const connectDB = require('./config/db');

// ─── Bootstrap ───────────────────────────────────────────────────────────────
connectDB();

const app = express();

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(cors({
  origin:      process.env.CLIENT_URL || '*',
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use('/api/auth',      require('./routes/authRoutes'));
app.use('/api/customers', require('./routes/customerRoutes'));
app.use('/api/services',  require('./routes/serviceRoutes'));
app.use('/api/jobs',      require('./routes/jobRoutes'));
app.use('/api/invoices',  require('./routes/invoiceRoutes'));
app.use('/api/payments',  require('./routes/paymentRoutes'));
app.use('/api/reports',   require('./routes/reportRoutes'));
app.use('/api/users',     require('./routes/userRoutes'));
app.use('/api/admin',     require('./routes/adminRoutes'));

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({
    status:    'OK',
    env:       process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString(),
    uptime:    `${Math.floor(process.uptime())}s`,
  });
});

// ─── 404 Handler ──────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// ─── Global Error Handler ─────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;

  if (statusCode === 500) {
    console.error(`[${new Date().toISOString()}] ❌ Internal Error:`, err.stack);
  }

  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack }),
  });
});

// ─── Start Server ─────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log('─────────────────────────────────────────');
  console.log(`  🚀 FlowPOS Server`);
  console.log(`  📡 Port     : ${PORT}`);
  console.log(`  🌍 Env      : ${process.env.NODE_ENV || 'development'}`);
  console.log(`  📧 Mailer   : ${process.env.EMAIL_USER || 'not configured'}`);
  console.log(`  ⏱  Started  : ${new Date().toISOString()}`);
  console.log('─────────────────────────────────────────');
});

// ─── Graceful Shutdown ────────────────────────────────────────────────────────
const shutdown = (signal) => {
  console.log(`\n⚠️  ${signal} received. Shutting down gracefully...`);
  server.close(() => {
    console.log('✅ HTTP server closed.');
    process.exit(0);
  });
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT',  () => shutdown('SIGINT'));

process.on('unhandledRejection', (reason) => {
  console.error(`[${new Date().toISOString()}] 🔥 Unhandled Rejection:`, reason);
  server.close(() => process.exit(1));
});

process.on('uncaughtException', (err) => {
  console.error(`[${new Date().toISOString()}] 💥 Uncaught Exception:`, err.stack);
  server.close(() => process.exit(1));
});