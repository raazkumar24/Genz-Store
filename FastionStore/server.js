import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import zlib from 'zlib';

import connectDB from './config/database.js';
import productRoutes from './routes/productRoutes.js';
import authRoutes from './routes/authRoutes.js';
import cartRoutes from './routes/cartRoutes.js';
import collectionRoutes from './routes/collectionRoutes.js';
import heroConfigRoutes from './routes/heroConfigRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';

// Load environment variables
dotenv.config();

// Connect to MongoDB database
connectDB();

const app = express();
const PORT = process.env.PORT || 5000;

app.disable('x-powered-by');
app.set('etag', 'strong');

// Lightweight built-in gzip compression for JSON payloads >= 1 KB
app.use((req, res, next) => {
  const accept = String(req.headers['accept-encoding'] || '');
  if (!accept.includes('gzip')) return next();

  const origJson = res.json.bind(res);
  res.json = (body) => {
    if (
      req.method === 'HEAD' ||
      res.statusCode === 204 ||
      res.statusCode === 304 ||
      res.headersSent ||
      res.getHeader('Content-Encoding')
    ) {
      return origJson(body);
    }
    const jsonStr = JSON.stringify(body);
    if (!jsonStr || jsonStr.length < 1024) {
      return origJson(body);
    }
    try {
      const gz = zlib.gzipSync(jsonStr);
      res.setHeader('Content-Encoding', 'gzip');
      res.setHeader('Vary', 'Accept-Encoding');
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      return res.send(gz);
    } catch {
      return origJson(body);
    }
  };
  next();
});

// Global Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use('/uploads', express.static('uploads', { maxAge: '7d' }));

// Health check endpoints (fast no-DB check for uptime pings & load balancers)
const healthCheck = (req, res) => {
  res.status(200).json({
    status: 'healthy',
    message: 'Fastion Store API server is running smoothly',
    timestamp: new Date().toISOString(),
  });
};
app.get('/', healthCheck);
app.get('/health', healthCheck);

// Mount Application Routes
app.use('/api/products', productRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/collections', collectionRoutes);
app.use('/api/hero-config', heroConfigRoutes);
app.use('/api/notifications', notificationRoutes);

// Start HTTP Server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});