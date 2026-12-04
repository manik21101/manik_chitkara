const path = require('path');
const dotenv = require('dotenv');
const express = require('express');
const cors = require('cors');

dotenv.config({ path: path.resolve(__dirname, '../.env') });
const authRoutes = require('./routes/authRoutes');
const candidateRoutes = require('./routes/candidateRoutes');
const companyRoutes = require('./routes/companyRoutes');
const jobRoutes = require('./routes/jobRoutes');
const savedJobRoutes = require('./routes/savedJobRoutes');
const applicationRoutes = require('./routes/applicationRoutes');
const interviewRoutes = require('./routes/interviewRoutes');
const feedbackRoutes = require('./routes/feedbackRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const reportRoutes = require('./routes/reportRoutes');
const adminRoutes = require('./routes/adminRoutes');
const { notFoundHandler, errorHandler } = require('./middleware/errorMiddleware');
const connectDB = require('./config/db');
const { findStoredFile, usesRemoteStore } = require('./utils/fileStore');

const app = express();

const allowedOrigin = process.env.CLIENT_URL;
app.use(
  cors({
    origin: !allowedOrigin || allowedOrigin === '*' ? true : allowedOrigin,
    credentials: true
  })
);
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

app.use(async (req, res, next) => {
  if (req.path === '/api/health') return next();
  try {
    await connectDB();
    return next();
  } catch (err) {
    return next(err);
  }
});

app.get('/uploads/:folder/:filename', async (req, res, next) => {
  if (!usesRemoteStore()) return next();
  const filename = req.params.filename;
  if (!/^[a-zA-Z0-9._-]+$/.test(filename) || !/^[a-zA-Z0-9_-]+$/.test(req.params.folder)) {
    return next();
  }
  try {
    const file = await findStoredFile(`uploads/${req.params.folder}/${filename}`);
    if (!file) return next();
    res.set('Content-Type', file.mime);
    res.set('Cache-Control', 'public, max-age=86400');
    return res.send(file.data);
  } catch (err) {
    return next(err);
  }
});

// Serve uploaded resumes, avatars, and company logos from disk in local development
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

app.get('/api/health', async (req, res) => {
  try {
    await connectDB();
    return res.json({ success: true, message: 'HireSphere API is running', database: 'connected' });
  } catch (err) {
    console.error('Health check database error:', err.message);
    return res.status(503).json({
      success: false,
      message: 'HireSphere API is running, but the database is unavailable.'
    });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/candidate', candidateRoutes);
app.use('/api/companies', companyRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/saved-jobs', savedJobRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/interviews', interviewRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/admin', adminRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
