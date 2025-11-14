import express from 'express';
import cors from 'cors';
import fileUpload from 'express-fileupload';
import dotenv from 'dotenv';

// Configuração
dotenv.config();

// Rotas
import authRoutes from './api/auth/auth.routes.js';
import identityRoutes from './api/identity/identity.routes.js';
import contentRoutes from './api/content/content.routes.js';
import calendarRoutes from './api/calendar/calendar.routes.js';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

app.use(fileUpload({
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
  useTempFiles: true,
  tempFileDir: '/tmp/'
}));

// Health check
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'CreatorMind PRO API is running',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

// Rotas da API
app.use('/api/auth', authRoutes);
app.use('/api/identity', identityRoutes);
app.use('/api/content', contentRoutes);
app.use('/api/calendar', calendarRoutes);

// Error handling
app.use((err, req, res, next) => {
  console.error('Error:', err);

  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route not found'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════════╗
║                                                   ║
║         🚀 CreatorMind PRO API Server            ║
║                                                   ║
║         Server running on port ${PORT}              ║
║         Environment: ${process.env.NODE_ENV || 'development'}                  ║
║                                                   ║
║         Health: http://localhost:${PORT}/health      ║
║                                                   ║
╚═══════════════════════════════════════════════════╝
  `);
});

export default app;
