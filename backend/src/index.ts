import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import swaggerUi from 'swagger-ui-express';
import path from 'path';

import { pool } from './db';
import { initDb } from './db/seed';

import authRoutes from './routes/auth';
import eventsRoutes from './routes/events';
import feedbackRouter from './routes/feedback';
import registrationsRoutes from './routes/registrations';
import adminRoutes from './routes/admin';
import organizersRoutes from './routes/organizers';
import categoriesRoutes from './routes/categories';
import reportsRoutes from './routes/reports';
import paymentsRoutes from './routes/payments';
import checkinRoutes from './routes/checkin';

import { swaggerSpec } from './swagger';
import { getJwtSecret } from './utils/jwtSecret';

import eventImagesRoutes from './routes/eventImages';
import wishlistRoutes from './routes/wishlist';
import notificationRoutes from './routes/notifications';


dotenv.config();

// Fail fast at startup if production is missing a real JWT secret.
getJwtSecret();

const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());

// Serve uploaded event images
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

// Interactive Swagger UI documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Health check endpoint
app.get('/api/health', async (_req, res) => {
  try {
    const dbRes = await pool.query('SELECT NOW() as current_time');

    res.json({
      status: 'ok',
      service: 'Eventify Backend API',
      database: 'connected',
      db_time: dbRes.rows[0].current_time
    });
  } catch (err: any) {
    res.status(500).json({
      status: 'error',
      database: 'disconnected',
      error: err.message
    });
  }
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/events', eventsRoutes);
app.use('/api/feedback',feedbackRouter);
app.use('/api/registrations', registrationsRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/organizers', organizersRoutes);
app.use('/api/categories', categoriesRoutes);
app.use('/api/reports', reportsRoutes);
app.use('/api/payments', paymentsRoutes);
app.use('/api/events', eventImagesRoutes);
app.use('/api/checkin',checkinRoutes);
app.use('/api/wishlist',wishlistRoutes);
app.use('/api/notifications',notificationRoutes);

// Root route redirects to Swagger UI
app.get('/', (_req, res) => {
  res.redirect('/api-docs');
});

// Initialize DB schema then start server
initDb()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`🚀 Eventify Backend running at http://localhost:${PORT}`);
      console.log(`📚 Interactive Swagger API Docs: http://localhost:${PORT}/api-docs`);
      console.log(`🖼️ Event images: http://localhost:${PORT}/uploads/`);
    });
  })
  .catch((err) => {
    console.error('Failed to initialize database:', err);
    process.exit(1);
  });