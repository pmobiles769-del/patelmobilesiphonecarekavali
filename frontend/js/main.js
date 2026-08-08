// ==========================================================
// Shared UI behaviors used on every page
// ==========================================================

document.addEventListener('DOMContentLoaded', () => {
  hidePageLoader();
  initNavToggle();
  initThemeToggle();
  initGlobalSearch();
  markActiveNavLink();
});

// ---------------- Page loader ----------------
function hidePageLoader() {
  window.addEventListener('load', () => {
    const loader = document.getElementById('pageLoader');
    if (loader) {
      setTimeout(() => loader.classList.add('hidden'), 200);
    }
  });
  // Fallback in case 'load' already fired
  const loader = document.getElementById('pageLoader');
  if (loader && document.readyState === 'complete') {
    setTimeout(() => loader.classList.add('hidden'), 200);
  }
}

// ---------------- Mobile nav ----------------
function initNavToggle() {
  const toggle = document.getElementById('navToggle');
  const nav = document.getElementById('mainNav');
  if (!toggle || !nav) return;
  toggle.addEventListener('click', () => nav.classList.toggle('open'));
}

// ---------------- Dark mode ----------------
function initThemeToggle() {
  const btn = document.getElementById('themeToggle');
  const saved = localStorage.getItem('picg_theme');
  if (saved === 'dark') document.documentElement.setAttribute('data-theme', 'dark');

  if (!btn) return;
  btn.addEventListener('click', () => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    if (isDark) {
      document.documentElement.removeAttribute('data-theme');
      localStorage.setItem('picg_theme', 'light');
    } else {
      document.documentElement.setAttribute('data-theme', 'dark');
      localStorage.setItem('picg_theme', 'dark');
    }
  });
}

// ---------------- Active nav link ----------------
function markActiveNavLink() {
  const current = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.main-nav a').forEach((a) => {
    const href = a.getAttribute('href');
    if (href === current) a.classList.add('active');
  });
}

// ---------------- Toasts ----------------
function toast(message, type = 'info') {
  let stack = document.getElementById('toastStack');
  if (!stack) {
    stack = document.createElement('div');
    stack.id = 'toastStack';
    stack.className = 'toast-stack';
    document.body.appendChild(stack);
  }

  const icons = {
    success: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="m8 12 3 3 5-6"/></svg>',
    error: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="13"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="11" x2="12" y2="16"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>',
  };

  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = `${icons[type] || icons.info}<span>${message}</span>`;
  stack.appendChild(el);

  setTimeout(() => {
    el.style.transition = 'opacity .3s ease, transform .3s ease';
    el.style.opacity = '0';
    el.style.transform = 'translateX(30px)';
    setTimeout(() => el.remove(), 300);
  }, 3200);
}

// ---------------- Live global search ----------------
function initGlobalSearch() {
  const input = document.getElementById('globalSearchInput');
  const dropdown = document.getElementById('searchDropdown');
  if (!input || !dropdown) return;

  let debounceTimer;

  input.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    const q = input.value.trim();

    if (!q) {
      dropdown.classList.remove('open');
      dropdown.innerHTML = '';
      return;
    }

    debounceTimer = setTimeout(async () => {
      try {
        const results = await Api.getProducts({ search: q });
        renderSearchDropdown(results.slice(0, 8), dropdown);
      } catch (err) {
        dropdown.innerHTML = `<div class="search-empty">Search failed. Is the backend running?</div>`;
        dropdown.classList.add('open');
      }
    }, 250);
  });

  document.addEventListener('click', (e) => {
    if (!dropdown.contains(e.target) && e.target !== input) {
      dropdown.classList.remove('open');
    }
  });

  // Pressing Enter goes to a full search results page
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && input.value.trim()) {
      window.location.href = `products.html?search=${encodeURIComponent(input.value.trim())}`;
    }
  });
}

function renderSearchDropdown(results, dropdown) {
  if (!results.length) {
    dropdown.innerHTML = `<div class="search-empty">No products found.</div>`;
    dropdown.classList.add('open');
    return;
  }

  dropdown.innerHTML = results
    .map(
      (p) => `
      <a class="search-result-item" href="product-details.html?id=${p.id}">
        ${p.image_url ? `<img src="${p.image_url}" alt="${escapeHtml(p.name)}">` : `<img src="images/placeholder.svg" alt="">`}
        <div>
          <div class="sri-name">${escapeHtml(p.name)}${p.model ? ` — ${escapeHtml(p.model)}` : ''}</div>
          <div class="sri-meta">${escapeHtml(p.category)} · ₹${Number(p.price).toLocaleString('en-IN')}</div>
        </div>
      </a>`
    )
    .join('');
  dropdown.classList.add('open');
}

// ---------------- Helpers ----------------
function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatCurrency(n) {
  return `₹${Number(n || 0).toLocaleString('en-IN')}`;
}

function formatDateTime(iso) {
  const d = new Date(iso);
  return d.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
}

function stockBadge(stock) {
  if (stock <= 0) return { cls: 'out', label: 'Out of stock' };
  if (stock <= 3) return { cls: 'low', label: `Only ${stock} left` };
  return { cls: 'ok', label: 'In stock' };
}
