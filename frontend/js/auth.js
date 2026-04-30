/* ============================================================
   auth.js — Login / Register logic
   ============================================================ */

/* ---- Redirect if already logged in ---- */
(function () {
  if (getToken() && getUser()) {
    window.location.href = 'dashboard.html';
  }
})();

/* ---- Tab switching ---- */
function switchTab(tab) {
  const ink  = document.getElementById('tab-ink');
  const tLogin = document.getElementById('tab-login');
  const tReg   = document.getElementById('tab-reg');
  const pLogin = document.getElementById('panel-login');
  const pReg   = document.getElementById('panel-reg');

  tLogin.classList.toggle('active', tab === 'login');
  tReg.classList.toggle('active',   tab === 'register');
  pLogin.classList.toggle('active', tab === 'login');
  pReg.classList.toggle('active',   tab === 'register');
  ink.classList.toggle('right',     tab === 'register');

  document.getElementById('l-msg').textContent = '';
  document.getElementById('r-msg').textContent = '';
}

/* ---- Eye toggle ---- */
function toggleEye(id, btn) {
  const el = document.getElementById(id);
  if (el.type === 'password') { el.type = 'text';     btn.textContent = '🙈'; }
  else                         { el.type = 'password'; btn.textContent = '👁'; }
}

/* ---- LOGIN ---- */
async function handleLogin() {
  const email = document.getElementById('l-email').value.trim();
  const pass  = document.getElementById('l-pass').value;
  const msgEl = document.getElementById('l-msg');
  const btn   = document.getElementById('l-btn');

  msgEl.textContent = ''; msgEl.className = 'form-msg';

  if (!email || !pass) { showMsg(msgEl, 'All fields are required.', 'err'); return; }

  btn.disabled = true;
  btn.querySelector('span').textContent = 'Signing in…';

  try {
    const res = await AuthAPI.login({ email, password: pass });
    setToken(res.token);
    setUser({ id: res.userId, name: res.name, email: res.email, collegeName: res.collegeName });
    window.location.href = 'dashboard.html';
  } catch (err) {
    showMsg(msgEl, err.message || 'Invalid email or password.', 'err');
    shakeCard();
  } finally {
    btn.disabled = false;
    btn.querySelector('span').textContent = 'Sign In';
  }
}

/* ---- REGISTER ---- */
async function handleRegister() {
  const name    = document.getElementById('r-name').value.trim();
  const email   = document.getElementById('r-email').value.trim();
  const college = document.getElementById('r-college').value.trim();
  const pass    = document.getElementById('r-pass').value;
  const pass2   = document.getElementById('r-pass2').value;
  const msgEl   = document.getElementById('r-msg');
  const btn     = document.getElementById('r-btn');

  msgEl.textContent = ''; msgEl.className = 'form-msg';

  if (!name || !email || !pass || !pass2)    { showMsg(msgEl,'All required fields must be filled.','err'); return; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showMsg(msgEl,'Enter a valid email address.','err'); return; }
  if (pass.length < 6)                        { showMsg(msgEl,'Password must be at least 6 characters.','err'); return; }
  if (pass !== pass2)                         { showMsg(msgEl,'Passwords do not match.','err'); return; }

  btn.disabled = true;
  btn.querySelector('span').textContent = 'Creating account…';

  try {
    const res = await AuthAPI.register({ name, email, password: pass, collegeName: college || null });
    setToken(res.token);
    setUser({ id: res.userId, name: res.name, email: res.email, collegeName: res.collegeName });
    showMsg(msgEl, '✓ Account created! Redirecting…', 'ok');
    setTimeout(() => window.location.href = 'dashboard.html', 900);
  } catch (err) {
    showMsg(msgEl, err.message || 'Registration failed.', 'err');
  } finally {
    btn.disabled = false;
    btn.querySelector('span').textContent = 'Create Account';
  }
}

/* ---- Helpers ---- */
function showMsg(el, msg, type) {
  el.textContent = msg;
  el.className = 'form-msg ' + type;
}

function shakeCard() {
  const card = document.getElementById('auth-card');
  card.style.animation = 'none';
  card.offsetHeight;
  card.style.animation = 'shakeX .4s ease';
}

/* ---- Enter key ---- */
document.addEventListener('keydown', e => {
  if (e.key !== 'Enter') return;
  if (document.getElementById('panel-login').classList.contains('active')) handleLogin();
  else handleRegister();
});

/* ---- Inject shake animation ---- */
const sty = document.createElement('style');
sty.textContent = `@keyframes shakeX{0%,100%{transform:translateX(0);}15%{transform:translateX(-8px);}30%{transform:translateX(8px);}45%{transform:translateX(-6px);}60%{transform:translateX(6px);}75%{transform:translateX(-4px);}90%{transform:translateX(4px);}}`;
document.head.appendChild(sty);
