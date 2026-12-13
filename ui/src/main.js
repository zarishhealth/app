import './style.css';

const app = document.querySelector('#app');
const state = { apiOrigin: localStorage.getItem('zarish.apiOrigin') || 'http://127.0.0.1:8080', token: localStorage.getItem('zarish.token') || '' };

function uuidv7() {
  const timestamp = BigInt(Date.now());
  const timeHex = timestamp.toString(16).padStart(12, '0');
  const random = crypto.getRandomValues(new Uint8Array(10));
  const randomHex = [...random].map((value) => value.toString(16).padStart(2, '0')).join('');
  return `${timeHex.slice(0, 8)}-${timeHex.slice(8)}-7${randomHex.slice(0, 3)}-${(8 + (parseInt(randomHex.slice(3, 4), 16) % 4).toString(16))}${randomHex.slice(4, 7)}-${randomHex.slice(7, 19)}`;
}

function render() {
  app.innerHTML = `
    <section class="shell">
      <header><p class="eyebrow">ZARISHHEALTH</p><h1>Patient workspace</h1><p class="muted">Synthetic data only · modular API client</p></header>
      <section class="panel settings"><h2>Connection</h2><label>API origin<input id="apiOrigin" value="${state.apiOrigin}" /></label><label>Bearer token<input id="token" type="password" value="${state.token}" placeholder="Use a configured token; never commit it" /></label><button id="save">Save connection</button><span id="connectionStatus" role="status"></span></section>
      <section class="grid"><form class="panel" id="registration"><h2>Register synthetic patient</h2><label>Display name<input name="displayName" value="SYNTHETIC-PATIENT-0001" pattern="SYNTHETIC-[A-Z0-9-]+" required /></label><label>MRN<input name="mrn" value="SYN-MRN-0001" required /></label><label>Site code<input name="siteCode" value="SYNTHETIC-SITE-001" required /></label><button>Register</button><p id="registrationStatus" role="status"></p></form><section class="panel"><h2>Search and read back</h2><form id="search"><label>Search display name<input name="query" placeholder="SYNTHETIC-PATIENT" /></label><button>Search</button></form><div id="results" aria-live="polite"></div></section></section>
    </section>`;
  document.querySelector('#save').addEventListener('click', () => { state.apiOrigin = document.querySelector('#apiOrigin').value.replace(/\/$/, ''); state.token = document.querySelector('#token').value; localStorage.setItem('zarish.apiOrigin', state.apiOrigin); localStorage.setItem('zarish.token', state.token); document.querySelector('#connectionStatus').textContent = 'Saved locally'; });
  document.querySelector('#registration').addEventListener('submit', registerPatient);
  document.querySelector('#search').addEventListener('submit', searchPatients);
}

function headers(extra = {}) { return { authorization: `Bearer ${state.token}`, 'content-type': 'application/json', ...extra }; }
async function request(path, options = {}) { const response = await fetch(`${state.apiOrigin}${path}`, { ...options, headers: headers(options.headers) }); const payload = await response.json().catch(() => ({})); if (!response.ok) throw new Error(payload.detail || `Request failed (${response.status})`); return payload; }

async function registerPatient(event) { event.preventDefault(); const form = new FormData(event.currentTarget); const status = document.querySelector('#registrationStatus'); status.textContent = 'Registering…'; try { const record = await request('/api/v1/patients', { method: 'POST', headers: { 'idempotency-key': crypto.randomUUID() }, body: JSON.stringify({ patientId: uuidv7(), identifiers: [{ system: 'https://zarishhealth.github.io/fhir/sid/synthetic-mrn', value: form.get('mrn'), type: 'mrn' }], displayName: form.get('displayName'), origin: 'synthetic-demo', registrationCategory: 'synthetic-registration', siteCode: form.get('siteCode') }) }); status.textContent = `Registered ${record.patientId}`; } catch (error) { status.textContent = error.message; } }
async function searchPatients(event) { event.preventDefault(); const query = new URLSearchParams({ query: new FormData(event.currentTarget).get('query') }); const results = document.querySelector('#results'); results.textContent = 'Searching…'; try { const page = await request(`/api/v1/patients?${query}`); results.innerHTML = page.items.length ? page.items.map((patient) => `<article><strong>${patient.displayName}</strong><span>${patient.patientId}</span><span>${patient.siteCode}</span></article>`).join('') : '<p class="muted">No synthetic patients found.</p>'; } catch (error) { results.textContent = error.message; } }

render();
