// ==========================================================
// product-details.html — single product view + Buy Now
// ==========================================================

let selectedProduct = null;

document.addEventListener('DOMContentLoaded', async () => {
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');
  const container = document.getElementById('pdContent');

  if (!id) {
    container.innerHTML = emptyState('No product specified.');
    return;
  }

  try {
    selectedProduct = await Api.getProduct(id);
    renderProduct(selectedProduct);
    initBuyModal();
  } catch (err) {
    container.innerHTML = emptyState('Product not found.');
  }
});

function emptyState(message) {
  return `<div class="empty-state" style="grid-column:1/-1;">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
    <h3>${message}</h3>
    <p><a href="products.html">Browse all products</a></p>
  </div>`;
}

function renderProduct(p) {
  const stock = stockBadge(p.stock);
  document.title = `${p.name} | Patel iPhone Care Kavali`;

  document.getElementById('pdContent').innerHTML = `
    <div class="pd-media" id="pdMedia">
      <img src="${p.image_url || 'images/placeholder.svg'}" alt="${escapeHtml(p.name)}" onerror="this.src='images/placeholder.svg'">
    </div>
    <div>
      <span class="product-cat">${escapeHtml(p.category)}</span>
      <h1 style="margin:8px 0 6px;font-size:28px;">${escapeHtml(p.name)}</h1>
      ${p.model ? `<p style="margin-bottom:14px;">Model: ${escapeHtml(p.model)}</p>` : ''}

      <div class="product-price-row" style="padding:0 0 6px;">
        <span class="product-price" style="font-size:26px;">${formatCurrency(p.price)}</span>
        <span class="stock-pill ${stock.cls}">${stock.label}</span>
      </div>

      ${p.description ? `<p>${escapeHtml(p.description)}</p>` : ''}

      <div class="pd-info-grid">
        <div class="pd-info-item"><span>Category</span><strong>${escapeHtml(p.category)}</strong></div>
        <div class="pd-info-item"><span>Rack No.</span><strong>${escapeHtml(p.rack_no || '—')}</strong></div>
        <div class="pd-info-item"><span>Box No.</span><strong>${escapeHtml(p.box_no || '—')}</strong></div>
        <div class="pd-info-item"><span>Stock</span><strong>${p.stock} unit${p.stock !== 1 ? 's' : ''}</strong></div>
      </div>

      <button class="btn btn-primary btn-block" id="pdBuyBtn" ${p.stock <= 0 ? 'disabled' : ''}>
        ${p.stock <= 0 ? 'Out of Stock' : 'Buy Now'}
      </button>
    </div>`;

  document.getElementById('pdBuyBtn').addEventListener('click', openBuyModal);

  const media = document.getElementById('pdMedia');
  media.addEventListener('click', () => media.classList.toggle('zoomed'));
}

// ---------------- Buy Now modal ----------------
function initBuyModal() {
  const overlay = document.getElementById('buyModal');
  document.getElementById('closeBuyModal').addEventListener('click', closeBuyModal);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) closeBuyModal(); });
  document.getElementById('closeSuccessBtn').addEventListener('click', closeBuyModal);

  const qtyInput = document.getElementById('buyQty');
  const priceInput = document.getElementById('buySellingPrice');

  document.getElementById('qtyMinus').addEventListener('click', () => {
    qtyInput.value = Math.max(1, Number(qtyInput.value) - 1);
    updateModalTotal();
  });
  document.getElementById('qtyPlus').addEventListener('click', () => {
    qtyInput.value = Math.min(selectedProduct.stock, Number(qtyInput.value) + 1);
    updateModalTotal();
  });
  qtyInput.addEventListener('input', updateModalTotal);
  priceInput.addEventListener('input', updateModalTotal);
  document.getElementById('confirmPurchaseBtn').addEventListener('click', confirmPurchase);
}

function openBuyModal() {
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
}

function updateModalTotal() {
  const qty = Number(document.getElementById('buyQty').value) || 0;
  const price = Number(document.getElementById('buySellingPrice').value) || 0;
  document.getElementById('modalTotal').textContent = formatCurrency(qty * price);
}

async function confirmPurchase() {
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
    selectedProduct = await Api.getProduct(selectedProduct.id);
    renderProduct(selectedProduct);
  } catch (err) {
    toast(err.message || 'Purchase failed.', 'error');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Confirm Purchase';
  }
}
