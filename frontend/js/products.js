// ==========================================================
// products.html — listing, filtering, search, Buy Now modal
// ==========================================================

let allProducts = [];
let activeCategory = '';
let selectedProduct = null;

document.addEventListener('DOMContentLoaded', async () => {
  const params = new URLSearchParams(window.location.search);
  activeCategory = params.get('category') || '';
  const searchTerm = params.get('search') || '';

  if (searchTerm) {
    const input = document.getElementById('globalSearchInput');
    if (input) input.value = searchTerm;
  }

  renderChips();
  await loadProducts({ category: activeCategory, search: searchTerm });
  initBuyModal();
});

function renderChips() {
  const chipsEl = document.getElementById('filterChips');
  const all = [{ key: '', label: 'All' }, ...CATEGORIES.map((c) => ({ key: c.key, label: c.label }))];

  chipsEl.innerHTML = all
    .map(
      (c) => `<button class="chip ${c.key === activeCategory ? 'active' : ''}" data-key="${c.key}">${c.label}</button>`
    )
    .join('');

  chipsEl.querySelectorAll('.chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.key;
      chipsEl.querySelectorAll('.chip').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const url = new URL(window.location);
      if (activeCategory) url.searchParams.set('category', activeCategory);
      else url.searchParams.delete('category');
      window.history.replaceState({}, '', url);
      loadProducts({ category: activeCategory });
    });
  });
}

async function loadProducts(params = {}) {
  const grid = document.getElementById('productGrid');
  try {
    const cleanParams = {};
    if (params.category) cleanParams.category = params.category;
    if (params.search) cleanParams.search = params.search;

    allProducts = await Api.getProducts(cleanParams);
    renderGrid(allProducts);
  } catch (err) {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
      <h3>Couldn't load products</h3>
      <p>Make sure the backend server is running and Supabase is configured.</p>
    </div>`;
    console.error(err);
  }
}

function renderGrid(products) {
  const grid = document.getElementById('productGrid');
  const countEl = document.getElementById('resultCount');
  if (countEl) countEl.textContent = `${products.length} product${products.length !== 1 ? 's' : ''}`;

  if (!products.length) {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
      <h3>No products found</h3>
      <p>Try a different category or search term.</p>
    </div>`;
    return;
  }

  grid.innerHTML = products.map(productCard).join('');

  grid.querySelectorAll('[data-buy-id]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openBuyModal(btn.dataset.buyId);
    });
  });
}

function productCard(p) {
  const stock = stockBadge(p.stock);
  const img = p.image_url || 'images/placeholder.svg';
  return `
    <div class="product-card fade-in">
      <a href="product-details.html?id=${p.id}" class="product-media">
        ${p.stock <= 0 ? '<span class="badge badge-out">Out of stock</span>' : p.stock <= 3 ? `<span class="badge badge-low">Low stock</span>` : ''}
        <img src="${img}" alt="${escapeHtml(p.name)}" loading="lazy" onerror="this.src='images/placeholder.svg'">
      </a>
      <div class="product-body">
        <span class="product-cat">${escapeHtml(p.category)}</span>
        <a href="product-details.html?id=${p.id}"><h3 class="product-name">${escapeHtml(p.name)}</h3></a>
        ${p.model ? `<span class="product-model">Model: ${escapeHtml(p.model)}</span>` : ''}
        <div class="product-meta">
          <span>Rack ${escapeHtml(p.rack_no || '—')}</span>
          <span>Box ${escapeHtml(p.box_no || '—')}</span>
        </div>
        <div class="product-price-row">
          <span class="product-price">${formatCurrency(p.price)}</span>
          <span class="stock-pill ${stock.cls}">${stock.label}</span>
        </div>
      </div>
      <div class="product-actions">
        <button class="btn btn-primary btn-block" data-buy-id="${p.id}" ${p.stock <= 0 ? 'disabled' : ''}>
          ${p.stock <= 0 ? 'Out of Stock' : 'Buy Now'}
        </button>
      </div>
    </div>`;
}

// ---------------- Buy Now modal ----------------
function initBuyModal() {
  const overlay = document.getElementById('buyModal');
  const closeBtn = document.getElementById('closeBuyModal');
  const closeSuccessBtn = document.getElementById('closeSuccessBtn');
  const qtyInput = document.getElementById('buyQty');
  const priceInput = document.getElementById('buySellingPrice');

  if (!overlay) return;

  closeBtn.addEventListener('click', () => closeBuyModal());
  overlay.addEventListener('click', (e) => { if (e.target === overlay) closeBuyModal(); });
  closeSuccessBtn.addEventListener('click', () => closeBuyModal());

  document.getElementById('qtyMinus').addEventListener('click', () => {
    qtyInput.value = Math.max(1, Number(qtyInput.value) - 1);
    updateModalTotal();
  });
  document.getElementById('qtyPlus').addEventListener('click', () => {
    const max = selectedProduct ? selectedProduct.stock : 999;
    qtyInput.value = Math.min(max, Number(qtyInput.value) + 1);
    updateModalTotal();
  });
  qtyInput.addEventListener('input', updateModalTotal);
  priceInput.addEventListener('input', updateModalTotal);

  document.getElementById('confirmPurchaseBtn').addEventListener('click', confirmPurchase);
}

function openBuyModal(productId) {
  selectedProduct = allProducts.find((p) => p.id === productId);
  if (!selectedProduct) return;

  document.getElementById('modalProductInfo').innerHTML = `
    <img src="${selectedProduct.image_url || 'images/placeholder.svg'}" alt="${escapeHtml(selectedProduct.name)}" onerror="this.src='images/placeholder.svg'">
    <div>
      <h4>${escapeHtml(selectedProduct.name)}</h4>
      <span>${selectedProduct.model ? `Model: ${escapeHtml(selectedProduct.model)} · ` : ''}${selectedProduct.stock} in stock</span>
    </div>`;

  document.getElementById('buyQty').value = 1;
  document.getElementById('buyQty').max = selectedProduct.stock;
  document.getElementById('buySellingPrice').value = selectedProduct.price;

  document.getElementById('buyStepForm').classList.remove('hidden');
  document.getElementById('buySuccess').classList.add('hidden');
  updateModalTotal();

  document.getElementById('buyModal').classList.add('open');
}

function closeBuyModal() {
  document.getElementById('buyModal').classList.remove('open');
  selectedProduct = null;
}

function updateModalTotal() {
  const qty = Number(document.getElementById('buyQty').value) || 0;
  const price = Number(document.getElementById('buySellingPrice').value) || 0;
  document.getElementById('modalTotal').textContent = formatCurrency(qty * price);
}

async function confirmPurchase() {
  if (!selectedProduct) return;
  const qty = Number(document.getElementById('buyQty').value);
  const price = Number(document.getElementById('buySellingPrice').value);
  const btn = document.getElementById('confirmPurchaseBtn');

  if (!qty || qty < 1) return toast('Enter a valid quantity.', 'error');
  if (!price || price <= 0) return toast('Enter a valid selling price.', 'error');
  if (qty > selectedProduct.stock) return toast(`Only ${selectedProduct.stock} in stock.`, 'error');

  btn.disabled = true;
  btn.textContent = 'Processing...';

  try {
    await Api.createSale({ product_id: selectedProduct.id, quantity: qty, selling_price: price });
    document.getElementById('buyStepForm').classList.add('hidden');
    document.getElementById('buySuccess').classList.remove('hidden');
    toast('Purchase completed successfully.', 'success');
    // Refresh local stock so the grid reflects the sale immediately
    await loadProducts({ category: activeCategory });
  } catch (err) {
    toast(err.message || 'Purchase failed.', 'error');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Confirm Purchase';
  }
}
