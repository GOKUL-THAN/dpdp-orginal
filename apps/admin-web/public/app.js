const tenantInput = document.querySelector('#tenant-id');
const organisationList = document.querySelector('#organisation-list');
const organisationForm = document.querySelector('#organisation-form');
const organisationCount = document.querySelector('#organisation-count');
const toast = document.querySelector('#toast');
const sidebar = document.querySelector('#sidebar');

const viewLabels = {
  overview: 'Compliance Overview',
  organisations: 'Organisations',
  sources: 'Data Sources',
  inventory: 'Data Inventory',
  classification: 'Classification',
  processing: 'Processing Activities',
  consent: 'Consent',
  rights: 'Principal Rights',
  retention: 'Retention',
  incidents: 'Incidents',
  audit: 'Audit Evidence',
};

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  window.clearTimeout(showToast.timeout);
  showToast.timeout = window.setTimeout(() => toast.classList.remove('show'), 2800);
}

function setView(viewName) {
  document.querySelectorAll('.view').forEach((view) => view.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach((item) => item.classList.remove('active'));

  const target = document.querySelector(`#view-${viewName}`);
  const navItem = document.querySelector(`.nav-item[data-view="${viewName}"]`);
  if (target) target.classList.add('active');
  if (navItem) navItem.classList.add('active');

  document.querySelector('#page-title').textContent = viewLabels[viewName] || 'Workspace';
  document.querySelector('#breadcrumb-view').textContent = viewLabels[viewName] || 'Workspace';
  sidebar.classList.remove('open');
  window.history.replaceState(null, '', `#${viewName}`);
}

function setCheck(id, state, text) {
  const element = document.querySelector(`#${id}`);
  element.className = `check-status ${state}`;
  element.textContent = text;
}

async function checkReadiness() {
  setCheck('api-check', 'pending', 'Checking');
  setCheck('database-check', 'pending', 'Checking');
  try {
    const [healthResponse, readyResponse] = await Promise.all([
      fetch('/api/v1/health', { cache: 'no-store' }),
      fetch('/api/v1/ready', { cache: 'no-store' }),
    ]);
    const body = await readyResponse.json();
    const apiOnline = healthResponse.ok;
    const databaseOnline = readyResponse.ok && body.database === 'connected';

    document.querySelector('#runtime-status').textContent =
      apiOnline && databaseOnline ? 'Operational' : apiOnline ? 'Degraded' : 'Unavailable';
    document.querySelector('#runtime-detail').textContent =
      apiOnline && databaseOnline
        ? 'API and database are reachable'
        : apiOnline
          ? 'Database dependency unavailable'
          : 'Could not reach the API';
    setCheck('api-check', apiOnline ? 'pass' : 'fail', apiOnline ? 'Operational' : 'Unavailable');
    setCheck(
      'database-check',
      databaseOnline ? 'pass' : 'fail',
      databaseOnline ? 'Connected' : 'Disconnected',
    );

    const statusDot = document.querySelector('#sidebar-status-dot');
    statusDot.className = `status-dot ${apiOnline && databaseOnline ? 'online' : apiOnline ? 'offline' : 'offline'}`;
    document.querySelector('#sidebar-status').textContent =
      apiOnline && databaseOnline ? 'Systems operational' : apiOnline ? 'Database degraded' : 'API unavailable';
  } catch {
    document.querySelector('#runtime-status').textContent = 'Unavailable';
    document.querySelector('#runtime-detail').textContent = 'Could not reach the API';
    setCheck('api-check', 'fail', 'Unavailable');
    setCheck('database-check', 'pending', 'Unknown');
    document.querySelector('#sidebar-status-dot').className = 'status-dot offline';
    document.querySelector('#sidebar-status').textContent = 'API unavailable';
  }
}

function tenantHeaders() {
  const tenantId = tenantInput.value.trim();
  if (!tenantId) throw new Error('Enter a tenant UUID.');
  return {
    'Content-Type': 'application/json',
    'x-tenant-id': tenantId,
  };
}

function createOrganisationRow(organisation) {
  const row = document.createElement('tr');
  const nameCell = document.createElement('td');
  const jurisdictionCell = document.createElement('td');
  const statusCell = document.createElement('td');
  const createdCell = document.createElement('td');
  const status = document.createElement('span');

  nameCell.textContent = organisation.legal_name;
  jurisdictionCell.textContent = organisation.jurisdiction || 'Not configured';
  status.textContent = 'Active';
  status.className = 'entity-status';
  statusCell.append(status);
  createdCell.textContent = organisation.created_at
    ? new Date(organisation.created_at).toLocaleDateString()
    : '—';

  row.append(nameCell, jurisdictionCell, statusCell, createdCell);
  return row;
}

async function loadOrganisations() {
  try {
    const response = await fetch('/api/v1/organisations', {
      headers: tenantHeaders(),
      cache: 'no-store',
    });
    const body = await response.json();
    if (!response.ok) throw new Error(body.message || 'Could not load organisations.');

    organisationList.replaceChildren();
    organisationCount.textContent = String(body.length);
    setCheck('tenant-check', 'pass', 'Tenant validated');
    document.querySelector('#sidebar-tenant').textContent =
      `${tenantInput.value.slice(0, 8)}… tenant`;
    window.localStorage.setItem('dpdp-tenant-id', tenantInput.value.trim());

    if (!body.length) {
      const row = document.createElement('tr');
      const cell = document.createElement('td');
      cell.colSpan = 4;
      cell.className = 'empty-state';
      cell.textContent = 'No organisations found for this tenant.';
      row.append(cell);
      organisationList.append(row);
      return;
    }
    body.forEach((organisation) => organisationList.append(createOrganisationRow(organisation)));
  } catch (error) {
    organisationCount.textContent = '—';
    setCheck('tenant-check', 'fail', 'Tenant required');
    organisationList.replaceChildren();
    const row = document.createElement('tr');
    const cell = document.createElement('td');
    cell.colSpan = 4;
    cell.className = 'empty-state';
    cell.textContent = error.message;
    row.append(cell);
    organisationList.append(row);
  }
}

organisationForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = new FormData(organisationForm);
  try {
    const response = await fetch('/api/v1/organisations', {
      method: 'POST',
      headers: tenantHeaders(),
      body: JSON.stringify({
        legalName: form.get('legalName'),
        jurisdiction: form.get('jurisdiction') || undefined,
      }),
    });
    const body = await response.json();
    if (!response.ok) throw new Error(body.message || 'Could not create organisation.');
    organisationForm.reset();
    showToast('Legal entity added.');
    await loadOrganisations();
  } catch (error) {
    showToast(error.message);
  }
});

document.querySelectorAll('[data-view]').forEach((control) => {
  control.addEventListener('click', () => setView(control.dataset.view));
});

document.querySelectorAll('#refresh-status, #refresh-status-secondary').forEach((button) => {
  button.addEventListener('click', () => {
    checkReadiness();
    showToast('Readiness status refreshed.');
  });
});

document.querySelector('#refresh-organisations').addEventListener('click', loadOrganisations);
document.querySelector('#mobile-menu').addEventListener('click', () => sidebar.classList.toggle('open'));
document.querySelector('#register-source').addEventListener('click', () => {
  showToast('Source registration is available after connector onboarding is configured.');
});
tenantInput.addEventListener('change', loadOrganisations);

const savedTenant = window.localStorage.getItem('dpdp-tenant-id');
if (savedTenant) tenantInput.value = savedTenant;

const initialView = window.location.hash.slice(1);
setView(viewLabels[initialView] ? initialView : 'overview');
checkReadiness();
