const express = require('express');
const router = express.Router();
const multer = require('multer');
const { supabase, STORAGE_BUCKET } = require('../config/supabase');
const { requireAdmin } = require('../middleware/auth');

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

// GET /api/products - list all, optional ?category= & ?search=
router.get('/', async (req, res) => {
  try {
    const { category, search } = req.query;
    let query = supabase.from('products').select('*').order('created_at', { ascending: false });

    if (category) {
      query = query.eq('category', category);
    }
    if (search) {
      // Search across name, model, category (case-insensitive)
      query = query.or(
        `name.ilike.%${search}%,model.ilike.%${search}%,category.ilike.%${search}%`
      );
    }

    const { data, error } = await query;
    if (error) throw error;
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch products.' });
  }
});

// GET /api/products/:id
router.get('/:id', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (error) throw error;
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(404).json({ error: 'Product not found.' });
  }
});

// POST /api/products - create (admin only, multipart form with "image")
router.post('/', requireAdmin, upload.single('image'), async (req, res) => {
  try {
    const { name, model, category, price, stock, rack_no, box_no, description } = req.body;

    if (!name || !category || price === undefined || stock === undefined) {
      return res.status(400).json({ error: 'name, category, price and stock are required.' });
    }

    let imageUrl = null;

    if (req.file) {
      const fileExt = req.file.originalname.split('.').pop();
      const fileName = `products/${Date.now()}-${Math.round(Math.random() * 1e6)}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from(STORAGE_BUCKET)
        .upload(fileName, req.file.buffer, { contentType: req.file.mimetype });

      if (uploadError) throw uploadError;

      const { data: publicUrlData } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(fileName);
      imageUrl = publicUrlData.publicUrl;
    }

    const { data, error } = await supabase
      .from('products')
      .insert([
        {
          name,
          model: model || null,
          category,
          price: Number(price),
          stock: Number(stock),
          rack_no: rack_no || null,
          box_no: box_no || null,
          description: description || null,
          image_url: imageUrl,
        },
      ])
      .select()
      .single();

    if (error) throw error;
    res.status(201).json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create product.' });
  }
});

// PUT /api/products/:id - update (admin only)
router.put('/:id', requireAdmin, upload.single('image'), async (req, res) => {
  try {
    const { name, model, category, price, stock, rack_no, box_no, description } = req.body;
    const updates = {};

    if (name !== undefined) updates.name = name;
    if (model !== undefined) updates.model = model;
    if (category !== undefined) updates.category = category;
    if (price !== undefined) updates.price = Number(price);
    if (stock !== undefined) updates.stock = Number(stock);
    if (rack_no !== undefined) updates.rack_no = rack_no;
    if (box_no !== undefined) updates.box_no = box_no;
    if (description !== undefined) updates.description = description;

    if (req.file) {
      const fileExt = req.file.originalname.split('.').pop();
      const fileName = `products/${Date.now()}-${Math.round(Math.random() * 1e6)}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from(STORAGE_BUCKET)
        .upload(fileName, req.file.buffer, { contentType: req.file.mimetype });

      if (uploadError) throw uploadError;

      const { data: publicUrlData } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(fileName);
      updates.image_url = publicUrlData.publicUrl;
    }

    const { data, error } = await supabase
      .from('products')
      .update(updates)
      .eq('id', req.params.id)
      .select()
      .single();

    if (error) throw error;
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update product.' });
  }
});

// DELETE /api/products/:id - admin only
router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    const { error } = await supabase.from('products').delete().eq('id', req.params.id);
    if (error) throw error;
    res.json({ message: 'Product deleted successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete product.' });
  }
});

module.exports = router;
