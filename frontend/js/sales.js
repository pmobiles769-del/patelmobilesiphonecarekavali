// ==========================================================
// sales.html — sales history with search + date filter + delete
// ==========================================================

document.addEventListener('DOMContentLoaded', async () => {
  if (!Api.isLoggedIn()) {
    window.location.href = 'login.html';
    return;
  }

  document.getElementById('logoutBtn').addEventListener('click', handleLogout);
  document.getElementById('applyFiltersBtn').addEventListener('click', loadSales);
  document.getElementById('clearFiltersBtn').addEventListener('click', () => {
    document.getElementById('salesSearchInput').value = '';
    document.getElementById('salesDateInput').value = '';
    loadSales();
  });
  document.getElementById('salesSearchInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') loadSales();
  });

  await loadSales();
});

async function handleLogout() {
  try { await Api.logout(); } catch (e) { /* ignore */ }
  Api.clearToken();
  window.location.href = 'login.html';
}

async function loadSales() {
  const body = document.getElementById('salesBody');
  const summary = document.getElementById('salesSummary');
  const search = document.getElementById('salesSearchInput').value.trim();
  const date = document.getElementById('salesDateInput').value;

  body.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:30px;color:var(--slate);">Loading sales...</td></tr>`;

  try {
    const params = {};
    if (search) params.search = search;
    if (date) params.date = date;

    const sales = await Api.getSales(params);

    if (!sales.length) {
      body.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:30px;color:var(--slate);">No sales found for this filter.</td></tr>`;
      summary.textContent = '';
      return;
    }

    const totalAmount = sales.reduce((sum, s) => sum + Number(s.total_amount || 0), 0);
    summary.textContent = `${sales.length} transaction${sales.length !== 1 ? 's' : ''} · ${formatCurrency(totalAmount)}`;

    body.innerHTML = sales
      .map(
        (s) => `
      <tr>
        <td>${formatDateTime(s.created_at)}</td>
        <td><strong>${escapeHtml(s.product_name)}</strong></td>
        <td>${escapeHtml(s.model || '—')}</td>
        <td>${formatCurrency(s.selling_price)}</td>
        <td>${s.quantity}</td>
        <td><strong>${formatCurrency(s.total_amount)}</strong></td>
        <td>
          <button
            type="button"
            class="btn btn-danger btn-sm"
            onclick="deleteSale('${escapeJsString(s.id)}')"
            title="Delete this sale">
            Delete
          </button>
        </td>
      </tr>`
      )
      .join('');
  } catch (err) {
    if (err.status === 401) {
      Api.clearToken();
      toast('Session expired. Please log in again.', 'error');
      setTimeout(() => (window.location.href = 'login.html'), 800);
      return;
    }
    body.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:30px;color:var(--slate);">Failed to load sales history.</td></tr>`;
    toast('Failed to load sales history.', 'error');
  }
}

async function deleteSale(id) {
  if (!id) {
    toast('Invalid sale ID.', 'error');
    return;
  }

  const confirmed = window.confirm(
    'Are you sure you want to delete this sale?\n\nThe sale record will be permanently removed.'
  );

  if (!confirmed) return;

  try {
    await Api.deleteSale(id);
    toast('Sale deleted successfully.', 'success');
    await loadSales();
  } catch (err) {
    if (err.status === 401) {
      Api.clearToken();
      toast('Session expired. Please log in again.', 'error');
      setTimeout(() => (window.location.href = 'login.html'), 800);
      return;
    }

    console.error('Delete sale error:', err);
    toast(err.message || 'Failed to delete sale.', 'error');
  }
}

function escapeJsString(value) {
  return String(value ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/\r/g, '\\r')
    .replace(/\n/g, '\\n');
}
