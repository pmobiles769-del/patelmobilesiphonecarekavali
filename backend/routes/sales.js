const express = require('express');
const router = express.Router();
const { supabase } = require('../config/supabase');
const { requireAdmin } = require('../middleware/auth');

// POST /api/sales - record a sale, reduce stock (public: customers "Buy Now")
router.post('/', async (req, res) => {
  try {
    const { product_id, quantity, selling_price } = req.body;

    if (!product_id || !quantity || !selling_price) {
      return res
        .status(400)
        .json({ error: 'product_id, quantity and selling_price are required.' });
    }

    const qty = Number(quantity);
    const price = Number(selling_price);

    const { data: product, error: productError } = await supabase
      .from('products')
      .select('*')
      .eq('id', product_id)
      .single();

    if (productError || !product) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    if (product.stock < qty) {
      return res.status(400).json({ error: `Only ${product.stock} unit(s) left in stock.` });
    }

    const totalAmount = qty * price;

    // Insert sale record
    const { data: sale, error: saleError } = await supabase
      .from('sales')
      .insert([
        {
          product_id: product.id,
          product_name: product.name,
          model: product.model,
          selling_price: price,
          quantity: qty,
          total_amount: totalAmount,
        },
      ])
      .select()
      .single();

    if (saleError) throw saleError;

    // Reduce stock
    const { error: updateError } = await supabase
      .from('products')
      .update({ stock: product.stock - qty })
      .eq('id', product.id);

    if (updateError) throw updateError;

    res.status(201).json({
      message: 'Thank you for shopping at Patel iPhone Care Kavali',
      sale,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to complete purchase.' });
  }
});

// GET /api/sales - history, admin only. Supports ?date=YYYY-MM-DD and ?search=
router.get('/', requireAdmin, async (req, res) => {
  try {
    const { date, search } = req.query;
    let query = supabase.from('sales').select('*').order('created_at', { ascending: false });

    if (date) {
      const start = `${date}T00:00:00`;
      const end = `${date}T23:59:59`;
      query = query.gte('created_at', start).lte('created_at', end);
    }

    if (search) {
      query = query.or(`product_name.ilike.%${search}%,model.ilike.%${search}%`);
    }

    const { data, error } = await query;
    if (error) throw error;
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch sales history.' });
  }
});


// DELETE /api/sales/:id - delete a sale, admin only
router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({ error: 'Sale ID is required.' });
    }

    // Get the sale first so the stock quantity can be restored.
    const { data: sale, error: saleFetchError } = await supabase
      .from('sales')
      .select('*')
      .eq('id', id)
      .single();

    if (saleFetchError || !sale) {
      return res.status(404).json({ error: 'Sale not found.' });
    }

    // Delete the sale record.
    const { error: deleteError } = await supabase
      .from('sales')
      .delete()
      .eq('id', id);

    if (deleteError) throw deleteError;

    // Restore the sold quantity to the product stock.
    if (sale.product_id && Number(sale.quantity) > 0) {
      const { data: product, error: productFetchError } = await supabase
        .from('products')
        .select('stock')
        .eq('id', sale.product_id)
        .single();

      if (!productFetchError && product) {
        const restoredStock = Number(product.stock || 0) + Number(sale.quantity);

        const { error: stockError } = await supabase
          .from('products')
          .update({ stock: restoredStock })
          .eq('id', sale.product_id);

        if (stockError) {
          console.error('Sale deleted but stock could not be restored:', stockError);
          return res.status(500).json({
            error: 'Sale was deleted, but product stock could not be restored. Please check stock manually.'
          });
        }
      }
    }

    res.json({
      success: true,
      message: 'Sale deleted successfully and stock restored.'
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete sale.' });
  }
});

module.exports = router;
