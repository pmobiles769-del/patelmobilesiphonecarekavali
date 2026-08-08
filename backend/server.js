const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
require('dotenv').config();

const productsRouter = require('./routes/products');
const salesRouter = require('./routes/sales');
const adminRouter = require('./routes/admin');

const app = express();
const PORT = process.env.PORT || 5000;

// ---- Middleware ----
const allowedOrigins = (process.env.CORS_ORIGIN || '*')
  .split(',')
  .map((o) => o.trim());

app.use(
  cors({
    origin: allowedOrigins.includes('*') ? true : allowedOrigins,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// Serve the frontend as static files so the whole project can run from one server
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// ---- API Routes ----
app.use('/api/products', productsRouter);
app.use('/api/sales', salesRouter);
app.use('/api/admin', adminRouter);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', shop: 'Patel iPhone Care Kavali' });
});

// Fallback to index.html for any non-API route (simple multi-page site, so
// this mainly helps with direct refresh on hosting providers that need it)
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  res.sendFile(path.join(__dirname, '..', 'frontend', 'index.html'), (err) => {
    if (err) next();
  });
});

// ---- Error handler ----
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Something went wrong on the server.' });
});

app.listen(PORT, () => {
  console.log(`\n🔵🟠 Patel iPhone Care Kavali server running at http://localhost:${PORT}\n`);
});
