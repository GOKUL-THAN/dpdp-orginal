const tenantInput = document.querySelector('#tenant-id');
const statusElement = document.querySelector('#api-status');
const detailElement = document.querySelector('#api-detail');
const databaseStatus = document.querySelector('#database-status');
const organisationList = document.querySelector('#organisation-list');
const organisationForm = document.querySelector('#organisation-form');

async function checkReadiness() {
  try {
    const response = await fetch('/api/v1/ready');
    const body = await response.json();
    statusElement.textContent = response.ok ? 'Operational' : 'Unavailable';
    detailElement.textContent = response.ok ? 'API is accepting requests' : body.database;
    databaseStatus.textContent = body.database === 'connected' ? 'Connected' : 'Disconnected';
  } catch {
    statusElement.textContent = 'Unavailable';
    detailElement.textContent = 'Could not reach the API';
    databaseStatus.textContent = 'Unknown';
  }
}

function tenantHeaders() {
  const tenantId = tenantInput.value.trim();
  if (!tenantId) throw new Error('Enter a tenant UUID');
  return {
    'Content-Type': 'application/json',
    'x-tenant-id': tenantId,
  };
}

async function loadOrganisations() {
  try {
    const response = await fetch('/api/v1/organisations', { headers: tenantHeaders() });
    if (!response.ok) throw new Error((await response.json()).message || 'Request failed');
    const organisations = await response.json();
    organisationList.replaceChildren();
    if (!organisations.length) {
      organisationList.innerHTML = '<p class="muted">No organisations found.</p>';
      return;
    }
    organisations.forEach((organisation) => {
      const row = document.createElement('div');
      row.className = 'entity';
      row.innerHTML = `<strong>${organisation.legal_name}</strong><span>${organisation.jurisdiction || 'No jurisdiction'}</span>`;
      organisationList.append(row);
    });
  } catch (error) {
    organisationList.textContent = error.message;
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
    if (!response.ok) throw new Error((await response.json()).message || 'Could not create organisation');
    organisationForm.reset();
    await loadOrganisations();
  } catch (error) {
    organisationList.textContent = error.message;
  }
});

document.querySelector('#refresh-organisations').addEventListener('click', loadOrganisations);
tenantInput.addEventListener('change', loadOrganisations);
checkReadiness();
