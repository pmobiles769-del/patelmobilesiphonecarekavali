// ==========================================================
// admin.html — dashboard stats + product management
// ==========================================================

let adminProducts = [];
let editingId = null;
let selectedImageFile = null;
let adminActiveCategory = '';

document.addEventListener('DOMContentLoaded', async () => {
  if (!Api.isLoggedIn()) {
    window.location.href = 'login.html';
    return;
  }

  populateCategorySelect();
  renderAdminChips();
  initUploadDrop();
  initProductForm();

  document.getElementById('logoutBtn').addEventListener('click', handleLogout);
  document.getElementById('cancelEditBtn').addEventListener('click', resetForm);

  await Promise.all([loadDashboard(), loadAdminProducts()]);
});

// ---------------- Dashboard ----------------
async function loadDashboard() {
  try {
    const stats = await Api.getDashboard();
    document.getElementById('statTotalProducts').textContent = stats.totalProducts;
    document.getElementById('statTotalStock').textContent = stats.totalStock;
    document.getElementById('statTodaysSales').textContent = formatCurrency(stats.todaysSales);
    document.getElementById('statTotalSales').textContent = formatCurrency(stats.totalSales);
  } catch (err) {
    if (err.status === 401) return handleUnauthorized();
    toast('Failed to load dashboard stats.', 'error');
  }
}

function handleUnauthorized() {
  Api.clearToken();
  toast('Session expired. Please log in again.', 'error');
  setTimeout(() => (window.location.href = 'login.html'), 800);
}

async function handleLogout() {
  try { await Api.logout(); } catch (e) { /* ignore */ }
  Api.clearToken();
  window.location.href = 'login.html';
}

// ---------------- Category select / chips ----------------
function populateCategorySelect() {
  const select = document.getElementById('fieldCategory');
  select.innerHTML = CATEGORIES.map((c) => `<option value="${c.key}">${c.label}</option>`).join('');
}

function renderAdminChips() {
  const chipsEl = document.getElementById('adminFilterChips');
  const all = [{ key: '', label: 'All' }, ...CATEGORIES.map((c) => ({ key: c.key, label: c.label }))];
  chipsEl.innerHTML = all
    .map((c) => `<button class="chip ${c.key === adminActiveCategory ? 'active' : ''}" data-key="${c.key}">${c.label}</button>`)
    .join('');
  chipsEl.querySelectorAll('.chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      adminActiveCategory = btn.dataset.key;
      chipsEl.querySelectorAll('.chip').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      renderAdminTable();
    });
  });
}

// ---------------- Product table ----------------
async function loadAdminProducts() {
  try {
    adminProducts = await Api.getProducts();
    renderAdminTable();
  } catch (err) {
    if (err.status === 401) return handleUnauthorized();
    toast('Failed to load products.', 'error');
  }
}

function renderAdminTable() {
  const body = document.getElementById('adminProductsBody');
  const list = adminActiveCategory
    ? adminProducts.filter((p) => p.category === adminActiveCategory)
    : adminProducts;

  if (!list.length) {
    body.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:30px;color:var(--slate);">No products yet. Add your first product above.</td></tr>`;
    return;
  }

  body.innerHTML = list
    .map(
      (p) => `
    <tr>
      <td><img class="table-thumb" src="${p.image_url || 'images/placeholder.svg'}" alt="" onerror="this.src='images/placeholder.svg'"></td>
      <td><strong>${escapeHtml(p.name)}</strong>${p.model ? `<div style="font-size:11.5px;color:var(--slate);">${escapeHtml(p.model)}</div>` : ''}</td>
      <td>${escapeHtml(p.category)}</td>
      <td>${formatCurrency(p.price)}</td>
      <td>${p.stock}</td>
      <td>R:${escapeHtml(p.rack_no || '—')} / B:${escapeHtml(p.box_no || '—')}</td>
      <td>
        <div class="row-actions">
          <button title="Edit" data-edit="${p.id}"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg></button>
          <button title="Delete" class="danger" data-delete="${p.id}"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg></button>
        </div>
      </td>
    </tr>`
    )
    .join('');

  body.querySelectorAll('[data-edit]').forEach((b) => b.addEventListener('click', () => startEdit(b.dataset.edit)));
  body.querySelectorAll('[data-delete]').forEach((b) => b.addEventListener('click', () => confirmDelete(b.dataset.delete)));
}

// ---------------- Upload drop zone ----------------
function initUploadDrop() {
  const drop = document.getElementById('uploadDrop');
  const input = document.getElementById('imageInput');
  const preview = document.getElementById('uploadPreview');
  const label = document.getElementById('uploadLabel');

  drop.addEventListener('click', () => input.click());
  input.addEventListener('change', () => {
    if (input.files[0]) handleImageFile(input.files[0], preview, label);
  });

  ['dragover', 'dragenter'].forEach((evt) =>
    drop.addEventListener(evt, (e) => { e.preventDefault(); drop.classList.add('dragover'); })
  );
  ['dragleave', 'drop'].forEach((evt) =>
    drop.addEventListener(evt, (e) => { e.preventDefault(); drop.classList.remove('dragover'); })
  );
  drop.addEventListener('drop', (e) => {
    const file = e.dataTransfer.files[0];
    if (file) handleImageFile(file, preview, label);
  });
}

function handleImageFile(file, preview, label) {
  selectedImageFile = file;
  const reader = new FileReader();
  reader.onload = () => {
    preview.src = reader.result;
    preview.classList.remove('hidden');
    label.textContent = file.name;
  };
  reader.readAsDataURL(file);
}

// ---------------- Product form (create/update) ----------------
function initProductForm() {
  document.getElementById('productForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('submitProductBtn');
    btn.disabled = true;
    btn.textContent = editingId ? 'Updating...' : 'Uploading...';

    const formData = new FormData();
    formData.append('name', document.getElementById('fieldName').value.trim());
    formData.append('model', document.getElementById('fieldModel').value.trim());
    formData.append('category', document.getElementById('fieldCategory').value);
    formData.append('price', document.getElementById('fieldPrice').value);
    formData.append('stock', document.getElementById('fieldStock').value);
    formData.append('rack_no', document.getElementById('fieldRack').value.trim());
    formData.append('box_no', document.getElementById('fieldBox').value.trim());
    formData.append('description', document.getElementById('fieldDescription').value.trim());
    if (selectedImageFile) formData.append('image', selectedImageFile);

    try {
      if (editingId) {
        await Api.updateProduct(editingId, formData);
        toast('Product updated successfully.', 'success');
      } else {
        await Api.createProduct(formData);
        toast('Product uploaded successfully.', 'success');
      }
      resetForm();
      await Promise.all([loadAdminProducts(), loadDashboard()]);
    } catch (err) {
      if (err.status === 401) return handleUnauthorized();
      toast(err.message || 'Something went wrong.', 'error');
    } finally {
      btn.disabled = false;
      btn.textContent = editingId ? 'Update Product' : 'Upload Product';
    }
  });
}

function startEdit(id) {
  const p = adminProducts.find((x) => x.id === id);
  if (!p) return;

  editingId = id;
  document.getElementById('formTitle').textContent = 'Edit Product';
  document.getElementById('submitProductBtn').textContent = 'Update Product';
  document.getElementById('cancelEditBtn').classList.remove('hidden');

  document.getElementById('fieldName').value = p.name || '';
  document.getElementById('fieldModel').value = p.model || '';
  document.getElementById('fieldCategory').value = p.category;
  document.getElementById('fieldPrice').value = p.price;
  document.getElementById('fieldStock').value = p.stock;
  document.getElementById('fieldRack').value = p.rack_no || '';
  document.getElementById('fieldBox').value = p.box_no || '';
  document.getElementById('fieldDescription').value = p.description || '';

  const preview = document.getElementById('uploadPreview');
  if (p.image_url) {
    preview.src = p.image_url;
    preview.classList.remove('hidden');
  }
  selectedImageFile = null;

  document.getElementById('products').scrollIntoView({ behavior: 'smooth' });
}

function resetForm() {
  editingId = null;
  selectedImageFile = null;
  document.getElementById('productForm').reset();
  document.getElementById('formTitle').textContent = 'Upload New Product';
  document.getElementById('submitProductBtn').textContent = 'Upload Product';
  document.getElementById('cancelEditBtn').classList.add('hidden');
  document.getElementById('uploadPreview').classList.add('hidden');
  document.getElementById('uploadLabel').textContent = 'Click to upload an image, or drag and drop (JPG/PNG, up to 5MB)';
}

async function confirmDelete(id) {
  const p = adminProducts.find((x) => x.id === id);
  if (!p) return;
  if (!window.confirm(`Delete "${p.name}"? This cannot be undone.`)) return;

  try {
    await Api.deleteProduct(id);
    toast('Product deleted.', 'success');
    await Promise.all([loadAdminProducts(), loadDashboard()]);
  } catch (err) {
    if (err.status === 401) return handleUnauthorized();
    toast(err.message || 'Failed to delete product.', 'error');
  }
}
