/**
 * PulseCRM Frontend HTML Templates
 * =================================
 * Human minimalist CRM UI (Dark & Light modes) transferred from the Figma
 * "PulseCRM — Human Minimalist UI Kit" design system:
 *   - /login : Split editorial Login + Agent Registration with Light/Dark toggle
 *   - /app   : Full Client CRM (Sidebar + Theme Switcher, KPIs, Search/Filter,
 *              Table / Kanban / SQLite Audit views, Create/Edit Modal,
 *              Right Slide-Over Client Detail + Media + Activity Notes Drawer)
 *   - ?ui_version=v2 : Simulates a realistic frontend refactor where
 *              data-testid and #id attributes are renamed, enabling live
 *              Self-Healing Locator Engine verification.
 */

const DESIGN_SYSTEM_TOKENS_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@500;600;700&display=swap');

  :root,
  [data-theme="dark"] {
    --bg-void: #111113;
    --bg-surface: #18181B;
    --bg-elevated: #222226;
    --bg-input: #141417;
    --border-subtle: #27272A;
    --border-strong: #3F3F46;
    --text-primary: #F4F4F5;
    --text-secondary: #A1A1AA;
    --text-muted: #71717A;
    --cta-bg: #F4F4F5;
    --cta-bg-hover: #FFFFFF;
    --cta-text: #111113;
    --accent: #818CF8;
    --accent-dim: #1E1F38;
    --status-active: #34D399;
    --status-active-dim: #132920;
    --status-lead: #60A5FA;
    --status-lead-dim: #162235;
    --status-vip: #F59E0B;
    --status-vip-dim: #2B2112;
    --status-inactive: #9CA3AF;
    --status-inactive-dim: #222429;
    --status-danger: #F87171;
    --status-danger-dim: rgba(248, 113, 113, 0.12);
    --scrim: rgba(9, 9, 11, 0.72);
    --shadow-card: 0 1px 2px rgba(0, 0, 0, 0.25);
    --shadow-float: 0 20px 50px rgba(0, 0, 0, 0.45);
    --font-display: 'Plus Jakarta Sans', 'Inter', system-ui, -apple-system, sans-serif;
    --font-ui: 'Inter', system-ui, -apple-system, sans-serif;
    --font-mono: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace;
  }

  [data-theme="light"] {
    --bg-void: #F8F8F7;
    --bg-surface: #FFFFFF;
    --bg-elevated: #F3F3F1;
    --bg-input: #FFFFFF;
    --border-subtle: #E6E6E3;
    --border-strong: #D4D4CE;
    --text-primary: #18181B;
    --text-secondary: #52525B;
    --text-muted: #71717A;
    --cta-bg: #18181B;
    --cta-bg-hover: #27272A;
    --cta-text: #FFFFFF;
    --accent: #4F46E5;
    --accent-dim: #EEF2FF;
    --status-active: #059669;
    --status-active-dim: #ECFDF5;
    --status-lead: #2563EB;
    --status-lead-dim: #EFF6FF;
    --status-vip: #B45309;
    --status-vip-dim: #FEF3C7;
    --status-inactive: #6B7280;
    --status-inactive-dim: #F3F4F6;
    --status-danger: #DC2626;
    --status-danger-dim: #FEF2F2;
    --scrim: rgba(24, 24, 27, 0.28);
    --shadow-card: 0 1px 2px rgba(24, 24, 27, 0.04);
    --shadow-float: 0 16px 40px rgba(24, 24, 27, 0.10);
  }

  * { box-sizing: border-box; }
  html, body {
    margin: 0;
    padding: 0;
    background: var(--bg-void);
    color: var(--text-primary);
    font-family: var(--font-ui);
    -webkit-font-smoothing: antialiased;
    transition: background-color 0.2s ease, color 0.2s ease;
  }

  .brand-lockup {
    display: inline-flex;
    align-items: center;
    gap: 11px;
    text-decoration: none;
  }
  .brand-mark {
    width: 34px;
    height: 34px;
    border-radius: 10px;
    background: var(--accent-dim);
    border: 1px solid var(--accent);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: var(--accent);
    flex-shrink: 0;
  }
  .brand-wordmark {
    display: inline-flex;
    align-items: baseline;
    gap: 6px;
  }
  .brand-wordmark strong {
    font-family: var(--font-display);
    font-size: 18px;
    font-weight: 700;
    letter-spacing: -0.02em;
    color: var(--text-primary);
  }
  .brand-wordmark span {
    font-size: 12px;
    font-weight: 500;
    color: var(--text-muted);
  }

  .theme-switcher {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 4px;
    padding: 4px;
    border-radius: 10px;
    background: var(--bg-elevated);
    border: 1px solid var(--border-subtle);
  }
  .theme-opt {
    border: 1px solid transparent;
    background: transparent;
    color: var(--text-muted);
    font-family: var(--font-ui);
    font-size: 12px;
    font-weight: 500;
    padding: 6px 10px;
    border-radius: 7px;
    cursor: pointer;
    transition: all 0.15s ease;
  }
  .theme-opt.active {
    background: var(--bg-surface);
    color: var(--text-primary);
    border-color: var(--border-strong);
    box-shadow: var(--shadow-card);
  }

  /* === SUBTLE GPU-ACCELERATED MOTION SYSTEM === */
  @keyframes pulseFadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }
  @keyframes pulseFadeUp {
    from { opacity: 0; transform: translateY(8px); }
    to { opacity: 1; transform: translateY(0); }
  }
  @keyframes pulseModalPop {
    from { opacity: 0; transform: translateY(8px) scale(0.985); }
    to { opacity: 1; transform: translateY(0) scale(1); }
  }
  @keyframes pulseDrawerIn {
    from { opacity: 0; transform: translateX(28px); }
    to { opacity: 1; transform: translateX(0); }
  }
  @keyframes pulseToastIn {
    from { opacity: 0; transform: translateY(10px) scale(0.97); }
    to { opacity: 1; transform: translateY(0) scale(1); }
  }
  @keyframes pulseBarGrow {
    from { transform: scaleX(0); }
    to { transform: scaleX(1); }
  }

  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
    }
  }
`;

const THEME_INIT_SCRIPT = `
  (function initTheme() {
    const saved = localStorage.getItem('crm_theme') || 'dark';
    document.documentElement.setAttribute('data-theme', saved);
  })();
  function setTheme(mode) {
    document.documentElement.setAttribute('data-theme', mode);
    localStorage.setItem('crm_theme', mode);
    document.querySelectorAll('[data-theme-btn]').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-theme-btn') === mode);
    });
  }
  window.addEventListener('DOMContentLoaded', () => {
    const current = document.documentElement.getAttribute('data-theme') || 'dark';
    document.querySelectorAll('[data-theme-btn]').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-theme-btn') === current);
    });
  });
`;

const PULSE_SVG = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M2 12H6L9 4L14 20L17 12H22" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

export function renderLoginPage(uiVersion: 'v1' | 'v2' = 'v1'): string {
  const isV2 = uiVersion === 'v2';
  const emailId = isV2 ? 'auth-user-email-v2' : 'login-email';
  const emailTestId = isV2 ? 'input-user-email-v2' : 'login-email-input';
  const passId = isV2 ? 'auth-user-secret-v2' : 'login-password';
  const passTestId = isV2 ? 'input-user-secret-v2' : 'login-password-input';
  const btnId = isV2 ? 'auth-submit-cta-v2' : 'btn-login';
  const btnTestId = isV2 ? 'cta-signin-v2' : 'login-submit-btn';

  return `<!DOCTYPE html>
<html lang="es" data-theme="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>PulseCRM — Acceso</title>
  <script>${THEME_INIT_SCRIPT}</script>
  <style>
    ${DESIGN_SYSTEM_TOKENS_CSS}

    .login-shell {
      min-height: 100vh;
      display: grid;
      grid-template-columns: 1.1fr 460px;
      align-items: center;
      gap: 72px;
      max-width: 1240px;
      margin: 0 auto;
      padding: 48px 64px;
      position: relative;
    }
    .top-corner-theme {
      position: fixed;
      top: 24px;
      right: 28px;
      width: 144px;
      z-index: 20;
    }
    .hero-col {
      display: flex;
      flex-direction: column;
      gap: 28px;
      max-width: 520px;
      animation: pulseFadeUp 0.28s cubic-bezier(0.22, 1, 0.36, 1) both;
    }
    .eyebrow-row {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }
    .eyebrow {
      display: inline-flex;
      align-items: center;
      padding: 5px 12px;
      border-radius: 999px;
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      color: var(--accent);
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.05em;
      text-transform: uppercase;
    }
    .ver-pill {
      font-family: var(--font-mono);
      font-size: 11px;
      padding: 4px 10px;
      border-radius: 999px;
      background: var(--bg-elevated);
      border: 1px solid var(--border-subtle);
      color: var(--text-muted);
    }
    .hero-title {
      font-family: var(--font-display);
      font-size: 44px;
      line-height: 1.14;
      letter-spacing: -0.03em;
      margin: 0;
      color: var(--text-primary);
    }
    .hero-sub {
      font-size: 15px;
      line-height: 1.6;
      color: var(--text-secondary);
      margin: 0;
    }
    .highlights {
      display: flex;
      flex-direction: column;
      gap: 16px;
      margin-top: 4px;
    }
    .highlight-item {
      display: flex;
      gap: 14px;
      align-items: flex-start;
    }
    .highlight-dot {
      width: 6px;
      height: 6px;
      border-radius: 999px;
      background: var(--accent);
      margin-top: 8px;
      flex-shrink: 0;
    }
    .highlight-item strong {
      display: block;
      font-size: 14px;
      font-weight: 600;
      color: var(--text-primary);
      margin-bottom: 2px;
    }
    .highlight-item span {
      font-size: 13px;
      color: var(--text-muted);
    }

    .auth-card {
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: 20px;
      padding: 36px;
      box-shadow: var(--shadow-float);
      width: 100%;
      animation: pulseModalPop 0.28s cubic-bezier(0.22, 1, 0.36, 1) 0.05s both;
    }
    .tabs {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 4px;
      background: var(--bg-elevated);
      border: 1px solid var(--border-subtle);
      padding: 4px;
      border-radius: 12px;
      margin-bottom: 24px;
    }
    .tab {
      padding: 9px 12px;
      border: 1px solid transparent;
      border-radius: 8px;
      background: transparent;
      color: var(--text-muted);
      font-family: var(--font-ui);
      font-weight: 500;
      font-size: 13px;
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .tab.active {
      background: var(--bg-surface);
      color: var(--text-primary);
      border-color: var(--border-strong);
      box-shadow: var(--shadow-card);
    }
    .card-head {
      margin-bottom: 22px;
    }
    .card-head h1 {
      font-family: var(--font-display);
      font-size: 24px;
      letter-spacing: -0.02em;
      margin: 0 0 6px;
      color: var(--text-primary);
    }
    .card-head p {
      margin: 0;
      font-size: 13px;
      color: var(--text-secondary);
    }
    label {
      display: block;
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--text-secondary);
      margin-bottom: 7px;
      font-weight: 600;
    }
    input {
      width: 100%;
      padding: 11px 14px;
      border-radius: 10px;
      border: 1px solid var(--border-strong);
      background: var(--bg-input);
      color: var(--text-primary);
      font-family: var(--font-ui);
      font-size: 14px;
      margin-bottom: 16px;
      transition: border-color 0.15s ease, box-shadow 0.15s ease;
    }
    input::placeholder { color: var(--text-muted); }
    input:focus {
      outline: none;
      border-color: var(--accent);
      box-shadow: 0 0 0 3px var(--accent-dim);
    }
    .btn-primary {
      width: 100%;
      padding: 12px 16px;
      border: none;
      border-radius: 10px;
      background: var(--cta-bg);
      color: var(--cta-text);
      font-family: var(--font-ui);
      font-weight: 600;
      font-size: 14px;
      cursor: pointer;
      transition: background-color 0.15s ease, transform 0.1s ease;
    }
    .btn-primary:hover { background: var(--cta-bg-hover); transform: translateY(-1px); }
    .btn:active { transform: scale(0.985); }
    .btn-primary:active { transform: translateY(1px); }

    .alert {
      display: none;
      margin-top: 14px;
      padding: 11px 14px;
      border-radius: 10px;
      font-size: 13px;
    }
    .alert-err {
      background: var(--status-danger-dim);
      border: 1px solid var(--status-danger);
      color: var(--status-danger);
    }
    .alert-ok {
      background: var(--status-active-dim);
      border: 1px solid var(--status-active);
      color: var(--status-active);
    }
    .divider {
      height: 1px;
      background: var(--border-subtle);
      margin: 22px 0 18px;
    }
    .hint {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 11px 14px;
      border-radius: 10px;
      background: var(--bg-elevated);
      border: 1px solid var(--border-subtle);
      font-size: 12px;
      color: var(--text-muted);
    }
    .hint code {
      font-family: var(--font-mono);
      font-size: 11.5px;
      color: var(--text-secondary);
    }
    .hidden { display: none; }

    @media (max-width: 960px) {
      .login-shell {
        grid-template-columns: 1fr;
        padding: 72px 24px 40px;
        gap: 36px;
        max-width: 500px;
      }
      .hero-title { font-size: 32px; }
      .highlights { display: none; }
    }
  </style>
</head>
<body>
  <div class="top-corner-theme">
    <div class="theme-switcher" role="group" aria-label="Tema visual">
      <button type="button" class="theme-opt" data-theme-btn="light" data-testid="theme-toggle-light" onclick="setTheme('light')">Claro</button>
      <button type="button" class="theme-opt" data-theme-btn="dark" data-testid="theme-toggle-dark" onclick="setTheme('dark')">Oscuro</button>
    </div>
  </div>

  <div class="login-shell">
    <section class="hero-col">
      <div class="brand-lockup">
        <span class="brand-mark">${PULSE_SVG}</span>
        <span class="brand-wordmark">
          <strong>Pulse</strong>
          <span>CRM</span>
        </span>
      </div>

      <div class="eyebrow-row">
        <span class="eyebrow">Client Workspace</span>
        <span class="ver-pill">UI ${uiVersion.toUpperCase()}</span>
      </div>

      <h2 class="hero-title">Mantén cada relación<br/>con tus clientes en foco.</h2>
      <p class="hero-sub">Un espacio limpio y sereno para gestionar cuentas, notas y seguimiento comercial — diseñado para equipos reales, sin distracciones.</p>

      <div class="highlights">
        <div class="highlight-item">
          <span class="highlight-dot"></span>
          <div>
            <strong>Panorama claro de tus cuentas</strong>
            <span>Visualiza clientes activos, oportunidades y cuentas VIP en segundos.</span>
          </div>
        </div>
        <div class="highlight-item">
          <span class="highlight-dot"></span>
          <div>
            <strong>Búsqueda y filtros al instante</strong>
            <span>Encuentra cualquier contacto, empresa o etapa sin perder tiempo.</span>
          </div>
        </div>
        <div class="highlight-item">
          <span class="highlight-dot"></span>
          <div>
            <strong>Historial y notas compartidas</strong>
            <span>Cada llamada, reunión y archivo adjunto queda ligado a su cliente.</span>
          </div>
        </div>
      </div>
    </section>

    <div class="auth-card">
      <div class="tabs">
        <button type="button" id="tab-login" class="tab active" onclick="switchAuthTab('login')">Iniciar Sesión</button>
        <button type="button" id="tab-register" class="tab" onclick="switchAuthTab('register')">Crear Cuenta</button>
      </div>

      <div class="card-head">
        <h1 id="auth-heading">Bienvenido de nuevo</h1>
        <p id="auth-sub">Ingresa con tus credenciales de PulseCRM.</p>
      </div>

      <!-- LOGIN FORM -->
      <form id="login-form" novalidate>
        <label for="${emailId}">Correo Electrónico</label>
        <input id="${emailId}" name="email" data-testid="${emailTestId}" type="email" placeholder="admin@pulsecrm.io" aria-label="Correo Electrónico" autocomplete="username" />

        <label for="${passId}">Contraseña</label>
        <input id="${passId}" name="password" data-testid="${passTestId}" type="password" placeholder="Ingresa tu contraseña" aria-label="Contraseña" autocomplete="current-password" />

        <button id="${btnId}" data-testid="${btnTestId}" type="submit" class="btn-primary" aria-label="Iniciar Sesión">Iniciar Sesión</button>
      </form>

      <!-- REGISTER FORM -->
      <form id="register-form" class="hidden" novalidate>
        <label for="reg-name">Nombre Completo</label>
        <input id="reg-name" name="name" data-testid="register-name-input" type="text" placeholder="Ej: Ana Torres" />

        <label for="reg-email">Correo Electrónico</label>
        <input id="reg-email" name="email" data-testid="register-email-input" type="email" placeholder="ana@empresa.com" />

        <label for="reg-password">Contraseña (mín. 6 caracteres)</label>
        <input id="reg-password" name="password" data-testid="register-password-input" type="password" placeholder="Mínimo 6 caracteres" />

        <button id="btn-register" data-testid="register-submit-btn" type="submit" class="btn-primary">Registrar Cuenta</button>
      </form>

      <div id="auth-alert" class="alert alert-err" role="alert"></div>

      <div class="divider"></div>

      <div class="hint">
        <span>Cuenta demo</span>
        <code>admin@pulsecrm.io / Admin123!</code>
      </div>
    </div>
  </div>

  <script>
    const uiVersion = '${uiVersion}';
    function showAlert(msg, isOk = false) {
      const box = document.getElementById('auth-alert');
      box.textContent = msg;
      box.className = isOk ? 'alert alert-ok' : 'alert alert-err';
      box.style.display = 'block';
    }
    function switchAuthTab(mode) {
      document.getElementById('auth-alert').style.display = 'none';
      document.getElementById('login-form').classList.toggle('hidden', mode !== 'login');
      document.getElementById('register-form').classList.toggle('hidden', mode !== 'register');
      document.getElementById('tab-login').classList.toggle('active', mode === 'login');
      document.getElementById('tab-register').classList.toggle('active', mode === 'register');
      document.getElementById('auth-heading').textContent = mode === 'login' ? 'Bienvenido de nuevo' : 'Crear tu cuenta';
      document.getElementById('auth-sub').textContent = mode === 'login'
        ? 'Ingresa con tus credenciales de PulseCRM.'
        : 'Regístrate para empezar a gestionar tus clientes.';
    }

    document.getElementById('login-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('${emailId}').value.trim();
      const password = document.getElementById('${passId}').value;
      if (!email || !password) return showAlert('Debes ingresar correo y contraseña.');
      const resp = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await resp.json();
      if (!resp.ok) return showAlert(data.error || 'Credenciales inválidas.');
      localStorage.setItem('crm_token', data.token);
      localStorage.setItem('crm_user', JSON.stringify(data.user));
      window.location.href = '/app' + (uiVersion === 'v2' ? '?ui_version=v2' : '');
    });

    document.getElementById('register-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('reg-name').value.trim();
      const email = document.getElementById('reg-email').value.trim();
      const password = document.getElementById('reg-password').value;
      if (!name || !email || password.length < 6) return showAlert('Completa todos los campos (contraseña mín. 6 caracteres).');
      const resp = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
      });
      const data = await resp.json();
      if (!resp.ok) return showAlert(data.error || 'Error al registrar.');
      localStorage.setItem('crm_token', data.token);
      localStorage.setItem('crm_user', JSON.stringify(data.user));
      window.location.href = '/app' + (uiVersion === 'v2' ? '?ui_version=v2' : '');
    });
  </script>
</body>
</html>`;
}

export function renderAppPage(uiVersion: 'v1' | 'v2' = 'v1'): string {
  const isV2 = uiVersion === 'v2';
  const searchId = isV2 ? 'customer-query-field-v2' : 'search-clients';
  const searchTestId = isV2 ? 'crm-search-box-v2' : 'search-clients-input';
  const statusFilterId = isV2 ? 'customer-stage-filter-v2' : 'filter-status';
  const statusFilterTestId = isV2 ? 'crm-status-select-v2' : 'filter-status-select';
  const newBtnId = isV2 ? 'cta-add-customer-v2' : 'btn-new-client';
  const newBtnTestId = isV2 ? 'create-customer-cta-v2' : 'btn-new-client';

  const nameId = isV2 ? 'cust-fullname-v2' : 'client-name';
  const emailId = isV2 ? 'cust-email-addr-v2' : 'client-email';
  const phoneId = isV2 ? 'cust-phone-num-v2' : 'client-phone';
  const companyId = isV2 ? 'cust-org-name-v2' : 'client-company';
  const industryId = isV2 ? 'cust-sector-v2' : 'client-industry';
  const statusId = isV2 ? 'cust-stage-v2' : 'client-status';
  const dealId = isV2 ? 'cust-deal-usd-v2' : 'client-deal';
  const saveBtnId = isV2 ? 'submit-customer-btn-v2' : 'btn-save-client';
  const saveBtnTestId = isV2 ? 'submit-customer-cta-v2' : 'btn-save-client';
  const logoutBtnId = isV2 ? 'signout-action-v2' : 'btn-logout';
  const logoutTestId = isV2 ? 'signout-btn-v2' : 'btn-logout';

  return `<!DOCTYPE html>
<html lang="es" data-theme="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>PulseCRM — Gestión de Clientes</title>
  <script>${THEME_INIT_SCRIPT}</script>
  <style>
    ${DESIGN_SYSTEM_TOKENS_CSS}

    .app-shell {
      display: grid;
      grid-template-columns: 248px 1fr;
      min-height: 100vh;
    }

    /* === SIDEBAR === */
    .sidebar {
      background: var(--bg-surface);
      border-right: 1px solid var(--border-subtle);
      padding: 24px 16px 20px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      position: sticky;
      top: 0;
      height: 100vh;
    }
    .side-top {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }
    .side-brand-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 6px;
    }
    .ver-badge {
      font-family: var(--font-mono);
      font-size: 10px;
      padding: 3px 7px;
      border-radius: 999px;
      background: var(--bg-elevated);
      border: 1px solid var(--border-subtle);
      color: var(--text-muted);
    }
    .nav-group {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .nav-item {
      display: flex;
      align-items: center;
      gap: 10px;
      width: 100%;
      padding: 9px 12px;
      border-radius: 10px;
      border: 1px solid transparent;
      background: transparent;
      color: var(--text-secondary);
      font-family: var(--font-ui);
      font-size: 13.5px;
      font-weight: 500;
      text-decoration: none;
      cursor: pointer;
      text-align: left;
      transition: all 0.15s ease;
    }
    .nav-item:hover {
      background: var(--bg-elevated);
      color: var(--text-primary);
    }
    .nav-item .nav-bar {
      width: 3px;
      height: 16px;
      border-radius: 2px;
      background: transparent;
      flex-shrink: 0;
    }
    .nav-item.active {
      background: var(--bg-elevated);
      border-color: var(--border-subtle);
      color: var(--text-primary);
      font-weight: 600;
    }
    .nav-item.active .nav-bar {
      background: var(--accent);
    }
    .side-footer {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .user-card {
      background: var(--bg-elevated);
      border: 1px solid var(--border-subtle);
      border-radius: 12px;
      padding: 10px 12px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .user-meta-row {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .user-avatar {
      width: 32px;
      height: 32px;
      border-radius: 999px;
      background: var(--accent-dim);
      border: 1px solid var(--accent);
      color: var(--accent);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-family: var(--font-mono);
      font-size: 11px;
      font-weight: 600;
      flex-shrink: 0;
    }
    .user-name {
      font-size: 12.5px;
      font-weight: 600;
      color: var(--text-primary);
      line-height: 1.3;
      word-break: break-word;
    }
    .user-role {
      font-size: 11px;
      color: var(--text-muted);
    }

    /* === MAIN CONTENT === */
    .main-area {
      min-width: 0;
      padding: 28px 36px 40px;
      max-width: 1280px;
      width: 100%;
      margin: 0 auto;
    }
    .top-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 16px;
      flex-wrap: wrap;
      margin-bottom: 24px;
    }
    .page-title h1 {
      font-family: var(--font-display);
      font-size: 24px;
      font-weight: 600;
      letter-spacing: -0.02em;
      margin: 0 0 4px;
      color: var(--text-primary);
    }
    .page-title p {
      margin: 0;
      font-size: 13px;
      color: var(--text-secondary);
    }
    .top-actions {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }

    /* === KPI STRIP === */
    .kpis {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 16px;
      margin-bottom: 24px;
    }
    .kpi {
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: 16px;
      padding: 20px 22px;
      box-shadow: var(--shadow-card);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 10px;
      transition: transform 0.18s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.18s ease, box-shadow 0.18s ease;
      animation: pulseFadeUp 0.24s cubic-bezier(0.22, 1, 0.36, 1) both;
    }
    .kpi:nth-child(2) { animation-delay: 0.04s; }
    .kpi:nth-child(3) { animation-delay: 0.08s; }
    .kpi:nth-child(4) { animation-delay: 0.12s; }
    .kpi:hover {
      transform: translateY(-2px);
      border-color: var(--border-strong);
      box-shadow: var(--shadow-float);
    }
    .kpi-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .kpi small {
      color: var(--text-muted);
      font-size: 12px;
      font-weight: 500;
    }
    .kpi-pill {
      font-family: var(--font-mono);
      font-size: 11px;
      font-weight: 500;
      padding: 2px 8px;
      border-radius: 999px;
      background: var(--status-active-dim);
      color: var(--status-active);
    }
    .kpi strong {
      font-family: var(--font-display);
      font-size: 28px;
      font-weight: 700;
      letter-spacing: -0.025em;
      color: var(--text-primary);
      line-height: 1.1;
    }
    .kpi-sub {
      font-size: 12px;
      color: var(--text-muted);
    }

    /* === SURFACE PANEL & TOOLBAR === */
    .surface-card {
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: 16px;
      padding: 20px 22px;
      box-shadow: var(--shadow-card);
    }
    .toolbar {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 18px;
    }
    .filters {
      display: flex;
      gap: 10px;
      flex: 1;
      min-width: 280px;
      flex-wrap: wrap;
    }
    input, select, textarea {
      background: var(--bg-input);
      border: 1px solid var(--border-strong);
      color: var(--text-primary);
      border-radius: 10px;
      padding: 9px 12px;
      font-family: var(--font-ui);
      font-size: 13px;
      transition: border-color 0.15s ease, box-shadow 0.15s ease;
    }
    input::placeholder, textarea::placeholder { color: var(--text-muted); }
    input:focus, select:focus, textarea:focus {
      outline: none;
      border-color: var(--accent);
      box-shadow: 0 0 0 3px var(--accent-dim);
    }

    /* === BUTTONS === */
    .btn {
      padding: 9px 16px;
      border-radius: 10px;
      border: 1px solid transparent;
      font-family: var(--font-ui);
      font-weight: 500;
      font-size: 13px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      transition: all 0.15s ease;
      text-decoration: none;
    }
    .btn-primary {
      background: var(--cta-bg);
      color: var(--cta-text);
      font-weight: 600;
    }
    .btn-primary:hover { background: var(--cta-bg-hover); transform: translateY(-1px); }
    .btn:active { transform: scale(0.985); }
    .btn-ghost {
      background: var(--bg-elevated);
      color: var(--text-primary);
      border-color: var(--border-subtle);
    }
    .btn-ghost:hover { border-color: var(--border-strong); }
    .btn-danger {
      background: var(--status-danger-dim);
      color: var(--status-danger);
      border-color: var(--status-danger);
      padding: 6px 10px;
      font-size: 12px;
    }
    .btn-sm { padding: 6px 11px; font-size: 12px; border-radius: 8px; }

    /* === TABLE === */
    .table-wrap { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; font-size: 13.5px; }
    th, td {
      padding: 13px 14px;
      border-bottom: 1px solid var(--border-subtle);
      text-align: left;
    }
    th {
      color: var(--text-muted);
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    tbody tr { transition: background-color 0.12s ease; }
    tbody tr:hover { background: var(--bg-elevated); }
    tbody tr:last-child td { border-bottom: none; }

    .badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 10px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.03em;
      border: 1px solid transparent;
    }
    .badge::before {
      content: '';
      width: 6px;
      height: 6px;
      border-radius: 999px;
      background: currentColor;
    }
    .st-vip { background: var(--status-vip-dim); color: var(--status-vip); border-color: color-mix(in srgb, var(--status-vip) 35%, transparent); }
    .st-active { background: var(--status-active-dim); color: var(--status-active); border-color: color-mix(in srgb, var(--status-active) 35%, transparent); }
    .st-lead { background: var(--status-lead-dim); color: var(--status-lead); border-color: color-mix(in srgb, var(--status-lead) 35%, transparent); }
    .st-inactive { background: var(--status-inactive-dim); color: var(--status-inactive); border-color: color-mix(in srgb, var(--status-inactive) 35%, transparent); }

    .avatar {
      width: 34px;
      height: 34px;
      border-radius: 999px;
      object-fit: cover;
      border: 1px solid var(--border-strong);
      background: var(--bg-elevated);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-family: var(--font-mono);
      font-weight: 600;
      font-size: 11.5px;
      color: var(--text-secondary);
      flex-shrink: 0;
    }
    .client-cell { display: flex; align-items: center; gap: 11px; }
    .cell-muted { color: var(--text-muted); font-size: 12px; }
    .deal-val { font-family: var(--font-mono); font-weight: 600; font-size: 13px; color: var(--text-primary); }

    /* === KANBAN === */
    .kanban-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(220px, 1fr));
      gap: 14px;
    }
    .kanban-col {
      background: var(--bg-elevated);
      border: 1px solid var(--border-subtle);
      border-radius: 14px;
      padding: 14px;
      min-height: 280px;
      transition: border-color 0.15s ease, background-color 0.15s ease;
    }
    .kanban-col.drag-over {
      border-color: var(--accent);
      background: var(--accent-dim);
    }
    .kanban-col h3 {
      margin: 0 0 12px;
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      display: flex;
      justify-content: space-between;
      color: var(--text-secondary);
    }
    .kanban-card {
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      border-radius: 12px;
      padding: 12px;
      margin-bottom: 10px;
      box-shadow: var(--shadow-card);
      cursor: grab;
      transition: transform 0.12s ease, opacity 0.12s ease, border-color 0.12s ease;
    }
    .kanban-card:hover { border-color: var(--border-strong); transform: translateY(-2px); }
    .kanban-card.dragging { opacity: 0.45; cursor: grabbing; transform: scale(0.98); }

    /* === ANALYTICS === */
    .analytics-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 16px;
    }
    .chart-card {
      background: var(--bg-elevated);
      border: 1px solid var(--border-subtle);
      border-radius: 14px;
      padding: 18px 20px;
    }
    .chart-card h3 {
      margin: 0 0 4px;
      font-family: var(--font-display);
      font-size: 15px;
      font-weight: 600;
      color: var(--text-primary);
    }
    .chart-sub {
      font-size: 12px;
      color: var(--text-muted);
      margin: 0 0 16px;
    }
    .bar-row { margin-bottom: 12px; }
    .bar-row:last-child { margin-bottom: 0; }
    .bar-meta {
      display: flex;
      justify-content: space-between;
      font-size: 12.5px;
      margin-bottom: 5px;
      color: var(--text-secondary);
    }
    .bar-meta strong { color: var(--text-primary); font-family: var(--font-mono); font-size: 12px; }
    .bar-track {
      height: 8px;
      border-radius: 999px;
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      overflow: hidden;
    }
    .bar-fill {
      height: 100%;
      border-radius: 999px;
      transform-origin: left center;
      animation: pulseBarGrow 0.36s cubic-bezier(0.22, 1, 0.36, 1) both;
      transition: width 0.3s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .donut-wrap {
      display: flex;
      align-items: center;
      gap: 24px;
      flex-wrap: wrap;
    }
    .donut-legend {
      display: flex;
      flex-direction: column;
      gap: 9px;
      flex: 1;
      min-width: 150px;
    }
    .legend-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 12.5px;
      color: var(--text-secondary);
    }
    .legend-left { display: flex; align-items: center; gap: 8px; }
    .legend-dot { width: 8px; height: 8px; border-radius: 999px; flex-shrink: 0; }
    .rank-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 9px 10px;
      border-radius: 10px;
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      margin-bottom: 8px;
      cursor: pointer;
      transition: border-color 0.12s ease;
    }
    .rank-row:last-child { margin-bottom: 0; }
    .rank-row:hover { border-color: var(--border-strong); }

    /* === COMMAND PALETTE (CTRL+K) === */
    .kbd-chip {
      font-family: var(--font-mono);
      font-size: 11px;
      padding: 2px 6px;
      border-radius: 5px;
      background: var(--bg-surface);
      border: 1px solid var(--border-strong);
      color: var(--text-muted);
    }
    .cmd-modal {
      background: var(--bg-surface);
      border: 1px solid var(--border-strong);
      border-radius: 16px;
      width: 100%;
      max-width: 540px;
      overflow: hidden;
      box-shadow: var(--shadow-float);
      align-self: flex-start;
      margin-top: 10vh;
    }
    .cmd-input-wrap {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 14px 16px;
      border-bottom: 1px solid var(--border-subtle);
    }
    .cmd-input {
      border: none !important;
      background: transparent !important;
      box-shadow: none !important;
      padding: 2px 0 !important;
      font-size: 14.5px !important;
      flex: 1;
      color: var(--text-primary);
    }
    .cmd-list {
      max-height: 340px;
      overflow-y: auto;
      padding: 8px;
    }
    .cmd-group-label {
      font-size: 10.5px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--text-muted);
      padding: 6px 10px 4px;
    }
    .cmd-item {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 9px 12px;
      border: none;
      border-radius: 10px;
      background: transparent;
      color: var(--text-primary);
      font-family: var(--font-ui);
      font-size: 13px;
      text-align: left;
      cursor: pointer;
    }
    .cmd-item:hover, .cmd-item.selected {
      background: var(--bg-elevated);
    }
    .cmd-item-sub {
      font-size: 11.5px;
      color: var(--text-muted);
    }

    /* === AUTOMATIONS STUDIO === */
    .auto-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 12px;
      margin-bottom: 18px;
    }
    .rules-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
      gap: 14px;
      margin-bottom: 24px;
    }
    .rule-card {
      background: var(--bg-elevated);
      border: 1px solid var(--border-subtle);
      border-radius: 14px;
      padding: 16px 18px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      transition: opacity 0.15s ease, border-color 0.15s ease, transform 0.16s cubic-bezier(0.22, 1, 0.36, 1);
      animation: pulseFadeUp 0.22s cubic-bezier(0.22, 1, 0.36, 1) both;
    }
    .rule-card:hover { border-color: var(--border-strong); transform: translateY(-1.5px); }
    .rule-card.paused { opacity: 0.62; }
    .rule-card-top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 10px;
    }
    .rule-title {
      font-family: var(--font-display);
      font-size: 14.5px;
      font-weight: 600;
      color: var(--text-primary);
      margin: 0 0 3px;
    }
    .rule-flow {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px;
      font-size: 12px;
    }
    .flow-chip {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 4px 9px;
      border-radius: 8px;
      background: var(--bg-surface);
      border: 1px solid var(--border-subtle);
      color: var(--text-primary);
    }
    .flow-chip small {
      font-family: var(--font-mono);
      font-size: 10px;
      color: var(--accent);
      font-weight: 600;
    }
    .flow-arrow { color: var(--text-muted); font-size: 12px; }
    .rule-controls {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
    }
    .switch-btn {
      position: relative;
      width: 38px;
      height: 22px;
      border-radius: 999px;
      border: 1px solid var(--border-strong);
      background: var(--bg-surface);
      cursor: pointer;
      transition: background-color 0.15s ease, border-color 0.15s ease;
      padding: 0;
    }
    .switch-btn::after {
      content: '';
      position: absolute;
      top: 2px;
      left: 2px;
      width: 16px;
      height: 16px;
      border-radius: 999px;
      background: var(--text-muted);
      transition: transform 0.15s ease, background-color 0.15s ease;
    }
    .switch-btn.on {
      background: var(--accent);
      border-color: var(--accent);
    }
    .switch-btn.on::after {
      transform: translateX(16px);
      background: #FFFFFF;
    }
    .rule-preview-box {
      background: var(--bg-elevated);
      border: 1px solid var(--border-subtle);
      border-radius: 10px;
      padding: 12px 14px;
      font-size: 12.5px;
      color: var(--text-secondary);
      line-height: 1.5;
      margin-top: 4px;
    }
    .rule-preview-box strong { color: var(--text-primary); }

    /* === INTEGRATED QA STUDIO === */
    .qa-kpis {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 12px;
      margin-bottom: 20px;
    }
    .qa-kpi {
      background: var(--bg-elevated);
      border: 1px solid var(--border-subtle);
      border-radius: 12px;
      padding: 14px 16px;
    }
    .qa-kpi small {
      display: block;
      font-size: 11px;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.04em;
      font-weight: 600;
    }
    .qa-kpi strong {
      display: block;
      font-family: var(--font-display);
      font-size: 22px;
      margin: 5px 0 2px;
      color: var(--text-primary);
    }
    .qa-section-title {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      margin: 22px 0 10px;
      font-size: 11.5px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--text-muted);
    }
    .qa-diff-box {
      background: var(--bg-input);
      border: 1px solid var(--border-subtle);
      border-radius: 12px;
      padding: 14px 16px;
      font-family: var(--font-mono);
      font-size: 12px;
      line-height: 1.55;
      color: var(--text-secondary);
      overflow-x: auto;
      max-height: 240px;
      margin: 0;
    }
    .qa-shots-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 12px;
    }
    .qa-shot-card {
      background: var(--bg-elevated);
      border: 1px solid var(--border-subtle);
      border-radius: 12px;
      overflow: hidden;
      transition: transform 0.16s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.16s ease;
    }
    .qa-shot-card:hover { transform: translateY(-2px); border-color: var(--border-strong); }
    .qa-shot-card img {
      width: 100%;
      height: 132px;
      object-fit: cover;
      display: block;
      border-bottom: 1px solid var(--border-subtle);
    }
    .qa-shot-label {
      padding: 8px 10px;
      font-family: var(--font-mono);
      font-size: 11px;
      color: var(--text-secondary);
    }
    @media (max-width: 900px) {
      .qa-kpis { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .analytics-grid { grid-template-columns: 1fr; }
    }

    /* === MODAL & RIGHT SLIDE-OVER DRAWER === */
    .modal-bg {
      display: none;
      position: fixed;
      inset: 0;
      background: var(--scrim);
      backdrop-filter: blur(3px);
      z-index: 100;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }
    .modal-bg.open {
      display: flex;
      animation: pulseFadeIn 0.16s ease-out both;
    }
    .modal-bg.open .modal {
      animation: pulseModalPop 0.2s cubic-bezier(0.22, 1, 0.36, 1) both;
    }
    .modal-bg.open .cmd-modal {
      animation: pulseModalPop 0.18s cubic-bezier(0.22, 1, 0.36, 1) both;
    }
    .modal-bg.drawer-bg.open .drawer-panel {
      animation: pulseDrawerIn 0.22s cubic-bezier(0.22, 1, 0.36, 1) both;
    }
    .view-animate {
      animation: pulseFadeUp 0.18s cubic-bezier(0.22, 1, 0.36, 1) both;
    }
    .modal {
      background: var(--bg-surface);
      border: 1px solid var(--border-strong);
      border-radius: 20px;
      width: 100%;
      max-width: 560px;
      padding: 28px;
      max-height: 90vh;
      overflow-y: auto;
      box-shadow: var(--shadow-float);
    }
    .modal-head {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 20px;
    }
    .modal h2 {
      font-family: var(--font-display);
      margin: 0 0 4px;
      font-size: 20px;
      letter-spacing: -0.02em;
      color: var(--text-primary);
    }
    .modal-sub {
      margin: 0;
      font-size: 13px;
      color: var(--text-secondary);
    }
    .close-icon-btn {
      width: 32px;
      height: 32px;
      border-radius: 8px;
      border: 1px solid var(--border-subtle);
      background: var(--bg-elevated);
      color: var(--text-secondary);
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 14px;
      flex-shrink: 0;
    }
    .close-icon-btn:hover { border-color: var(--border-strong); color: var(--text-primary); }

    /* Right Slide-Over Drawer for Client Detail / Notes */
    .drawer-bg {
      justify-content: flex-end;
      align-items: stretch;
      padding: 0;
    }
    .drawer-panel {
      border-radius: 0;
      border-top: none;
      border-right: none;
      border-bottom: none;
      max-width: 520px;
      max-height: 100vh;
      height: 100vh;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 16px;
    }
    .drawer-scroll {
      overflow-y: auto;
      flex: 1;
      padding-right: 4px;
    }

    .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .field { margin-bottom: 14px; }
    .field label {
      display: block;
      font-size: 11px;
      font-weight: 600;
      color: var(--text-secondary);
      margin-bottom: 6px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    .field input, .field select, .field textarea { width: 100%; }
    .modal-actions {
      display: flex;
      justify-content: flex-end;
      gap: 10px;
      margin-top: 18px;
      padding-top: 16px;
      border-top: 1px solid var(--border-subtle);
    }
    .note-item {
      background: var(--bg-elevated);
      border: 1px solid var(--border-subtle);
      border-radius: 12px;
      padding: 12px 14px;
      margin-bottom: 10px;
      font-size: 13px;
      line-height: 1.5;
    }
    .note-tag {
      display: inline-block;
      font-size: 11px;
      font-weight: 600;
      color: var(--accent);
      margin-right: 6px;
    }
    .upload-box {
      background: var(--bg-elevated);
      border: 1px solid var(--border-subtle);
      border-radius: 12px;
      padding: 14px;
      margin-bottom: 14px;
      font-size: 12.5px;
    }
    .gallery { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 10px; }
    .gallery img {
      width: 72px;
      height: 72px;
      object-fit: cover;
      border-radius: 10px;
      border: 1px solid var(--border-strong);
      cursor: pointer;
    }
    .err-inline {
      display: none;
      color: var(--status-danger);
      background: var(--status-danger-dim);
      border: 1px solid var(--status-danger);
      padding: 10px 12px;
      border-radius: 10px;
      font-size: 12.5px;
      margin-bottom: 14px;
    }
    .toast {
      display: none;
      position: fixed;
      bottom: 24px;
      right: 24px;
      background: var(--cta-bg);
      color: var(--cta-text);
      font-weight: 600;
      font-size: 13px;
      padding: 12px 18px;
      border-radius: 10px;
      box-shadow: var(--shadow-float);
      z-index: 200;
      animation: pulseToastIn 0.2s cubic-bezier(0.22, 1, 0.36, 1) both;
    }
    .hidden { display: none !important; }

    @media (max-width: 1024px) {
      .app-shell { grid-template-columns: 1fr; }
      .sidebar { height: auto; position: static; border-right: none; border-bottom: 1px solid var(--border-subtle); }
      .kpis { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .kanban-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    @media (max-width: 640px) {
      .main-area { padding: 20px 16px; }
      .kpis { grid-template-columns: 1fr; }
      .kanban-grid { grid-template-columns: 1fr; }
      .grid2 { grid-template-columns: 1fr; }
    }
  </style>
</head>
<body>
  <div class="app-shell">
    <!-- SIDEBAR -->
    <aside class="sidebar">
      <div class="side-top">
        <div class="side-brand-row">
          <div class="brand-lockup">
            <span class="brand-mark">${PULSE_SVG}</span>
            <span class="brand-wordmark">
              <strong>Pulse</strong>
              <span>CRM</span>
            </span>
          </div>
          <span class="ver-badge">${uiVersion.toUpperCase()}</span>
        </div>

        <nav class="nav-group" aria-label="Navegación principal">
          <button type="button" id="vtab-table" class="nav-item active" onclick="switchView('table')">
            <span class="nav-bar"></span>
            <span>Clientes</span>
          </button>
          <button type="button" id="vtab-kanban" class="nav-item" onclick="switchView('kanban')">
            <span class="nav-bar"></span>
            <span>Pipeline Kanban</span>
          </button>
          <button type="button" id="vtab-analytics" class="nav-item" data-testid="vtab-analytics" onclick="switchView('analytics')">
            <span class="nav-bar"></span>
            <span>Analíticas</span>
          </button>
          <button type="button" id="vtab-automations" class="nav-item" data-testid="vtab-automations" onclick="switchView('automations')">
            <span class="nav-bar"></span>
            <span>Automatizaciones</span>
          </button>
          <button type="button" id="vtab-qa" class="nav-item" data-testid="vtab-qa" onclick="switchView('qa')">
            <span class="nav-bar"></span>
            <span>QA Studio</span>
          </button>
          <button type="button" id="vtab-audit" class="nav-item" onclick="switchView('audit')">
            <span class="nav-bar"></span>
            <span>Auditoría SQLite</span>
          </button>
          <a href="/openapi.json" target="_blank" class="nav-item">
            <span class="nav-bar"></span>
            <span>OpenAPI Spec ↗</span>
          </a>
        </nav>
      </div>

      <div class="side-footer">
        <div class="theme-switcher" role="group" aria-label="Cambiar tema">
          <button type="button" class="theme-opt" data-theme-btn="light" data-testid="theme-toggle-light" onclick="setTheme('light')">Claro</button>
          <button type="button" class="theme-opt" data-theme-btn="dark" data-testid="theme-toggle-dark" onclick="setTheme('dark')">Oscuro</button>
        </div>

        <div class="user-card">
          <div class="user-meta-row">
            <span id="sidebar-avatar" class="user-avatar">US</span>
            <div>
              <div id="header-user" class="user-name" data-testid="header-user-name">Cargando...</div>
              <div class="user-role">Workspace SQLite</div>
            </div>
          </div>
          <button id="${logoutBtnId}" data-testid="${logoutTestId}" class="btn btn-ghost btn-sm" style="width:100%" aria-label="Cerrar Sesión" onclick="logout()">Cerrar Sesión</button>
        </div>
      </div>
    </aside>

    <!-- MAIN CONTENT -->
    <main class="main-area">
      <div class="top-bar">
        <div class="page-title">
          <h1 id="page-heading">Clientes</h1>
          <p id="page-subtitle">Gestiona tus cuentas activas, oportunidades y conversaciones recientes.</p>
        </div>
        <div class="top-actions">
          <button type="button" class="btn btn-ghost" data-testid="btn-open-cmdk" onclick="openCommandPalette()">Buscar <span class="kbd-chip">Ctrl K</span></button>
          <button type="button" class="btn btn-ghost" data-testid="btn-export-csv" onclick="exportCsv()">Exportar CSV</button>
          <button id="${newBtnId}" data-testid="${newBtnTestId}" class="btn btn-primary" aria-label="Nuevo Cliente" onclick="openClientModal()">+ Nuevo Cliente</button>
        </div>
      </div>

      <!-- KPI CARDS -->
      <section class="kpis" aria-label="Indicadores principales">
        <div class="kpi">
          <div class="kpi-top"><small>Total clientes</small><span class="kpi-pill">En vivo</span></div>
          <strong id="kpi-total" data-testid="kpi-total">0</strong>
          <span class="kpi-sub">Directorio sincronizado</span>
        </div>
        <div class="kpi">
          <div class="kpi-top"><small>Activos & VIP</small></div>
          <strong id="kpi-active" data-testid="kpi-active">0</strong>
          <span class="kpi-sub">Cuentas prioritarias</span>
        </div>
        <div class="kpi">
          <div class="kpi-top"><small>Pipeline total</small></div>
          <strong id="kpi-pipeline" data-testid="kpi-pipeline">$0</strong>
          <span class="kpi-sub">Valor estimado (USD)</span>
        </div>
        <div class="kpi">
          <div class="kpi-top"><small>Imágenes adjuntas</small></div>
          <strong id="kpi-attachments" data-testid="kpi-attachments">0</strong>
          <span class="kpi-sub">Archivos en SQLite</span>
        </div>
      </section>

      <!-- DIRECTORY / KANBAN / AUDIT SURFACE -->
      <section class="surface-card">
        <!-- TOOLBAR -->
        <div id="clients-toolbar" class="toolbar">
          <div class="filters">
            <input id="${searchId}" data-testid="${searchTestId}" type="search" placeholder="Buscar cliente, empresa o correo..." aria-label="Buscar clientes" style="flex:1;min-width:220px" oninput="loadClients()" />
            <select id="${statusFilterId}" data-testid="${statusFilterTestId}" aria-label="Filtrar por estado" onchange="loadClients()">
              <option value="all">Todos los estados</option>
              <option value="lead">Lead</option>
              <option value="active">Active</option>
              <option value="vip">VIP</option>
              <option value="inactive">Inactive</option>
            </select>
            <select id="sort-clients" data-testid="sort-clients-select" aria-label="Ordenar clientes" onchange="loadClients()">
              <option value="newest">Más recientes</option>
              <option value="deal_desc">Mayor Deal ($)</option>
              <option value="deal_asc">Menor Deal ($)</option>
              <option value="name_asc">Nombre (A-Z)</option>
            </select>
          </div>
          <span id="clients-count-label" class="cell-muted"></span>
        </div>

        <!-- VIEW 1: CLIENTS TABLE -->
        <div id="view-table" class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Cliente</th>
                <th>Empresa & Sector</th>
                <th>Contacto</th>
                <th>Estado</th>
                <th>Valor Deal</th>
                <th style="text-align:right">Acciones</th>
              </tr>
            </thead>
            <tbody id="clients-tbody" data-testid="clients-table-body">
              <tr><td colspan="6" style="text-align:center;color:var(--text-muted);padding:32px">Cargando clientes...</td></tr>
            </tbody>
          </table>
        </div>

        <!-- VIEW 2: KANBAN PIPELINE -->
        <div id="view-kanban" class="kanban-grid hidden" data-testid="kanban-board"></div>

        <!-- VIEW 3: ANALYTICS -->
        <div id="view-analytics" class="analytics-grid hidden" data-testid="analytics-view"></div>

        <!-- VIEW 4: AUTOMATIONS STUDIO -->
        <div id="view-automations" class="hidden" data-testid="automations-view">
          <div class="auto-header">
            <div class="cell-muted" id="auto-summary-label">Cargando reglas...</div>
            <button type="button" class="btn btn-primary btn-sm" data-testid="btn-new-rule" onclick="openRuleModal()">+ Nueva Regla</button>
          </div>
          <div id="automation-rules-grid" class="rules-grid" data-testid="automation-rules-grid"></div>
          <div style="font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.04em;color:var(--text-muted);margin-bottom:10px">Historial de ejecuciones automáticas</div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Fecha (UTC)</th>
                  <th>Regla</th>
                  <th>Cliente</th>
                  <th>Evento</th>
                  <th>Resultado</th>
                </tr>
              </thead>
              <tbody id="automation-runs-tbody" data-testid="automation-runs-tbody">
                <tr><td colspan="5" style="text-align:center;color:var(--text-muted);padding:24px">Sin ejecuciones todavía.</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- VIEW 5: INTEGRATED QA STUDIO -->
        <div id="view-qa" class="hidden" data-testid="qa-studio-view">
          <div class="auto-header">
            <div class="cell-muted" id="qa-status-label">Cargando métricas de QA Studio...</div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button type="button" id="btn-run-perf" class="btn btn-primary btn-sm" data-testid="btn-run-perf-live" onclick="runLivePerfBenchmark()">Ejecutar Benchmark API</button>
              <button type="button" id="btn-run-autopatch" class="btn btn-ghost btn-sm" data-testid="btn-run-autopatch-live" onclick="runLiveAutoPatch()">Regenerar Auto-Patch</button>
              <a href="/qa-assets/index.html" target="_blank" class="btn btn-ghost btn-sm">Dashboard HTML ↗</a>
              <a href="/healing-assets/self-healing-report.html" target="_blank" class="btn btn-ghost btn-sm">Self-Healing ↗</a>
            </div>
          </div>

          <div class="qa-kpis" id="qa-kpis-grid" data-testid="qa-kpis-grid"></div>

          <div class="qa-section-title">
            <span>API Performance & Concurrencia (SLA: p95 ≤ 150ms · 0% errores)</span>
            <a href="/qa-assets/perf-report.html" target="_blank" class="cell-muted" style="text-decoration:none">Ver reporte completo ↗</a>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Endpoint</th>
                  <th>Throughput</th>
                  <th>p50</th>
                  <th>p95</th>
                  <th>p99</th>
                  <th>Errores</th>
                  <th>SLA</th>
                </tr>
              </thead>
              <tbody id="qa-perf-tbody" data-testid="qa-perf-tbody">
                <tr><td colspan="7" style="text-align:center;color:var(--text-muted);padding:20px">Cargando métricas...</td></tr>
              </tbody>
            </table>
          </div>

          <div class="qa-section-title">
            <span>Auditoría de Accesibilidad (WCAG / a11y)</span>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Vista</th>
                  <th>Tema</th>
                  <th>Inputs sin label</th>
                  <th>Botones sin nombre</th>
                  <th>Overflow</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody id="qa-a11y-tbody" data-testid="qa-a11y-tbody">
                <tr><td colspan="6" style="text-align:center;color:var(--text-muted);padding:20px">Sin auditoría aún.</td></tr>
              </tbody>
            </table>
          </div>

          <div class="qa-section-title">
            <span>Self-Healing Auto-Patch PR Diff</span>
            <button type="button" class="btn btn-ghost btn-sm" onclick="copyPatchDiff()">Copiar Diff</button>
          </div>
          <pre id="qa-patch-diff" class="qa-diff-box" data-testid="qa-patch-diff">Sin parches pendientes.</pre>

          <div class="qa-section-title">
            <span>Galería Visual Regression (Claro, Oscuro & Móvil)</span>
          </div>
          <div id="qa-shots-grid" class="qa-shots-grid" data-testid="qa-shots-grid"></div>
        </div>

        <!-- VIEW 6: AUDIT LOGS -->
        <div id="view-audit" class="table-wrap hidden" data-testid="audit-log-view">
          <table>
            <thead>
              <tr>
                <th>Fecha (UTC)</th>
                <th>Usuario</th>
                <th>Acción</th>
                <th>Detalle</th>
              </tr>
            </thead>
            <tbody id="audit-tbody">
              <tr><td colspan="4" style="text-align:center;color:var(--text-muted);padding:28px">Cargando auditoría...</td></tr>
            </tbody>
          </table>
        </div>
      </section>
    </main>
  </div>

  <!-- CREATE / EDIT CLIENT MODAL -->
  <div id="client-modal" class="modal-bg">
    <div class="modal">
      <div class="modal-head">
        <div>
          <h2 id="modal-client-title">Registrar Nuevo Cliente</h2>
          <p class="modal-sub">Guarda un contacto en el directorio de tu espacio de trabajo.</p>
        </div>
        <button type="button" class="close-icon-btn" aria-label="Cerrar" onclick="closeClientModal()">✕</button>
      </div>
      <div id="client-form-error" class="err-inline" role="alert"></div>
      <form id="client-form" novalidate>
        <input type="hidden" id="client-id" />
        <div class="grid2">
          <div class="field">
            <label for="${nameId}">Nombre Completo *</label>
            <input id="${nameId}" name="name" data-testid="${isV2 ? 'cust-name-v2' : 'client-name-input'}" type="text" placeholder="Ej: Elena Vargas" aria-label="Nombre Completo" />
          </div>
          <div class="field">
            <label for="${emailId}">Correo Electrónico *</label>
            <input id="${emailId}" name="email" data-testid="${isV2 ? 'cust-email-v2' : 'client-email-input'}" type="email" placeholder="elena@empresa.com" aria-label="Correo del Cliente" />
          </div>
        </div>
        <div class="grid2">
          <div class="field">
            <label for="${phoneId}">Teléfono</label>
            <input id="${phoneId}" name="phone" data-testid="${isV2 ? 'cust-phone-v2' : 'client-phone-input'}" type="text" placeholder="+57 300 000 0000" aria-label="Teléfono" />
          </div>
          <div class="field">
            <label for="${companyId}">Empresa *</label>
            <input id="${companyId}" name="company" data-testid="${isV2 ? 'cust-company-v2' : 'client-company-input'}" type="text" placeholder="Ej: CloudCore S.A.S." aria-label="Empresa" />
          </div>
        </div>
        <div class="grid2">
          <div class="field">
            <label for="${industryId}">Sector / Industria</label>
            <input id="${industryId}" name="industry" data-testid="${isV2 ? 'cust-industry-v2' : 'client-industry-input'}" type="text" value="Tecnología" placeholder="Tecnología, Fintech..." aria-label="Sector" />
          </div>
          <div class="field">
            <label for="${statusId}">Estado *</label>
            <select id="${statusId}" name="status" data-testid="${isV2 ? 'cust-status-v2' : 'client-status-select'}" aria-label="Estado del Cliente">
              <option value="lead">Lead</option>
              <option value="active">Active</option>
              <option value="vip">VIP</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>
        <div class="field">
          <label for="${dealId}">Valor Estimado del Deal (USD) *</label>
          <input id="${dealId}" name="dealValue" data-testid="${isV2 ? 'cust-deal-v2' : 'client-deal-input'}" type="number" min="0" step="100" value="10000" aria-label="Valor Deal" />
        </div>
        <div class="modal-actions">
          <button type="button" class="btn btn-ghost" onclick="closeClientModal()">Cancelar</button>
          <button type="submit" id="${saveBtnId}" data-testid="${saveBtnTestId}" class="btn btn-primary" aria-label="Guardar Cliente">Guardar Cliente</button>
        </div>
      </form>
    </div>
  </div>

  <!-- CLIENT DETAIL, MEDIA & NOTES SLIDE-OVER DRAWER -->
  <div id="notes-modal" class="modal-bg drawer-bg">
    <div class="modal drawer-panel">
      <div class="drawer-scroll">
        <div class="modal-head">
          <div>
            <h2 id="notes-client-title">Detalle, Imágenes y Notas</h2>
            <p class="modal-sub">Perfil del cliente, archivos adjuntos y notas recientes.</p>
          </div>
          <button type="button" class="close-icon-btn" aria-label="Cerrar panel" onclick="closeNotesModal()">✕</button>
        </div>

        <div class="upload-box">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap">
            <div style="display:flex;align-items:center;gap:10px">
              <img id="detail-avatar-img" class="avatar" style="width:44px;height:44px;display:none" alt="Avatar cliente" />
              <div>
                <strong style="color:var(--text-primary);display:block">Foto de perfil</strong>
                <div class="cell-muted">PNG, JPEG o WebP (máx. 2MB)</div>
              </div>
            </div>
            <label class="btn btn-ghost btn-sm" style="cursor:pointer;margin:0">
              Subir Avatar
              <input type="file" id="avatar-file-input" data-testid="avatar-file-input" accept="image/png,image/jpeg,image/webp" style="display:none" onchange="uploadClientImage('avatar', this)" />
            </label>
          </div>
        </div>

        <div class="upload-box">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px">
            <strong style="color:var(--text-primary)">Galería e imágenes</strong>
            <label class="btn btn-ghost btn-sm" style="cursor:pointer;margin:0">
              + Adjuntar Imagen
              <input type="file" id="attachment-file-input" data-testid="attachment-file-input" accept="image/png,image/jpeg,image/webp" style="display:none" onchange="uploadClientImage('attachment', this)" />
            </label>
          </div>
          <div id="attachments-gallery" class="gallery" data-testid="attachments-gallery"></div>
        </div>

        <div style="font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.04em;color:var(--text-muted);margin:18px 0 10px">Notas recientes</div>
        <div id="notes-list" style="margin-bottom:14px"></div>
      </div>

      <form id="note-form" novalidate style="border-top:1px solid var(--border-subtle);padding-top:16px">
        <input type="hidden" id="note-client-id" />
        <div class="grid2">
          <div class="field" style="margin-bottom:10px">
            <label for="note-type">Tipo de Actividad</label>
            <select id="note-type" data-testid="note-type-select">
              <option value="note">Nota</option>
              <option value="call">Llamada</option>
              <option value="email">Email</option>
              <option value="meeting">Reunión</option>
            </select>
          </div>
          <div class="field" style="margin-bottom:10px">
            <label for="note-content">Detalle *</label>
            <input id="note-content" data-testid="note-content-input" type="text" placeholder="Resumen de la interacción..." />
          </div>
        </div>
        <div class="modal-actions" style="margin-top:8px;padding-top:12px">
          <button type="button" class="btn btn-ghost" onclick="closeNotesModal()">Cerrar</button>
          <button type="submit" id="btn-add-note" data-testid="btn-add-note" class="btn btn-primary">Agregar Nota</button>
        </div>
      </form>
    </div>
  </div>

  <!-- CREATE AUTOMATION RULE MODAL -->
  <div id="rule-modal" class="modal-bg" data-testid="rule-modal">
    <div class="modal">
      <div class="modal-head">
        <div>
          <h2>Nueva Regla de Automatización</h2>
          <p class="modal-sub">Define un disparador, una condición y la acción automática sobre tus clientes.</p>
        </div>
        <button type="button" class="close-icon-btn" aria-label="Cerrar" onclick="closeRuleModal()">✕</button>
      </div>
      <div id="rule-form-error" class="err-inline" role="alert"></div>
      <form id="rule-form" novalidate>
        <div class="field">
          <label for="rule-name">Nombre de la Regla *</label>
          <input id="rule-name" data-testid="rule-name-input" type="text" placeholder="Ej: Escalar Fintech a Active" oninput="updateRulePreview()" />
        </div>
        <div class="grid2">
          <div class="field">
            <label for="rule-trigger">Cuando ocurra (Disparador)</label>
            <select id="rule-trigger" data-testid="rule-trigger-select" onchange="updateRulePreview()">
              <option value="client_created">Se registra un cliente</option>
              <option value="client_updated">Se actualiza un cliente</option>
            </select>
          </div>
          <div class="field">
            <label for="rule-cond-type">Condición</label>
            <select id="rule-cond-type" data-testid="rule-cond-type" onchange="updateRulePreview()">
              <option value="deal_gte">Valor Deal ≥ (USD)</option>
              <option value="deal_lte">Valor Deal ≤ (USD)</option>
              <option value="status_eq">Estado es igual a</option>
              <option value="industry_eq">Sector es igual a</option>
              <option value="always">Siempre</option>
            </select>
          </div>
        </div>
        <div class="grid2">
          <div class="field">
            <label for="rule-cond-val">Valor de Condición</label>
            <input id="rule-cond-val" data-testid="rule-cond-val" type="text" value="50000" placeholder="Ej: 50000, vip, Fintech" oninput="updateRulePreview()" />
          </div>
          <div class="field">
            <label for="rule-action-type">Acción Automática</label>
            <select id="rule-action-type" data-testid="rule-action-type" onchange="updateRulePreview()">
              <option value="promote_vip_and_note">Promover a VIP + Nota</option>
              <option value="set_status">Cambiar estado a</option>
              <option value="add_note">Agregar nota automática</option>
            </select>
          </div>
        </div>
        <div class="field">
          <label for="rule-action-val">Valor / Plantilla de Acción</label>
          <input id="rule-action-val" data-testid="rule-action-val" type="text" placeholder="Ej: active, o texto con {{name}}, {{company}}, {{dealValue}}" oninput="updateRulePreview()" />
        </div>
        <div id="rule-preview" class="rule-preview-box"></div>
        <div class="modal-actions">
          <button type="button" class="btn btn-ghost" onclick="closeRuleModal()">Cancelar</button>
          <button type="submit" id="btn-save-rule" data-testid="btn-save-rule" class="btn btn-primary">Guardar Regla</button>
        </div>
      </form>
    </div>
  </div>

  <!-- COMMAND PALETTE (CTRL+K) -->
  <div id="cmd-palette" class="modal-bg" data-testid="command-palette" onclick="if(event.target===this)closeCommandPalette()">
    <div class="cmd-modal" role="dialog" aria-label="Búsqueda rápida">
      <div class="cmd-input-wrap">
        <span style="color:var(--text-muted);font-size:14px">⌕</span>
        <input id="cmd-input" class="cmd-input" data-testid="command-palette-input" type="text" placeholder="Buscar cliente o ejecutar acción..." autocomplete="off" oninput="renderCommandPalette()" />
        <span class="kbd-chip">ESC</span>
      </div>
      <div id="cmd-results" class="cmd-list" data-testid="command-palette-results"></div>
    </div>
  </div>

  <div id="toast" class="toast"></div>

  <script>
    const uiVersion = '${uiVersion}';
    const token = localStorage.getItem('crm_token');
    if (!token) window.location.href = '/login' + (uiVersion === 'v2' ? '?ui_version=v2' : '');

    function initials(name) {
      return (name || '?').split(' ').slice(0, 2).map(w => w[0] || '').join('').toUpperCase();
    }

    const user = JSON.parse(localStorage.getItem('crm_user') || '{}');
    document.getElementById('header-user').textContent = (user.name || 'Usuario') + ' (' + (user.role || 'agent') + ')';
    document.getElementById('sidebar-avatar').textContent = initials(user.name || 'US');

    const headers = () => ({ 'Content-Type': 'application/json', Authorization: 'Bearer ' + localStorage.getItem('crm_token') });
    const fmtUsd = (n) => '$' + Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 0 });

    function showToast(msg) {
      const t = document.getElementById('toast');
      t.textContent = msg;
      t.style.display = 'block';
      setTimeout(() => { t.style.display = 'none'; }, 2600);
    }

    let cachedClients = [];
    let currentView = 'table';

    function switchView(view) {
      currentView = view;
      ['table', 'kanban', 'analytics', 'automations', 'qa', 'audit'].forEach(v => {
        const el = document.getElementById('view-' + v);
        el.classList.toggle('hidden', v !== view);
        if (v === view) {
          el.classList.remove('view-animate');
          void el.offsetWidth;
          el.classList.add('view-animate');
        }
        document.getElementById('vtab-' + v).classList.toggle('active', v === view);
      });
      document.getElementById('clients-toolbar').classList.toggle('hidden', ['audit', 'analytics', 'automations', 'qa'].includes(view));
      const titles = {
        table: ['Clientes', 'Gestiona tus cuentas activas, oportunidades y conversaciones recientes.'],
        kanban: ['Pipeline Kanban', 'Arrastra tarjetas entre etapas o usa el selector para actualizar al instante.'],
        analytics: ['Analíticas', 'Distribución del pipeline, tasa de conversión y principales cuentas.'],
        automations: ['Automatizaciones', 'Reglas de negocio en tiempo real ejecutadas sobre cada evento de cliente.'],
        qa: ['QA Studio', 'Self-Healing Locators, benchmarks de performance API, accesibilidad y regresión visual en vivo.'],
        audit: ['Auditoría SQLite', 'Registro cronológico de acciones realizadas en el workspace.'],
      };
      document.getElementById('page-heading').textContent = titles[view][0];
      document.getElementById('page-subtitle').textContent = titles[view][1];
      if (view === 'audit') loadAuditLogs();
      else if (view === 'analytics') renderAnalytics();
      else if (view === 'automations') loadAutomations();
      else if (view === 'qa') loadQaStudio();
      else renderKanban();
    }

    async function loadStats() {
      const resp = await fetch('/api/dashboard/stats', { headers: headers() });
      if (resp.status === 401) return logout();
      const s = await resp.json();
      document.getElementById('kpi-total').textContent = s.totalClients;
      document.getElementById('kpi-active').textContent = s.activeAndVip;
      document.getElementById('kpi-pipeline').textContent = fmtUsd(s.totalPipelineUsd);
      document.getElementById('kpi-attachments').textContent = s.totalAttachments || 0;
    }

    async function loadClients() {
      const q = encodeURIComponent(document.getElementById('${searchId}').value.trim());
      const st = encodeURIComponent(document.getElementById('${statusFilterId}').value);
      const sort = encodeURIComponent(document.getElementById('sort-clients').value);
      const resp = await fetch('/api/clients?search=' + q + '&status=' + st + '&sort=' + sort, { headers: headers() });
      if (resp.status === 401) return logout();
      const data = await resp.json();
      cachedClients = data.items || [];
      document.getElementById('clients-count-label').textContent = 'Mostrando ' + cachedClients.length + ' clientes';
      const tbody = document.getElementById('clients-tbody');
      if (cachedClients.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:var(--text-muted);padding:32px">No se encontraron clientes.</td></tr>';
        renderKanban();
        return;
      }
      tbody.innerHTML = cachedClients.map(c => \`
        <tr data-client-id="\${c.id}">
          <td>
            <div class="client-cell">
              \${c.avatarUrl ? \`<img class="avatar" src="\${c.avatarUrl}" alt="\${c.name}" />\` : \`<span class="avatar">\${initials(c.name)}</span>\`}
              <strong>\${c.name}</strong>
            </div>
          </td>
          <td><div>\${c.company}</div><div class="cell-muted">\${c.industry}</div></td>
          <td><div>\${c.email}</div><div class="cell-muted">\${c.phone || '-'}</div></td>
          <td><span class="badge st-\${c.status}">\${c.status}</span></td>
          <td class="deal-val">\${fmtUsd(c.dealValue)}</td>
          <td style="text-align:right;white-space:nowrap">
            <button class="btn btn-ghost btn-sm" data-testid="btn-notes-\${c.id}" onclick="openNotesModal(\${c.id})">Notas (\${c.notes.length}) · Img (\${(c.attachments||[]).length})</button>
            <button class="btn btn-ghost btn-sm" data-testid="btn-edit-\${c.id}" onclick="editClient(\${c.id})">Editar</button>
            <button class="btn btn-danger" data-testid="btn-delete-\${c.id}" aria-label="Eliminar cliente" title="Eliminar cliente" onclick="deleteClient(\${c.id})">🗑️</button>
          </td>
        </tr>
      \`).join('');
      renderKanban();
      if (currentView === 'analytics') renderAnalytics();
    }

    let draggedClientId = null;

    function onCardDragStart(e, id) {
      draggedClientId = id;
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', String(id));
      if (e.currentTarget) e.currentTarget.classList.add('dragging');
    }

    function onCardDragEnd(e) {
      if (e.currentTarget) e.currentTarget.classList.remove('dragging');
      document.querySelectorAll('.kanban-col.drag-over').forEach(el => el.classList.remove('drag-over'));
      draggedClientId = null;
    }

    function onColDragOver(e) {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      e.currentTarget.classList.add('drag-over');
    }

    function onColDragLeave(e) {
      e.currentTarget.classList.remove('drag-over');
    }

    async function onColDrop(e, targetStatus) {
      e.preventDefault();
      e.currentTarget.classList.remove('drag-over');
      const rawId = e.dataTransfer.getData('text/plain') || draggedClientId;
      const id = Number(rawId);
      if (!id) return;
      const client = cachedClients.find(c => c.id === id);
      if (client && client.status === targetStatus) return;
      await moveClientStage(id, targetStatus);
    }

    function renderKanban() {
      const board = document.getElementById('view-kanban');
      const cols = [
        { key: 'lead', title: 'Lead' },
        { key: 'active', title: 'Active' },
        { key: 'vip', title: 'VIP' },
        { key: 'inactive', title: 'Inactive' }
      ];
      board.innerHTML = cols.map(col => {
        const items = cachedClients.filter(c => c.status === col.key);
        const cards = items.length
          ? items.map(c => \`
              <div class="kanban-card" draggable="true" data-kanban-client="\${c.id}" ondragstart="onCardDragStart(event, \${c.id})" ondragend="onCardDragEnd(event)">
                <div class="client-cell" style="margin-bottom:10px">
                  \${c.avatarUrl ? \`<img class="avatar" src="\${c.avatarUrl}" alt="\${c.name}" />\` : \`<span class="avatar">\${initials(c.name)}</span>\`}
                  <div>
                    <div style="font-weight:600;font-size:13px;color:var(--text-primary)">\${c.name}</div>
                    <div class="cell-muted">\${c.company}</div>
                  </div>
                </div>
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
                  <strong class="deal-val">\${fmtUsd(c.dealValue)}</strong>
                  <select onchange="moveClientStage(\${c.id}, this.value)" style="padding:4px 8px;font-size:11.5px">
                    <option value="lead" \${c.status==='lead'?'selected':''}>Lead</option>
                    <option value="active" \${c.status==='active'?'selected':''}>Active</option>
                    <option value="vip" \${c.status==='vip'?'selected':''}>VIP</option>
                    <option value="inactive" \${c.status==='inactive'?'selected':''}>Inactive</option>
                  </select>
                </div>
              </div>
            \`).join('')
          : '<div class="cell-muted" style="text-align:center;padding:24px 8px">Arrastra un cliente aquí</div>';
        return \`<div class="kanban-col" data-kanban-col="\${col.key}" ondragover="onColDragOver(event)" ondragleave="onColDragLeave(event)" ondrop="onColDrop(event, '\${col.key}')"><h3>\${col.title}<span>\${items.length}</span></h3>\${cards}</div>\`;
      }).join('');
    }

    function renderAnalytics() {
      const container = document.getElementById('view-analytics');
      const clients = cachedClients || [];
      const stages = [
        { key: 'vip', label: 'VIP', color: 'var(--status-vip)' },
        { key: 'active', label: 'Active', color: 'var(--status-active)' },
        { key: 'lead', label: 'Lead', color: 'var(--status-lead)' },
        { key: 'inactive', label: 'Inactive', color: 'var(--status-inactive)' },
      ];
      const totalCount = clients.length || 1;
      const stageStats = stages.map(st => {
        const items = clients.filter(c => c.status === st.key);
        const sum = items.reduce((acc, c) => acc + Number(c.dealValue || 0), 0);
        return { ...st, count: items.length, sum };
      });
      const maxStageUsd = Math.max(...stageStats.map(s => s.sum), 1);
      const converted = clients.filter(c => c.status === 'active' || c.status === 'vip').length;
      const convRate = clients.length ? Math.round((converted / clients.length) * 100) : 0;

      // Build SVG Donut segments
      const r = 46;
      const circ = 2 * Math.PI * r;
      let offset = 0;
      const donutCircles = stageStats.map(st => {
        const frac = st.count / totalCount;
        const len = frac * circ;
        const seg = \`<circle cx="60" cy="60" r="\${r}" fill="none" stroke="\${st.color}" stroke-width="14" stroke-dasharray="\${len} \${circ - len}" stroke-dashoffset="\${-offset}" transform="rotate(-90 60 60)" />\`;
        offset += len;
        return seg;
      }).join('');

      // Top accounts
      const topAccounts = [...clients].sort((a, b) => Number(b.dealValue || 0) - Number(a.dealValue || 0)).slice(0, 4);

      // By industry
      const indMap = {};
      clients.forEach(c => {
        const k = c.industry || 'General';
        indMap[k] = (indMap[k] || 0) + Number(c.dealValue || 0);
      });
      const indEntries = Object.entries(indMap).sort((a, b) => b[1] - a[1]).slice(0, 5);
      const maxInd = Math.max(...indEntries.map(e => e[1]), 1);

      container.innerHTML = \`
        <div class="chart-card" data-testid="chart-pipeline-stage">
          <h3>Pipeline por etapa</h3>
          <p class="chart-sub">Valor acumulado en USD según estado actual del cliente.</p>
          \${stageStats.map(st => \`
            <div class="bar-row">
              <div class="bar-meta">
                <span>\${st.label} (\${st.count})</span>
                <strong>\${fmtUsd(st.sum)}</strong>
              </div>
              <div class="bar-track">
                <div class="bar-fill" style="width:\${Math.round((st.sum / maxStageUsd) * 100)}%;background:\${st.color}"></div>
              </div>
            </div>
          \`).join('')}
        </div>

        <div class="chart-card" data-testid="chart-conversion-mix">
          <h3>Conversión y mix de cuentas</h3>
          <p class="chart-sub">Porcentaje de cuentas convertidas a Active o VIP.</p>
          <div class="donut-wrap">
            <svg width="120" height="120" viewBox="0 0 120 120" aria-label="Mix de clientes">
              <circle cx="60" cy="60" r="\${r}" fill="none" stroke="var(--border-subtle)" stroke-width="14" />
              \${donutCircles}
              <text x="60" y="57" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-display)" font-size="20" font-weight="700">\${convRate}%</text>
              <text x="60" y="73" text-anchor="middle" fill="var(--text-muted)" font-size="10">conversión</text>
            </svg>
            <div class="donut-legend">
              \${stageStats.map(st => \`
                <div class="legend-row">
                  <span class="legend-left"><span class="legend-dot" style="background:\${st.color}"></span>\${st.label}</span>
                  <strong style="font-family:var(--font-mono);color:var(--text-primary)">\${st.count}</strong>
                </div>
              \`).join('')}
            </div>
          </div>
        </div>

        <div class="chart-card" data-testid="chart-top-accounts">
          <h3>Principales cuentas</h3>
          <p class="chart-sub">Haz clic en cualquier cuenta para abrir su historial y notas.</p>
          \${topAccounts.length ? topAccounts.map(c => \`
            <div class="rank-row" onclick="openNotesModal(\${c.id})">
              <div class="client-cell">
                <span class="avatar">\${initials(c.name)}</span>
                <div>
                  <div style="font-weight:600;font-size:13px;color:var(--text-primary)">\${c.name}</div>
                  <div class="cell-muted">\${c.company}</div>
                </div>
              </div>
              <span class="deal-val">\${fmtUsd(c.dealValue)}</span>
            </div>
          \`).join('') : '<div class="cell-muted">Sin cuentas registradas.</div>'}
        </div>

        <div class="chart-card" data-testid="chart-by-industry">
          <h3>Valor por sector</h3>
          <p class="chart-sub">Distribución comercial por industria.</p>
          \${indEntries.length ? indEntries.map(([ind, val]) => \`
            <div class="bar-row">
              <div class="bar-meta">
                <span>\${ind}</span>
                <strong>\${fmtUsd(val)}</strong>
              </div>
              <div class="bar-track">
                <div class="bar-fill" style="width:\${Math.round((val / maxInd) * 100)}%;background:var(--accent)"></div>
              </div>
            </div>
          \`).join('') : '<div class="cell-muted">Sin datos por sector.</div>'}
        </div>
      \`;
    }

    // === COMMAND PALETTE (CTRL+K) ===
    let cmdItems = [];
    let cmdSelectedIdx = 0;

    function openCommandPalette() {
      const overlay = document.getElementById('cmd-palette');
      const input = document.getElementById('cmd-input');
      overlay.classList.add('open');
      input.value = '';
      cmdSelectedIdx = 0;
      renderCommandPalette();
      setTimeout(() => input.focus(), 10);
    }

    function closeCommandPalette() {
      document.getElementById('cmd-palette').classList.remove('open');
    }

    function renderCommandPalette() {
      const q = (document.getElementById('cmd-input').value || '').trim().toLowerCase();
      const actions = [
        { group: 'Acciones', title: '+ Nuevo Cliente', sub: 'Abrir formulario de registro', run: () => openClientModal() },
        { group: 'Acciones', title: 'Ir a Clientes (Tabla)', sub: 'Vista principal del directorio', run: () => switchView('table') },
        { group: 'Acciones', title: 'Ir a Pipeline Kanban', sub: 'Arrastrar cuentas entre etapas', run: () => switchView('kanban') },
        { group: 'Acciones', title: 'Ir a Analíticas', sub: 'Gráficas de pipeline y conversión', run: () => switchView('analytics') },
        { group: 'Acciones', title: 'Ir a Automatizaciones', sub: 'Motor de reglas y flujos automáticos', run: () => switchView('automations') },
        { group: 'Acciones', title: '+ Nueva Regla de Automatización', sub: 'Crear un flujo automático', run: () => { switchView('automations'); openRuleModal(); } },
        { group: 'Acciones', title: 'Ir a QA Studio', sub: 'Reportes de Self-Healing, Performance y a11y', run: () => switchView('qa') },
        { group: 'Acciones', title: 'Ejecutar Benchmark API (QA)', sub: 'Medir RPS y latencias p50/p95/p99 en vivo', run: () => { switchView('qa'); runLivePerfBenchmark(); } },
        { group: 'Acciones', title: 'Ir a Auditoría SQLite', sub: 'Registro de eventos del sistema', run: () => switchView('audit') },
        { group: 'Acciones', title: 'Cambiar a Modo Claro', sub: 'Tema Warm Paper', run: () => setTheme('light') },
        { group: 'Acciones', title: 'Cambiar a Modo Oscuro', sub: 'Tema Warm Charcoal', run: () => setTheme('dark') },
        { group: 'Acciones', title: 'Exportar CSV', sub: 'Descargar clientes filtrados', run: () => exportCsv() },
      ];
      const clientActions = (cachedClients || []).map(c => ({
        group: 'Clientes',
        title: c.name,
        sub: c.company + ' · ' + c.status.toUpperCase() + ' · ' + fmtUsd(c.dealValue),
        run: () => openNotesModal(c.id),
      }));

      cmdItems = [...clientActions, ...actions].filter(item =>
        !q || item.title.toLowerCase().includes(q) || item.sub.toLowerCase().includes(q)
      ).slice(0, 10);

      if (cmdSelectedIdx >= cmdItems.length) cmdSelectedIdx = 0;

      const list = document.getElementById('cmd-results');
      if (!cmdItems.length) {
        list.innerHTML = '<div class="cell-muted" style="padding:18px;text-align:center">No hay resultados para "' + q + '"</div>';
        return;
      }

      let html = '';
      let lastGroup = '';
      cmdItems.forEach((item, idx) => {
        if (item.group !== lastGroup) {
          html += '<div class="cmd-group-label">' + item.group + '</div>';
          lastGroup = item.group;
        }
        html += \`<button type="button" class="cmd-item \${idx === cmdSelectedIdx ? 'selected' : ''}" data-cmd-idx="\${idx}" onclick="executeCommand(\${idx})">
          <span>\${item.title}</span>
          <span class="cmd-item-sub">\${item.sub}</span>
        </button>\`;
      });
      list.innerHTML = html;
    }

    function executeCommand(idx) {
      const item = cmdItems[idx];
      closeCommandPalette();
      if (item && item.run) item.run();
    }

    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        const isOpen = document.getElementById('cmd-palette').classList.contains('open');
        if (isOpen) closeCommandPalette();
        else openCommandPalette();
        return;
      }
      const overlay = document.getElementById('cmd-palette');
      if (e.key === 'Escape') {
        if (overlay.classList.contains('open')) {
          closeCommandPalette();
          return;
        }
        if (document.getElementById('client-modal').classList.contains('open')) {
          closeClientModal();
          return;
        }
        if (document.getElementById('rule-modal').classList.contains('open')) {
          closeRuleModal();
          return;
        }
        if (document.getElementById('notes-modal').classList.contains('open')) {
          closeNotesModal();
          return;
        }
      }
      if (!overlay.classList.contains('open')) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (cmdItems.length) {
          cmdSelectedIdx = (cmdSelectedIdx + 1) % cmdItems.length;
          renderCommandPalette();
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (cmdItems.length) {
          cmdSelectedIdx = (cmdSelectedIdx - 1 + cmdItems.length) % cmdItems.length;
          renderCommandPalette();
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        executeCommand(cmdSelectedIdx);
      }
    });

    async function moveClientStage(id, status) {
      const resp = await fetch('/api/clients/' + id, {
        method: 'PUT',
        headers: headers(),
        body: JSON.stringify({ status })
      });
      if (resp.ok) {
        showToast('Estado actualizado a ' + status.toUpperCase());
        await Promise.all([loadStats(), loadClients()]);
      }
    }

    async function loadAuditLogs() {
      const resp = await fetch('/api/audit-logs?limit=40', { headers: headers() });
      if (!resp.ok) return;
      const data = await resp.json();
      const tbody = document.getElementById('audit-tbody');
      tbody.innerHTML = (data.items || []).map(a => \`
        <tr>
          <td style="font-family:var(--font-mono);font-size:11.5px;color:var(--text-muted)">\${a.createdAt}</td>
          <td>\${a.userEmail}</td>
          <td><span class="badge st-lead">\${a.action}</span></td>
          <td>\${a.detail}</td>
        </tr>
      \`).join('');
    }

    // === AUTOMATIONS STUDIO ===
    const TRIGGER_LABELS = {
      client_created: 'Cliente creado',
      client_updated: 'Cliente actualizado',
    };
    const COND_LABELS = {
      deal_gte: (v) => 'Deal ≥ ' + fmtUsd(v),
      deal_lte: (v) => 'Deal ≤ ' + fmtUsd(v),
      status_eq: (v) => 'Estado = ' + String(v).toUpperCase(),
      industry_eq: (v) => 'Sector = ' + v,
      always: () => 'Siempre',
    };
    const ACTION_LABELS = {
      set_status: (v) => 'Estado → ' + String(v).toUpperCase(),
      add_note: () => 'Agregar nota automática',
      promote_vip_and_note: () => 'Promover a VIP + Nota',
    };

    async function loadAutomations() {
      const resp = await fetch('/api/automations', { headers: headers() });
      if (!resp.ok) return;
      const data = await resp.json();
      const rules = data.rules || [];
      const runs = data.runs || [];
      const activeCount = rules.filter(r => r.enabled).length;
      document.getElementById('auto-summary-label').textContent =
        activeCount + ' reglas activas de ' + rules.length + ' · ' + runs.length + ' ejecuciones recientes';

      const grid = document.getElementById('automation-rules-grid');
      grid.innerHTML = rules.length ? rules.map(r => \`
        <div class="rule-card \${r.enabled ? '' : 'paused'}" data-rule-id="\${r.id}">
          <div class="rule-card-top">
            <div>
              <h4 class="rule-title">\${r.name}</h4>
              <div class="cell-muted">\${r.runCount} ejecuciones · \${r.enabled ? 'Activa' : 'Pausada'}</div>
            </div>
            <div class="rule-controls">
              <button type="button" class="switch-btn \${r.enabled ? 'on' : ''}" data-testid="toggle-rule-\${r.id}" aria-label="Activar o pausar regla" onclick="toggleAutomationRule(\${r.id}, \${!r.enabled})"></button>
              <button type="button" class="btn btn-danger" data-testid="delete-rule-\${r.id}" aria-label="Eliminar regla" onclick="deleteAutomationRule(\${r.id})">🗑️</button>
            </div>
          </div>
          <div class="rule-flow">
            <span class="flow-chip"><small>CUANDO</small> \${TRIGGER_LABELS[r.triggerEvent] || r.triggerEvent}</span>
            <span class="flow-arrow">→</span>
            <span class="flow-chip"><small>SI</small> \${(COND_LABELS[r.conditionType] || (() => r.conditionValue))(r.conditionValue)}</span>
            <span class="flow-arrow">→</span>
            <span class="flow-chip"><small>ENTONCES</small> \${(ACTION_LABELS[r.actionType] || (() => r.actionValue))(r.actionValue)}</span>
          </div>
        </div>
      \`).join('') : '<div class="cell-muted">No hay reglas configuradas todavía.</div>';

      const runsBody = document.getElementById('automation-runs-tbody');
      runsBody.innerHTML = runs.length ? runs.map(run => \`
        <tr>
          <td style="font-family:var(--font-mono);font-size:11.5px;color:var(--text-muted)">\${run.createdAt}</td>
          <td><strong>\${run.ruleName}</strong></td>
          <td>\${run.clientName}</td>
          <td><span class="badge st-active">\${TRIGGER_LABELS[run.triggerEvent] || run.triggerEvent}</span></td>
          <td>\${run.actionSummary}</td>
        </tr>
      \`).join('') : '<tr><td colspan="5" style="text-align:center;color:var(--text-muted);padding:24px">Sin ejecuciones registradas todavía.</td></tr>';
    }

    function openRuleModal() {
      document.getElementById('rule-form-error').style.display = 'none';
      document.getElementById('rule-name').value = '';
      document.getElementById('rule-trigger').value = 'client_created';
      document.getElementById('rule-cond-type').value = 'industry_eq';
      document.getElementById('rule-cond-val').value = 'Fintech';
      document.getElementById('rule-action-type').value = 'add_note';
      document.getElementById('rule-action-val').value = 'Cuenta Fintech detectada ({{company}} · {{dealValue}}). Asignar especialista.';
      updateRulePreview();
      document.getElementById('rule-modal').classList.add('open');
    }

    function closeRuleModal() {
      document.getElementById('rule-modal').classList.remove('open');
    }

    function updateRulePreview() {
      const tr = document.getElementById('rule-trigger').value;
      const ct = document.getElementById('rule-cond-type').value;
      const cv = document.getElementById('rule-cond-val').value || '—';
      const at = document.getElementById('rule-action-type').value;
      const av = document.getElementById('rule-action-val').value || '—';
      const condText = (COND_LABELS[ct] || (() => cv))(cv);
      const actText = (ACTION_LABELS[at] || (() => av))(av);
      document.getElementById('rule-preview').innerHTML =
        'Vista previa: Cuando ocurra <strong>' + (TRIGGER_LABELS[tr] || tr) +
        '</strong> y se cumpla <strong>' + condText +
        '</strong>, entonces ejecutar <strong>' + actText + '</strong>.';
    }

    document.getElementById('rule-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const errBox = document.getElementById('rule-form-error');
      errBox.style.display = 'none';
      const payload = {
        name: document.getElementById('rule-name').value.trim(),
        triggerEvent: document.getElementById('rule-trigger').value,
        conditionType: document.getElementById('rule-cond-type').value,
        conditionValue: document.getElementById('rule-cond-val').value.trim(),
        actionType: document.getElementById('rule-action-type').value,
        actionValue: document.getElementById('rule-action-val').value.trim(),
      };
      const resp = await fetch('/api/automations', { method: 'POST', headers: headers(), body: JSON.stringify(payload) });
      const data = await resp.json();
      if (!resp.ok) {
        errBox.textContent = data.error || 'Error creando regla';
        errBox.style.display = 'block';
        return;
      }
      closeRuleModal();
      showToast('Regla de automatización creada');
      await loadAutomations();
    });

    async function toggleAutomationRule(id, enabled) {
      const resp = await fetch('/api/automations/' + id, {
        method: 'PUT',
        headers: headers(),
        body: JSON.stringify({ enabled }),
      });
      if (resp.ok) {
        showToast(enabled ? 'Regla activada' : 'Regla pausada');
        await loadAutomations();
      }
    }

    async function deleteAutomationRule(id) {
      const resp = await fetch('/api/automations/' + id, { method: 'DELETE', headers: headers() });
      if (resp.ok) {
        showToast('Regla eliminada');
        await loadAutomations();
      }
    }

    // === INTEGRATED QA STUDIO ===
    let latestPatchDiff = '';

    function renderQaStudio(summary) {
      if (!summary) return;
      const healing = summary.healing || { count: 0, avgConfidence: 0, patchDiff: '' };
      const perf = summary.perf;
      const a11y = summary.a11y;
      const openapi = summary.openapi || { pathCount: 0, version: '3.0.3' };
      const shots = summary.visualSnapshots || [];

      document.getElementById('qa-status-label').textContent =
        'Última sincronización: ' + new Date(summary.generatedAt || Date.now()).toLocaleTimeString();

      document.getElementById('qa-kpis-grid').innerHTML = \`
        <div class="qa-kpi">
          <small>Self-Healing</small>
          <strong>\${healing.count} selectores</strong>
          <span class="cell-muted">Confianza prom. \${healing.avgConfidence}%</span>
        </div>
        <div class="qa-kpi">
          <small>Performance SLA</small>
          <strong>\${perf ? (perf.allPassed ? 'PASS' : 'FAIL') : 'Sin datos'}</strong>
          <span class="cell-muted">\${perf ? perf.endpoints.length + ' endpoints medidos' : 'Ejecuta el benchmark'}</span>
        </div>
        <div class="qa-kpi">
          <small>Accesibilidad (a11y)</small>
          <strong>\${a11y ? (a11y.allPassed ? 'PASS' : 'FAIL') : 'Sin datos'}</strong>
          <span class="cell-muted">\${a11y ? a11y.results.length + ' vistas auditadas' : 'Corre npm test'}</span>
        </div>
        <div class="qa-kpi">
          <small>OpenAPI & Visual</small>
          <strong>\${openapi.pathCount} rutas</strong>
          <span class="cell-muted">\${shots.length} snapshots · 0 breaking</span>
        </div>
      \`;

      const perfBody = document.getElementById('qa-perf-tbody');
      perfBody.innerHTML = (perf && perf.endpoints && perf.endpoints.length)
        ? perf.endpoints.map(e => \`
            <tr>
              <td style="font-family:var(--font-mono);font-size:12px">\${e.endpoint}</td>
              <td><strong>\${e.rps} req/s</strong></td>
              <td style="font-family:var(--font-mono);font-size:12px">\${e.p50Ms} ms</td>
              <td style="font-family:var(--font-mono);font-size:12px">\${e.p95Ms} ms</td>
              <td style="font-family:var(--font-mono);font-size:12px">\${e.p99Ms} ms</td>
              <td>\${e.errorRatePct}%</td>
              <td><span class="badge \${e.slaPassed ? 'st-active' : 'st-inactive'}">\${e.slaPassed ? 'PASS' : 'FAIL'}</span></td>
            </tr>
          \`).join('')
        : '<tr><td colspan="7" style="text-align:center;color:var(--text-muted);padding:20px">Haz clic en "Ejecutar Benchmark API" para medir latencias en vivo.</td></tr>';

      const a11yBody = document.getElementById('qa-a11y-tbody');
      a11yBody.innerHTML = (a11y && a11y.results && a11y.results.length)
        ? a11y.results.map(r => \`
            <tr>
              <td>\${r.page}</td>
              <td>\${r.theme}</td>
              <td>\${r.unlabeledInputs}</td>
              <td>\${r.unnamedButtons}</td>
              <td>\${r.horizontalOverflowPx} px</td>
              <td><span class="badge \${r.passed ? 'st-active' : 'st-inactive'}">\${r.passed ? 'PASS' : 'FAIL'}</span></td>
            </tr>
          \`).join('')
        : '<tr><td colspan="6" style="text-align:center;color:var(--text-muted);padding:20px">Ejecuta la suite Playwright para ver resultados de a11y.</td></tr>';

      latestPatchDiff = healing.patchDiff || '';
      document.getElementById('qa-patch-diff').textContent =
        latestPatchDiff || 'Ejecuta "Regenerar Auto-Patch" después de test:healing para ver el diff sugerido.';

      const shotsGrid = document.getElementById('qa-shots-grid');
      shotsGrid.innerHTML = shots.length
        ? shots.map(s => \`
            <div class="qa-shot-card">
              <a href="\${s.url}" target="_blank"><img src="\${s.url}" alt="\${s.name}" /></a>
              <div class="qa-shot-label">\${s.name}</div>
            </div>
          \`).join('')
        : '<div class="cell-muted">Sin snapshots visuales todavía.</div>';
    }

    async function loadQaStudio() {
      const resp = await fetch('/api/qa/summary', { headers: headers() });
      if (!resp.ok) return;
      renderQaStudio(await resp.json());
    }

    async function runLivePerfBenchmark() {
      const btn = document.getElementById('btn-run-perf');
      btn.disabled = true;
      btn.textContent = 'Ejecutando benchmark...';
      try {
        const resp = await fetch('/api/qa/run-perf', { method: 'POST', headers: headers() });
        const data = await resp.json();
        if (resp.ok) {
          renderQaStudio(data.summary);
          showToast('Benchmark API completado (' + (data.perf.allPassed ? 'SLA PASS' : 'SLA FAIL') + ')');
        } else {
          showToast(data.error || 'Error ejecutando benchmark');
        }
      } finally {
        btn.disabled = false;
        btn.textContent = 'Ejecutar Benchmark API';
      }
    }

    async function runLiveAutoPatch() {
      const btn = document.getElementById('btn-run-autopatch');
      btn.disabled = true;
      btn.textContent = 'Analizando selectores...';
      try {
        const resp = await fetch('/api/qa/run-autopatch', { method: 'POST', headers: headers() });
        const data = await resp.json();
        if (resp.ok) {
          renderQaStudio(data.summary);
          showToast('Auto-Patch: ' + data.selectorsPatched + ' selectores listos para PR');
        } else {
          showToast(data.error || 'Error regenerando diff');
        }
      } finally {
        btn.disabled = false;
        btn.textContent = 'Regenerar Auto-Patch';
      }
    }

    function copyPatchDiff() {
      if (!latestPatchDiff) return showToast('No hay diff para copiar');
      navigator.clipboard?.writeText(latestPatchDiff).then(() => showToast('Diff copiado al portapapeles'));
    }

    async function exportCsv() {
      const q = encodeURIComponent(document.getElementById('${searchId}').value.trim());
      const st = encodeURIComponent(document.getElementById('${statusFilterId}').value);
      const resp = await fetch('/api/clients/export.csv?search=' + q + '&status=' + st, { headers: headers() });
      if (!resp.ok) return;
      const blob = await resp.blob();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'pulsecrm-clientes.csv';
      a.click();
      showToast('CSV descargado');
    }

    function openClientModal(client = null) {
      document.getElementById('client-form-error').style.display = 'none';
      document.getElementById('client-id').value = client ? client.id : '';
      document.getElementById('modal-client-title').textContent = client ? 'Editar Cliente' : 'Registrar Nuevo Cliente';
      document.getElementById('${nameId}').value = client ? client.name : '';
      document.getElementById('${emailId}').value = client ? client.email : '';
      document.getElementById('${phoneId}').value = client ? client.phone : '';
      document.getElementById('${companyId}').value = client ? client.company : '';
      document.getElementById('${industryId}').value = client ? client.industry : 'Tecnología';
      document.getElementById('${statusId}').value = client ? client.status : 'lead';
      document.getElementById('${dealId}').value = client ? client.dealValue : 10000;
      document.getElementById('client-modal').classList.add('open');
    }

    function closeClientModal() {
      document.getElementById('client-modal').classList.remove('open');
    }

    async function editClient(id) {
      const resp = await fetch('/api/clients/' + id, { headers: headers() });
      if (resp.ok) openClientModal(await resp.json());
    }

    document.getElementById('client-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const errBox = document.getElementById('client-form-error');
      errBox.style.display = 'none';
      const id = document.getElementById('client-id').value;
      const payload = {
        name: document.getElementById('${nameId}').value.trim(),
        email: document.getElementById('${emailId}').value.trim(),
        phone: document.getElementById('${phoneId}').value.trim(),
        company: document.getElementById('${companyId}').value.trim(),
        industry: document.getElementById('${industryId}').value.trim() || 'Tecnología',
        status: document.getElementById('${statusId}').value,
        dealValue: Number(document.getElementById('${dealId}').value)
      };
      const url = id ? '/api/clients/' + id : '/api/clients';
      const method = id ? 'PUT' : 'POST';
      const resp = await fetch(url, { method, headers: headers(), body: JSON.stringify(payload) });
      const data = await resp.json();
      if (!resp.ok) {
        errBox.textContent = data.error || 'Error guardando cliente';
        errBox.style.display = 'block';
        return;
      }
      closeClientModal();
      showToast(id ? 'Cliente actualizado' : 'Cliente registrado');
      await Promise.all([loadStats(), loadClients()]);
    });

    async function deleteClient(id) {
      const resp = await fetch('/api/clients/' + id, { method: 'DELETE', headers: headers() });
      if (resp.ok) {
        showToast('Cliente eliminado');
        await Promise.all([loadStats(), loadClients()]);
      }
    }

    async function openNotesModal(id) {
      document.getElementById('note-client-id').value = id;
      const resp = await fetch('/api/clients/' + id, { headers: headers() });
      if (!resp.ok) return;
      const c = await resp.json();
      document.getElementById('notes-client-title').textContent = c.name + ' — ' + c.company;

      const av = document.getElementById('detail-avatar-img');
      if (c.avatarUrl) {
        av.src = c.avatarUrl;
        av.style.display = 'inline-block';
      } else {
        av.style.display = 'none';
      }

      const gal = document.getElementById('attachments-gallery');
      const atts = c.attachments || [];
      gal.innerHTML = atts.length
        ? atts.map(a => \`<a href="\${a.url}" target="_blank" title="\${a.originalName}"><img src="\${a.url}" alt="\${a.originalName}" /></a>\`).join('')
        : '<span class="cell-muted">Sin imágenes adjuntas todavía.</span>';

      const list = document.getElementById('notes-list');
      list.innerHTML = c.notes.length
        ? c.notes.map(n => \`<div class="note-item"><span class="note-tag">[\${n.type.toUpperCase()}]</span>\${n.content}<div class="cell-muted" style="margin-top:5px">Por \${n.author}</div></div>\`).join('')
        : '<div class="cell-muted">Aún no hay notas registradas.</div>';
      document.getElementById('notes-modal').classList.add('open');
    }

    function uploadClientImage(kind, inputEl) {
      const file = inputEl.files && inputEl.files[0];
      if (!file) return;
      const id = document.getElementById('note-client-id').value;
      const reader = new FileReader();
      reader.onload = async () => {
        const endpoint = kind === 'avatar' ? '/api/clients/' + id + '/avatar' : '/api/clients/' + id + '/attachments';
        const resp = await fetch(endpoint, {
          method: 'POST',
          headers: headers(),
          body: JSON.stringify({ filename: file.name, dataUrl: reader.result })
        });
        inputEl.value = '';
        if (resp.ok) {
          showToast(kind === 'avatar' ? 'Avatar actualizado' : 'Imagen adjuntada');
          await openNotesModal(id);
          await Promise.all([loadStats(), loadClients()]);
        } else {
          const err = await resp.json();
          showToast('Error: ' + (err.error || 'No se pudo subir'));
        }
      };
      reader.readAsDataURL(file);
    }

    function closeNotesModal() {
      document.getElementById('notes-modal').classList.remove('open');
    }

    document.getElementById('note-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const id = document.getElementById('note-client-id').value;
      const type = document.getElementById('note-type').value;
      const content = document.getElementById('note-content').value.trim();
      if (!content) return;
      const resp = await fetch('/api/clients/' + id + '/notes', {
        method: 'POST',
        headers: headers(),
        body: JSON.stringify({ type, content })
      });
      if (resp.ok) {
        document.getElementById('note-content').value = '';
        await openNotesModal(id);
        await loadClients();
        showToast('Nota agregada');
      }
    });

    async function logout() {
      await fetch('/api/auth/logout', { method: 'POST', headers: headers() }).catch(() => {});
      localStorage.removeItem('crm_token');
      localStorage.removeItem('crm_user');
      window.location.href = '/login' + (uiVersion === 'v2' ? '?ui_version=v2' : '');
    }

    Promise.all([loadStats(), loadClients()]);
  </script>
</body>
</html>`;
}
