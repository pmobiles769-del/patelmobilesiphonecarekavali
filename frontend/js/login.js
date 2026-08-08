document.addEventListener('DOMContentLoaded', () => {
  if (Api.isLoggedIn()) {
    window.location.href = 'admin.html';
    return;
  }

  const form = document.getElementById('loginForm');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('loginBtn');
    const password = document.getElementById('passwordInput').value;

    btn.disabled = true;
    btn.textContent = 'Signing in...';

    try {
      const { token } = await Api.login(password);
      Api.setToken(token);
      toast('Welcome back!', 'success');
      setTimeout(() => (window.location.href = 'admin.html'), 500);
    } catch (err) {
      toast(err.message || 'Login failed.', 'error');
      btn.disabled = false;
      btn.textContent = 'Login';
    }
  });
});
