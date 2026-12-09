/**
 * PulseCRM Frontend HTML Templates
 * =================================
 * Modern dark-mode CRM UI supporting:
 *   - /login : Login + Agent Registration with inline validation
 *   - /app   : Full Client CRM (KPIs, Search/Filter, Create/Edit Modal,
 *              Client Detail + Activity Notes Timeline, Delete, Logout)
 *   - ?ui_version=v2 : Simulates a realistic frontend refactor where
 *              data-testid and #id attributes are renamed, enabling live
 *              Self-Healing Locator Engine verification.
 */

export function renderLoginPage(uiVersion: 'v1' | 'v2' = 'v1'): string {
  const isV2 = uiVersion === 'v2';
  const emailId = isV2 ? 'auth-user-email-v2' : 'login-email';
  const emailTestId = isV2 ? 'input-user-email-v2' : 'login-email-input';
  const passId = isV2 ? 'auth-user-secret-v2' : 'login-password';
  const passTestId = isV2 ? 'input-user-secret-v2' : 'login-password-input';
  const btnId = isV2 ? 'auth-submit-cta-v2' : 'btn-login';
  const btnTestId = isV2 ? 'cta-signin-v2' : 'login-submit-btn';

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>PulseCRM — Acceso</title>
  <style>
    * { box-sizing: border-box; }
    body { font-family: system-ui, -apple-system, sans-serif; background: radial-gradient(circle at top, #111c36, #070b14); color: #e2e8f0; min-height: 100vh; margin: 0; display: flex; align-items: center; justify-content: center; padding: 20px; }
    .card { background: rgba(15, 23, 42, 0.92); border: 1px solid #1e293b; border-radius: 18px; padding: 34px; width: 100%; max-width: 420px; box-shadow: 0 24px 60px rgba(0,0,0,0.55); }
    .brand { display: flex; align-items: center; justify-content: space-between; margin-bottom: 18px; }
    .brand h1 { margin: 0; font-size: 24px; color: #10b981; letter-spacing: -0.02em; }
    .ver { font-size: 11px; padding: 3px 9px; border-radius: 999px; background: ${isV2 ? 'rgba(168,85,247,0.2)' : 'rgba(16,185,129,0.15)'}; color: ${isV2 ? '#d8b4fe' : '#6ee7b7'}; border: 1px solid ${isV2 ? 'rgba(168,85,247,0.4)' : 'rgba(16,185,129,0.3)'}; font-family: monospace; }
    .tabs { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 22px; background: #0b1120; padding: 4px; border-radius: 12px; }
    .tab { padding: 9px; border: none; border-radius: 9px; background: transparent; color: #94a3b8; font-weight: 600; cursor: pointer; font-size: 13px; }
    .tab.active { background: #1e293b; color: #fff; }
    label { display: block; font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em; color: #94a3b8; margin-bottom: 6px; font-weight: 600; }
    input { width: 100%; padding: 11px 13px; border-radius: 10px; border: 1px solid #334155; background: #0b1120; color: #fff; font-size: 14px; margin-bottom: 15px; }
    input:focus { outline: 2px solid #10b981; border-color: transparent; }
    .btn-primary { width: 100%; padding: 12px; border: none; border-radius: 10px; background: #10b981; color: #052e16; font-weight: 700; font-size: 14px; cursor: pointer; }
    .btn-primary:hover { background: #34d399; }
    .alert { display: none; margin-top: 14px; padding: 11px 13px; border-radius: 10px; font-size: 13px; }
    .alert-err { background: rgba(244,63,94,0.15); border: 1px solid rgba(244,63,94,0.35); color: #fda4af; }
    .alert-ok { background: rgba(16,185,129,0.15); border: 1px solid rgba(16,185,129,0.35); color: #6ee7b7; }
    .hint { margin-top: 18px; padding-top: 14px; border-top: 1px solid #1e293b; font-size: 12px; color: #64748b; text-align: center; }
    .hidden { display: none; }
  </style>
</head>
<body>
  <div class="card">
    <div class="brand">
      <h1>PulseCRM</h1>
      <span class="ver">UI ${uiVersion.toUpperCase()}</span>
    </div>

    <div class="tabs">
      <button type="button" id="tab-login" class="tab active" onclick="switchAuthTab('login')">Iniciar Sesión</button>
      <button type="button" id="tab-register" class="tab" onclick="switchAuthTab('register')">Crear Cuenta</button>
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

    <div class="hint">
      Demo Admin: <code>admin@pulsecrm.io</code> / <code>Admin123!</code>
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
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>PulseCRM — Gestión de Clientes</title>
  <style>
    * { box-sizing: border-box; }
    body { font-family: system-ui, -apple-system, sans-serif; background: #070b14; color: #e2e8f0; margin: 0; }
    header { background: #0f172a; border-bottom: 1px solid #1e293b; padding: 14px 28px; display: flex; justify-content: space-between; align-items: center; }
    .brand { display: flex; align-items: center; gap: 12px; }
    .brand h1 { margin: 0; font-size: 20px; color: #10b981; }
    .ver { font-size: 11px; padding: 3px 9px; border-radius: 999px; background: ${isV2 ? 'rgba(168,85,247,0.2)' : 'rgba(16,185,129,0.15)'}; color: ${isV2 ? '#d8b4fe' : '#6ee7b7'}; border: 1px solid ${isV2 ? 'rgba(168,85,247,0.4)' : 'rgba(16,185,129,0.3)'}; font-family: monospace; }
    .user-box { display: flex; align-items: center; gap: 14px; font-size: 13px; color: #cbd5e1; }
    main { max-width: 1220px; margin: 28px auto; padding: 0 22px; }
    .kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 16px; margin-bottom: 24px; }
    .kpi { background: #111827; border: 1px solid #1e293b; border-radius: 14px; padding: 18px 20px; }
    .kpi small { color: #94a3b8; font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em; display: block; }
    .kpi strong { font-size: 26px; color: #fff; margin-top: 6px; display: block; }
    .toolbar { display: flex; flex-wrap: wrap; gap: 12px; justify-content: space-between; align-items: center; margin-bottom: 18px; }
    .filters { display: flex; gap: 10px; flex: 1; min-width: 280px; }
    input, select, textarea { background: #0f172a; border: 1px solid #334155; color: #fff; border-radius: 10px; padding: 10px 12px; font-size: 13px; }
    input:focus, select:focus, textarea:focus { outline: 2px solid #10b981; border-color: transparent; }
    .btn { padding: 10px 16px; border-radius: 10px; border: none; font-weight: 600; font-size: 13px; cursor: pointer; }
    .btn-primary { background: #10b981; color: #052e16; }
    .btn-primary:hover { background: #34d399; }
    .btn-ghost { background: #1e293b; color: #e2e8f0; border: 1px solid #334155; }
    .btn-ghost:hover { background: #334155; }
    .btn-danger { background: rgba(244,63,94,0.18); color: #fda4af; border: 1px solid rgba(244,63,94,0.35); padding: 6px 10px; font-size: 12px; }
    .btn-sm { padding: 6px 10px; font-size: 12px; }
    .table-wrap { background: #111827; border: 1px solid #1e293b; border-radius: 14px; overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th, td { padding: 12px 14px; border-bottom: 1px solid #1e293b; text-align: left; }
    th { background: #0f172a; color: #94a3b8; font-size: 11px; text-transform: uppercase; letter-spacing: 0.04em; }
    .badge { padding: 3px 10px; border-radius: 999px; font-size: 11px; font-weight: 700; text-transform: uppercase; }
    .st-vip { background: rgba(168,85,247,0.2); color: #d8b4fe; }
    .st-active { background: rgba(16,185,129,0.2); color: #6ee7b7; }
    .st-lead { background: rgba(56,189,248,0.2); color: #7dd3fc; }
    .st-inactive { background: rgba(148,163,184,0.2); color: #cbd5e1; }
    .modal-bg { display: none; position: fixed; inset: 0; background: rgba(2,6,23,0.82); backdrop-filter: blur(4px); z-index: 100; align-items: center; justify-content: center; padding: 20px; }
    .modal-bg.open { display: flex; }
    .modal { background: #111827; border: 1px solid #334155; border-radius: 16px; width: 100%; max-width: 540px; padding: 24px; max-height: 90vh; overflow-y: auto; }
    .modal h2 { margin: 0 0 16px; font-size: 18px; color: #fff; }
    .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .field { margin-bottom: 12px; }
    .field label { display: block; font-size: 11px; color: #94a3b8; margin-bottom: 5px; text-transform: uppercase; }
    .field input, .field select, .field textarea { width: 100%; }
    .modal-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 16px; }
    .note-item { background: #0f172a; border: 1px solid #1e293b; border-radius: 10px; padding: 10px 12px; margin-bottom: 8px; font-size: 13px; }
    .toast { display: none; position: fixed; bottom: 20px; right: 20px; background: #10b981; color: #052e16; font-weight: 700; padding: 12px 18px; border-radius: 10px; z-index: 200; }
    .err-inline { display: none; color: #fda4af; background: rgba(244,63,94,0.15); border: 1px solid rgba(244,63,94,0.3); padding: 9px 12px; border-radius: 8px; font-size: 12px; margin-bottom: 12px; }
    .avatar { width: 34px; height: 34px; border-radius: 50%; object-fit: cover; border: 1px solid #334155; background: #1e293b; display: inline-flex; align-items: center; justify-content: center; font-weight: 700; font-size: 12px; color: #6ee7b7; flex-shrink: 0; }
    .client-cell { display: flex; align-items: center; gap: 10px; }
    .view-tabs { display: inline-flex; gap: 6px; background: #0f172a; padding: 4px; border-radius: 12px; border: 1px solid #1e293b; margin-bottom: 16px; }
    .view-tab { padding: 7px 14px; border-radius: 9px; border: none; background: transparent; color: #94a3b8; font-weight: 600; font-size: 12px; cursor: pointer; }
    .view-tab.active { background: #1e293b; color: #10b981; }
    .kanban-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 14px; }
    .kanban-col { background: #111827; border: 1px solid #1e293b; border-radius: 14px; padding: 14px; min-height: 260px; }
    .kanban-col h3 { margin: 0 0 12px; font-size: 13px; text-transform: uppercase; letter-spacing: 0.05em; display: flex; justify-content: space-between; color: #cbd5e1; }
    .kanban-card { background: #0f172a; border: 1px solid #1e293b; border-radius: 10px; padding: 12px; margin-bottom: 10px; }
    .gallery { display: flex; flex-wrap: wrap; gap: 10px; margin: 10px 0 14px; }
    .gallery img { width: 76px; height: 76px; object-fit: cover; border-radius: 8px; border: 1px solid #334155; cursor: pointer; }
    .upload-box { background: #0f172a; border: 1px dashed #334155; border-radius: 10px; padding: 12px; margin-bottom: 14px; font-size: 12px; }
    .hidden { display: none !important; }
  </style>
</head>
<body>
  <header>
    <div class="brand">
      <h1>PulseCRM</h1>
      <span class="ver">SQLite • UI ${uiVersion.toUpperCase()}</span>
    </div>
    <div class="user-box">
      <span id="header-user" data-testid="header-user-name">Cargando...</span>
      <a href="/openapi.json" target="_blank" class="btn btn-ghost btn-sm" style="text-decoration:none">OpenAPI ↗</a>
      <button id="${logoutBtnId}" data-testid="${logoutTestId}" class="btn btn-ghost btn-sm" aria-label="Cerrar Sesión" onclick="logout()">Cerrar Sesión</button>
    </div>
  </header>

  <main>
    <!-- KPI CARDS -->
    <div class="kpis">
      <div class="kpi"><small>Total Clientes</small><strong id="kpi-total" data-testid="kpi-total">0</strong></div>
      <div class="kpi"><small>Activos & VIP</small><strong id="kpi-active" data-testid="kpi-active" style="color:#10b981">0</strong></div>
      <div class="kpi"><small>Pipeline Total</small><strong id="kpi-pipeline" data-testid="kpi-pipeline">$0</strong></div>
      <div class="kpi"><small>Imágenes Adjuntas</small><strong id="kpi-attachments" data-testid="kpi-attachments" style="color:#38bdf8">0</strong></div>
    </div>

    <!-- VIEW SWITCHER -->
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px">
      <div class="view-tabs">
        <button type="button" id="vtab-table" class="view-tab active" onclick="switchView('table')">📋 Tabla</button>
        <button type="button" id="vtab-kanban" class="view-tab" onclick="switchView('kanban')">📊 Pipeline Kanban</button>
        <button type="button" id="vtab-audit" class="view-tab" onclick="switchView('audit')">📜 Auditoría SQLite</button>
      </div>
      <button type="button" class="btn btn-ghost btn-sm" data-testid="btn-export-csv" onclick="exportCsv()">⬇️ Exportar CSV</button>
    </div>

    <!-- TOOLBAR -->
    <div id="clients-toolbar" class="toolbar">
      <div class="filters">
        <input id="${searchId}" data-testid="${searchTestId}" type="search" placeholder="Buscar cliente, empresa o correo..." aria-label="Buscar clientes" style="flex:1" oninput="loadClients()" />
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
      <button id="${newBtnId}" data-testid="${newBtnTestId}" class="btn btn-primary" aria-label="Nuevo Cliente" onclick="openClientModal()">+ Nuevo Cliente</button>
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
          <tr><td colspan="6" style="text-align:center;color:#64748b;padding:28px">Cargando clientes...</td></tr>
        </tbody>
      </table>
    </div>

    <!-- VIEW 2: KANBAN PIPELINE -->
    <div id="view-kanban" class="kanban-grid hidden" data-testid="kanban-board"></div>

    <!-- VIEW 3: AUDIT LOGS -->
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
          <tr><td colspan="4" style="text-align:center;color:#64748b;padding:24px">Cargando auditoría...</td></tr>
        </tbody>
      </table>
    </div>
  </main>

  <!-- CREATE / EDIT CLIENT MODAL -->
  <div id="client-modal" class="modal-bg">
    <div class="modal">
      <h2 id="modal-client-title">Registrar Nuevo Cliente</h2>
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

  <!-- CLIENT DETAIL, MEDIA & NOTES MODAL -->
  <div id="notes-modal" class="modal-bg">
    <div class="modal" style="max-width:620px">
      <h2 id="notes-client-title">Detalle, Imágenes y Notas</h2>

      <div class="upload-box">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap">
          <div style="display:flex;align-items:center;gap:10px">
            <img id="detail-avatar-img" class="avatar" style="width:46px;height:46px;display:none" alt="Avatar cliente" />
            <div>
              <strong style="color:#fff">Foto de Perfil / Avatar</strong>
              <div style="color:#64748b;font-size:11px">PNG, JPEG o WebP (máx. 2MB)</div>
            </div>
          </div>
          <label class="btn btn-ghost btn-sm" style="cursor:pointer;margin:0">
            📷 Subir Avatar
            <input type="file" id="avatar-file-input" data-testid="avatar-file-input" accept="image/png,image/jpeg,image/webp" style="display:none" onchange="uploadClientImage('avatar', this)" />
          </label>
        </div>
      </div>

      <div class="upload-box">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:8px">
          <strong style="color:#fff">🖼️ Galería de Imágenes / Comprobantes</strong>
          <label class="btn btn-ghost btn-sm" style="cursor:pointer;margin:0">
            ➕ Adjuntar Imagen
            <input type="file" id="attachment-file-input" data-testid="attachment-file-input" accept="image/png,image/jpeg,image/webp" style="display:none" onchange="uploadClientImage('attachment', this)" />
          </label>
        </div>
        <div id="attachments-gallery" class="gallery" data-testid="attachments-gallery"></div>
      </div>

      <div id="notes-list" style="margin-bottom:14px"></div>
      <form id="note-form" novalidate>
        <input type="hidden" id="note-client-id" />
        <div class="grid2">
          <div class="field">
            <label for="note-type">Tipo de Actividad</label>
            <select id="note-type" data-testid="note-type-select">
              <option value="note">Nota</option>
              <option value="call">Llamada</option>
              <option value="email">Email</option>
              <option value="meeting">Reunión</option>
            </select>
          </div>
          <div class="field">
            <label for="note-content">Detalle *</label>
            <input id="note-content" data-testid="note-content-input" type="text" placeholder="Resumen de la interacción..." />
          </div>
        </div>
        <div class="modal-actions">
          <button type="button" class="btn btn-ghost" onclick="closeNotesModal()">Cerrar</button>
          <button type="submit" id="btn-add-note" data-testid="btn-add-note" class="btn btn-primary">Agregar Nota</button>
        </div>
      </form>
    </div>
  </div>

  <div id="toast" class="toast"></div>

  <script>
    const uiVersion = '${uiVersion}';
    const token = localStorage.getItem('crm_token');
    if (!token) window.location.href = '/login' + (uiVersion === 'v2' ? '?ui_version=v2' : '');

    const user = JSON.parse(localStorage.getItem('crm_user') || '{}');
    document.getElementById('header-user').textContent = (user.name || 'Usuario') + ' (' + (user.role || 'agent') + ')';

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

    function initials(name) {
      return (name || '?').split(' ').slice(0, 2).map(w => w[0] || '').join('').toUpperCase();
    }

    function switchView(view) {
      currentView = view;
      ['table', 'kanban', 'audit'].forEach(v => {
        document.getElementById('view-' + v).classList.toggle('hidden', v !== view);
        document.getElementById('vtab-' + v).classList.toggle('active', v === view);
      });
      document.getElementById('clients-toolbar').classList.toggle('hidden', view === 'audit');
      if (view === 'audit') loadAuditLogs();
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
      const tbody = document.getElementById('clients-tbody');
      if (cachedClients.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:#64748b;padding:28px">No se encontraron clientes.</td></tr>';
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
          <td><div>\${c.company}</div><small style="color:#94a3b8">\${c.industry}</small></td>
          <td><div>\${c.email}</div><small style="color:#94a3b8">\${c.phone || '-'}</small></td>
          <td><span class="badge st-\${c.status}">\${c.status}</span></td>
          <td style="font-family:monospace;font-weight:700">\${fmtUsd(c.dealValue)}</td>
          <td style="text-align:right;white-space:nowrap">
            <button class="btn btn-ghost btn-sm" data-testid="btn-notes-\${c.id}" onclick="openNotesModal(\${c.id})">📝 Notas (\${c.notes.length}) / 🖼️ (\${(c.attachments||[]).length})</button>
            <button class="btn btn-ghost btn-sm" data-testid="btn-edit-\${c.id}" onclick="editClient(\${c.id})">✏️</button>
            <button class="btn btn-danger" data-testid="btn-delete-\${c.id}" onclick="deleteClient(\${c.id})">🗑️</button>
          </td>
        </tr>
      \`).join('');
      renderKanban();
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
              <div class="kanban-card" data-kanban-client="\${c.id}">
                <div class="client-cell" style="margin-bottom:8px">
                  \${c.avatarUrl ? \`<img class="avatar" src="\${c.avatarUrl}" alt="\${c.name}" />\` : \`<span class="avatar">\${initials(c.name)}</span>\`}
                  <div>
                    <div style="font-weight:700;font-size:13px">\${c.name}</div>
                    <div style="font-size:11px;color:#94a3b8">\${c.company}</div>
                  </div>
                </div>
                <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px">
                  <strong style="color:#10b981;font-family:monospace">\${fmtUsd(c.dealValue)}</strong>
                  <select onchange="moveClientStage(\${c.id}, this.value)" style="padding:4px 6px;font-size:11px">
                    <option value="lead" \${c.status==='lead'?'selected':''}>Lead</option>
                    <option value="active" \${c.status==='active'?'selected':''}>Active</option>
                    <option value="vip" \${c.status==='vip'?'selected':''}>VIP</option>
                    <option value="inactive" \${c.status==='inactive'?'selected':''}>Inactive</option>
                  </select>
                </div>
              </div>
            \`).join('')
          : '<div style="color:#475569;font-size:12px;text-align:center;padding:18px">Sin clientes</div>';
        return \`<div class="kanban-col"><h3>\${col.title}<span>\${items.length}</span></h3>\${cards}</div>\`;
      }).join('');
    }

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
          <td style="font-family:monospace;font-size:11px;color:#94a3b8">\${a.createdAt}</td>
          <td>\${a.userEmail}</td>
          <td><span class="badge st-lead">\${a.action}</span></td>
          <td>\${a.detail}</td>
        </tr>
      \`).join('');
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
        : '<span style="color:#64748b;font-size:12px">Sin imágenes adjuntas todavía.</span>';

      const list = document.getElementById('notes-list');
      list.innerHTML = c.notes.length
        ? c.notes.map(n => \`<div class="note-item"><strong style="color:#10b981">[\${n.type.toUpperCase()}]</strong> \${n.content} <div style="font-size:11px;color:#64748b;margin-top:4px">Por \${n.author}</div></div>\`).join('')
        : '<div style="color:#64748b;font-size:13px">Aún no hay notas registradas.</div>';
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
