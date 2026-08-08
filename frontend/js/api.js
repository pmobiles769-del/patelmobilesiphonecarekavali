// ==========================================================
// Thin wrapper around fetch() for talking to the backend API
// ==========================================================

const Api = {
  token() {
    return localStorage.getItem('picg_admin_token');
  },

  setToken(token) {
    localStorage.setItem('picg_admin_token', token);
  },

  clearToken() {
    localStorage.removeItem('picg_admin_token');
  },

  isLoggedIn() {
    return !!this.token();
  },

  async request(path, { method = 'GET', body, isForm = false, auth = false } = {}) {
    const headers = {};
    if (!isForm) headers['Content-Type'] = 'application/json';
    if (auth) headers['Authorization'] = `Bearer ${this.token()}`;

    const res = await fetch(`${API_BASE_URL}/api${path}`, {
      method,
      headers,
      body: isForm ? body : body ? JSON.stringify(body) : undefined,
    });

    let data;
    try {
      data = await res.json();
    } catch (e) {
      data = null;
    }

    if (!res.ok) {
      const message = (data && data.error) || `Request failed (${res.status})`;
      const err = new Error(message);
      err.status = res.status;
      throw err;
    }

    return data;
  },

  // ---------------- Products ----------------
  getProducts(params = {}) {
    const qs = new URLSearchParams(params).toString();
    return this.request(`/products${qs ? `?${qs}` : ''}`);
  },
  getProduct(id) {
    return this.request(`/products/${id}`);
  },
  createProduct(formData) {
    return this.request('/products', { method: 'POST', body: formData, isForm: true, auth: true });
  },
  updateProduct(id, formData) {
    return this.request(`/products/${id}`, { method: 'PUT', body: formData, isForm: true, auth: true });
  },
  deleteProduct(id) {
    return this.request(`/products/${id}`, { method: 'DELETE', auth: true });
  },

  // ---------------- Sales ----------------
  createSale(payload) {
    return this.request('/sales', { method: 'POST', body: payload });
  },
  getSales(params = {}) {
    const qs = new URLSearchParams(params).toString();
    return this.request(`/sales${qs ? `?${qs}` : ''}`, { auth: true });
  },
  deleteSale(id) {
    return this.request(`/sales/${encodeURIComponent(id)}`, { method: 'DELETE', auth: true });
  },

  // ---------------- Admin ----------------
  login(password) {
    return this.request('/admin/login', { method: 'POST', body: { password } });
  },
  logout() {
    return this.request('/admin/logout', { method: 'POST', auth: true });
  },
  getDashboard() {
    return this.request('/admin/dashboard', { auth: true });
  },
};
