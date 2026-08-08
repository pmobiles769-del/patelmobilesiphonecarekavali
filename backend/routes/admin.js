const express = require('express');
const router = express.Router();
const { issueToken, requireAdmin } = require('../middleware/auth');
const { supabase } = require('../config/supabase');
require('dotenv').config();

// POST /api/admin/login
router.post('/login', (req, res) => {
  const { password } = req.body;
  const adminPassword = process.env.ADMIN_PASSWORD || 'iphone care';

  if (!password) {
    return res.status(400).json({ error: 'Password is required.' });
  }

  if (password !== adminPassword) {
    return res.status(401).json({ error: 'Incorrect password.' });
  }

  const token = issueToken();
  res.json({ token, message: 'Login successful.' });
});

// POST /api/admin/logout (stateless token, so this is mostly symbolic)
router.post('/logout', requireAdmin, (req, res) => {
  res.json({ message: 'Logged out successfully.' });
});

// GET /api/admin/dashboard - summary cards
router.get('/dashboard', requireAdmin, async (req, res) => {
  try {
    const { data: products, error: productsError } = await supabase
      .from('products')
      .select('id, stock');

    if (productsError) throw productsError;

    const totalProducts = products.length;
    const totalStock = products.reduce((sum, p) => sum + (p.stock || 0), 0);

    const { data: sales, error: salesError } = await supabase
      .from('sales')
      .select('total_amount, created_at');

    if (salesError) throw salesError;

    const totalSales = sales.reduce((sum, s) => sum + Number(s.total_amount || 0), 0);

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const todaysSales = sales
      .filter((s) => new Date(s.created_at) >= startOfToday)
      .reduce((sum, s) => sum + Number(s.total_amount || 0), 0);

    res.json({
      totalProducts,
      totalStock,
      todaysSales,
      totalSales,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load dashboard stats.' });
  }
});

module.exports = router;
