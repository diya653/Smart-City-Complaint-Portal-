// =============================================
//   SMART PORTAL – app.js
//   All data, rendering, and interaction logic
// =============================================

// ---- SAMPLE DATA ----
const COMPLAINT_IMAGES = [
  'images/pudhole.png',
  'images/overflowing dustbin.png',
  'images/broken light.png',
  'images/damaged road.png'
];

const CAT_ICONS = {
  'Pothole / Road Damage': 'fa-road',
  'Garbage / Waste': 'fa-trash',
  'Broken Street Light': 'fa-lightbulb',
  'Water Supply Issue': 'fa-droplet',
  'Sewage / Drainage': 'fa-water',
  'Other': 'fa-circle-exclamation',
};

const STATUSES = ['Submitted', 'Under Review', 'In Progress', 'Resolved'];

const STATUS_BADGE = {
  'Submitted':   'badge-submitted',
  'Under Review':'badge-review',
  'In Progress': 'badge-progress',
  'Resolved':    'badge-resolved',
};

// ---- LOAD / SAVE complaints ----
function loadComplaints() {
  const stored = localStorage.getItem('sp_complaints');
  if (stored) return JSON.parse(stored);
  // Default sample data
  const defaults = [
    { id: 1, title: 'Large Pothole on Main Street', category: 'Pothole / Road Damage', location: 'Near DY Patil College, Akurdi', status: 'In Progress', votes: 124, date: '2026-03-01', name: 'Ravi S.', img: COMPLAINT_IMAGES[0], desc: 'A large pothole has formed causing damage to vehicles.' },
    { id: 2, title: 'Overflowing Garbage Bins', category: 'Garbage / Waste', location: 'Near DMart, Pimpri', status: 'Under Review', votes: 87, date: '2026-03-03', name: 'Priya M.', img: COMPLAINT_IMAGES[1], desc: 'Garbage bins overflowing for 3 days near DMart entrance.' },
    { id: 3, title: 'Street Light Not Working', category: 'Broken Street Light', location: 'Sector 12, Chinchwad', status: 'Submitted', votes: 203, date: '2026-02-28', name: 'Ankit P.', img: COMPLAINT_IMAGES[2], desc: 'Street light on corner has been broken for 2 weeks.' },
    { id: 4, title: 'Road Damage Near School', category: 'Pothole / Road Damage', location: 'Bhosari, Pune', status: 'Resolved', votes: 98, date: '2026-02-20', name: 'Sneha K.', img: COMPLAINT_IMAGES[3], desc: 'Road is badly damaged near the school entrance.' },
    { id: 5, title: 'Water Supply Disruption', category: 'Water Supply Issue', location: 'Nigdi, Pune', status: 'In Progress', votes: 55, date: '2026-03-05', name: 'Mohit D.', img: null, desc: 'No water supply since 2 days in Sector 8.' },
    { id: 6, title: 'Blocked Drainage', category: 'Sewage / Drainage', location: 'Akurdi, Pune', status: 'Under Review', votes: 42, date: '2026-03-07', name: 'Kavita R.', img: null, desc: 'Drainage is completely blocked causing flooding during rain.' },
  ];
  localStorage.setItem('sp_complaints', JSON.stringify(defaults));
  return defaults;
}

function saveComplaints(data) {
  localStorage.setItem('sp_complaints', JSON.stringify(data));
}

function getVoted() {
  const v = localStorage.getItem('sp_voted');
  return v ? JSON.parse(v) : [];
}

function setVoted(arr) {
  localStorage.setItem('sp_voted', JSON.stringify(arr));
}

// ---- STATUS STEP INDEX ----
function stepIndex(status) { return STATUSES.indexOf(status); }

// ---- BADGE HTML ----
function badgeHtml(status) {
  return `<span class="badge ${STATUS_BADGE[status] || 'badge-submitted'}">${status}</span>`;
}

// ---- RENDER RECENT COMPLAINTS (home) ----
function renderRecentComplaints(containerId, count) {
  const container = document.getElementById(containerId);
  if (!container) return;
  const complaints = loadComplaints().sort((a,b) => b.votes - a.votes).slice(0, count);
  container.innerHTML = complaints.map(c => cardHtml(c)).join('');
}

function cardHtml(c) {
  const imgPart = c.img
    ? `<div class="card-img"><img src="${c.img}" alt="${c.title}" loading="lazy"/></div>`
    : `<div class="card-img-placeholder"><i class="fa-solid ${CAT_ICONS[c.category] || 'fa-circle-exclamation'}"></i></div>`;

  const voted = getVoted().includes(c.id);
  return `
    <div class="complaint-card">
      ${imgPart}
      <div class="card-body">
        <div class="card-top">
          <span class="card-title">${c.title}</span>
          ${badgeHtml(c.status)}
        </div>
        <div class="card-location"><i class="fa-solid fa-location-dot"></i>${c.location}</div>
        <div class="card-actions">
          <button class="vote-btn ${voted?'voted':''}" onclick="voteCard(${c.id}, this)">
            <i class="fa-solid fa-thumbs-up"></i> <span class="vote-count">${c.votes}</span> votes
          </button>
          <small style="color:var(--text-muted);font-size:.78rem">${c.date}</small>
        </div>
      </div>
    </div>`;
}

// ---- RENDER STATS OVERVIEW (home sidebar) ----
function renderStatsOverview(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;
  const complaints = loadComplaints();
  const total = complaints.length;
  const inProgress = complaints.filter(c => c.status === 'In Progress').length;
  const resolved = complaints.filter(c => c.status === 'Resolved').length;
  const topPriority = complaints.filter(c => c.status !== 'Resolved').sort((a,b) => b.votes - a.votes)[0];

  const stats = [
    { icon: 'fa-file-lines', cls: 'blue', label: 'Total Complaints', value: total },
    { icon: 'fa-clock', cls: 'orange', label: 'In Progress', value: inProgress },
    { icon: 'fa-circle-check', cls: 'green', label: 'Resolved', value: resolved },
    { icon: 'fa-triangle-exclamation', cls: 'red', label: 'Top Priority Votes', value: topPriority ? topPriority.votes : 0 },
  ];

  container.innerHTML = stats.map(s => `
    <div class="stat-card">
      <div class="stat-icon ${s.cls}"><i class="fa-solid ${s.icon}"></i></div>
      <div class="stat-info">
        <div class="stat-label">${s.label}</div>
        <div class="stat-value">${s.value}</div>
      </div>
    </div>`).join('');
}

// ---- RENDER COMPLAINTS LIST (my complaints) ----
function renderComplaintsList(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;
  const complaints = loadComplaints();
  displayFiltered(complaints);
}

function displayFiltered(complaints) {
  const container = document.getElementById('complaintsList');
  const noResults = document.getElementById('noResults');
  if (!container) return;
  if (!complaints.length) {
    container.innerHTML = '';
    if (noResults) noResults.style.display = 'block';
    return;
  }
  if (noResults) noResults.style.display = 'none';
  container.innerHTML = complaints.map(c => listCardHtml(c)).join('');
}

function listCardHtml(c) {
  const si = stepIndex(c.status);
  const dots = STATUSES.map((_,i) => `<div class="track-step ${i<=si?'done':''}"></div>`).join('');
  return `
    <div class="list-card" onclick="openModal(${c.id})">
      <div class="list-icon"><i class="fa-solid ${CAT_ICONS[c.category] || 'fa-circle-exclamation'}"></i></div>
      <div class="list-info">
        <div class="list-title">${c.title}</div>
        <div class="list-meta">
          <span><i class="fa-solid fa-location-dot"></i>${c.location}</span>
          <span><i class="fa-solid fa-tag"></i>${c.category}</span>
          <span><i class="fa-solid fa-calendar"></i>${c.date}</span>
        </div>
      </div>
      <div class="list-right">
        ${badgeHtml(c.status)}
        <div class="status-track">${dots}</div>
        <small style="color:var(--text-muted);font-size:.78rem"><i class="fa-solid fa-thumbs-up"></i> ${c.votes}</small>
      </div>
    </div>`;
}

function filterComplaints() {
  const search = (document.getElementById('searchInput')?.value || '').toLowerCase();
  const status = document.getElementById('statusFilter')?.value || '';
  const cat    = document.getElementById('catFilter')?.value || '';
  let complaints = loadComplaints();
  if (search) complaints = complaints.filter(c => c.title.toLowerCase().includes(search) || c.location.toLowerCase().includes(search));
  if (status) complaints = complaints.filter(c => c.status === status);
  if (cat)    complaints = complaints.filter(c => c.category === cat);
  displayFiltered(complaints);
}

// ---- MODAL ----
function openModal(id) {
  const c = loadComplaints().find(x => x.id === id);
  if (!c) return;
  const si = stepIndex(c.status);
  const steps = STATUSES.map((s, i) => `
    <div class="progress-step">
      <div class="step-dot ${i < si ? 'done' : i === si ? 'active' : ''}">
        ${i < si ? '<i class="fa-solid fa-check"></i>' : i+1}
      </div>
      <div class="step-info">
        <div class="step-label">${s}</div>
        ${i <= si ? `<div class="step-date">${c.date}</div>` : '<div class="step-date">Pending</div>'}
      </div>
    </div>`).join('');

  document.getElementById('modalContent').innerHTML = `
    <h2 style="font-size:1.2rem;margin-bottom:.4rem">${c.title}</h2>
    <p style="color:var(--text-muted);font-size:.85rem;margin-bottom:1rem">${c.location} &bull; ${c.category}</p>
    <p style="margin-bottom:1.2rem;font-size:.92rem">${c.desc}</p>
    <h4 style="margin-bottom:.5rem">Status Progress</h4>
    <div class="progress-steps">${steps}</div>
    <div style="display:flex;align-items:center;gap:1rem;margin-top:1rem;padding-top:1rem;border-top:1px solid var(--border)">
      <span style="font-size:.85rem;color:var(--text-muted)">Reported by ${c.name} on ${c.date}</span>
      <span style="margin-left:auto;font-weight:700;color:var(--green)"><i class="fa-solid fa-thumbs-up"></i> ${c.votes} votes</span>
    </div>`;

  document.getElementById('modalOverlay').classList.add('open');
}

function closeModal() {
  document.getElementById('modalOverlay')?.classList.remove('open');
}

// ---- DASHBOARD ----
function renderDashboard() {
  const complaints = loadComplaints();
  const total = complaints.length;
  const byStatus = {};
  const byCat = {};
  STATUSES.forEach(s => byStatus[s] = 0);
  complaints.forEach(c => {
    byStatus[c.status] = (byStatus[c.status] || 0) + 1;
    byCat[c.category] = (byCat[c.category] || 0) + 1;
  });

  // Stat cards
  const statsEl = document.getElementById('dashStats');
  if (statsEl) {
    const stats = [
      { icon: 'fa-file-lines', cls: 'blue', label: 'Total Complaints', value: total },
      { icon: 'fa-clock', cls: 'orange', label: 'In Progress', value: byStatus['In Progress'] || 0 },
      { icon: 'fa-circle-check', cls: 'green', label: 'Resolved', value: byStatus['Resolved'] || 0 },
      { icon: 'fa-eye', cls: 'blue', label: 'Under Review', value: byStatus['Under Review'] || 0 },
      { icon: 'fa-paper-plane', cls: 'red', label: 'Submitted', value: byStatus['Submitted'] || 0 },
      { icon: 'fa-triangle-exclamation', cls: 'red', label: 'Top Priority Votes', value: complaints.sort((a,b)=>b.votes-a.votes)[0]?.votes || 0 },
    ];
    statsEl.innerHTML = stats.map(s => `
      <div class="dash-stat-card">
        <div class="stat-icon ${s.cls}"><i class="fa-solid ${s.icon}"></i></div>
        <div class="stat-info">
          <div class="stat-label">${s.label}</div>
          <div class="stat-value">${s.value}</div>
        </div>
      </div>`).join('');
  }

  // Donut chart
  const donutSvg = document.getElementById('donutSvg');
  const donutLegend = document.getElementById('donutLegend');
  if (donutSvg && donutLegend) {
    const colors = { 'Submitted':'#1a6ef5','Under Review':'#f5a623','In Progress':'#e74c3c','Resolved':'#28a745' };
    const vals = STATUSES.map(s => byStatus[s] || 0);
    const sum = vals.reduce((a,b)=>a+b,0) || 1;
    let offset = 0;
    const cx=100, cy=100, r=70, inner=44;
    let paths = '';
    STATUSES.forEach((s, i) => {
      const pct = vals[i] / sum;
      const angle = pct * 2 * Math.PI;
      if (pct === 0) return;
      const x1 = cx + r * Math.sin(offset);
      const y1 = cy - r * Math.cos(offset);
      offset += angle;
      const x2 = cx + r * Math.sin(offset);
      const y2 = cy - r * Math.cos(offset);
      const large = angle > Math.PI ? 1 : 0;
      // outer arc
      const ox1 = cx + r * Math.sin(offset - angle);
      const oy1 = cy - r * Math.cos(offset - angle);
      const ox2 = cx + r * Math.sin(offset);
      const oy2 = cy - r * Math.cos(offset);
      // inner arc
      const ix1 = cx + inner * Math.sin(offset);
      const iy1 = cy - inner * Math.cos(offset);
      const ix2 = cx + inner * Math.sin(offset - angle);
      const iy2 = cy - inner * Math.cos(offset - angle);
      paths += `<path d="M ${ox1} ${oy1} A ${r} ${r} 0 ${large} 1 ${ox2} ${oy2} L ${ix1} ${iy1} A ${inner} ${inner} 0 ${large} 0 ${ix2} ${iy2} Z" fill="${colors[s]}"/>`;
    });
    paths += `<text x="${cx}" y="${cy}" text-anchor="middle" dominant-baseline="middle" font-size="22" font-weight="700" fill="var(--text)">${total}</text>
              <text x="${cx}" y="${cy+20}" text-anchor="middle" font-size="10" fill="var(--text-muted)">Total</text>`;
    donutSvg.innerHTML = paths;
    donutLegend.innerHTML = STATUSES.map(s => `
      <div class="legend-item">
        <div class="legend-dot" style="background:${colors[s]}"></div>
        <span>${s}: <b>${byStatus[s]||0}</b></span>
      </div>`).join('');
  }

  // Bar chart
  const barChart = document.getElementById('barChart');
  if (barChart) {
    const maxCat = Math.max(...Object.values(byCat), 1);
    barChart.innerHTML = Object.entries(byCat).map(([cat, cnt]) => `
      <div class="bar-row">
        <div class="bar-label">${cat.split('/')[0].trim()}</div>
        <div class="bar-track"><div class="bar-fill" style="width:${(cnt/maxCat*100).toFixed(0)}%"></div></div>
        <div class="bar-count">${cnt}</div>
      </div>`).join('');
  }

  // Priority list
  const priorityList = document.getElementById('priorityList');
  if (priorityList) {
    const top = [...complaints].sort((a,b)=>b.votes-a.votes).slice(0,5);
    priorityList.innerHTML = top.map((c, i) => `
      <div class="priority-item">
        <div class="priority-rank">#${i+1}</div>
        <div class="priority-info">
          <div class="priority-title">${c.title}</div>
          <div class="priority-meta">${c.location} &bull; ${c.category}</div>
        </div>
        ${badgeHtml(c.status)}
        <div class="priority-votes"><i class="fa-solid fa-thumbs-up"></i> ${c.votes}</div>
      </div>`).join('');
  }

  // Table
  const tableBody = document.getElementById('tableBody');
  if (tableBody) {
    const sorted = [...complaints].sort((a,b) => new Date(b.date) - new Date(a.date));
    tableBody.innerHTML = sorted.map((c, i) => `
      <tr>
        <td>${i+1}</td>
        <td>${c.title}</td>
        <td>${c.category}</td>
        <td>${c.location}</td>
        <td>${badgeHtml(c.status)}</td>
        <td><b>${c.votes}</b></td>
        <td>${c.date}</td>
      </tr>`).join('');
  }
}

// ---- VOTE (home page cards) ----
function voteCard(id, btn) {
  event.stopPropagation();
  const voted = getVoted();
  if (voted.includes(id)) return;
  const complaints = loadComplaints();
  const c = complaints.find(x => x.id === id);
  if (!c) return;
  c.votes++;
  saveComplaints(complaints);
  voted.push(id);
  setVoted(voted);
  btn.classList.add('voted');
  btn.querySelector('.vote-count').textContent = c.votes;
}

// ---- REPORT FORM ----
let selectedCat = '';

function selectCat(el, cat) {
  document.querySelectorAll('.cat-card').forEach(c => c.classList.remove('selected'));
  el.classList.add('selected');
  selectedCat = cat;
  document.getElementById('selectedCategory').value = cat;
}

function getLocation() {
  const status = document.getElementById('locationStatus');
  if (!navigator.geolocation) { status.textContent = 'Geolocation not supported.'; return; }
  status.textContent = 'Detecting location...';
  navigator.geolocation.getCurrentPosition(
    pos => {
      const { latitude, longitude } = pos.coords;
      document.getElementById('location').value = `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
      status.textContent = '✓ Location detected';
    },
    () => { status.textContent = 'Unable to detect location. Please enter manually.'; }
  );
}

function previewPhoto(input) {
  const file = input.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    const preview = document.getElementById('photoPreview');
    preview.src = e.target.result;
    preview.style.display = 'block';
    document.getElementById('uploadArea').style.display = 'none';
  };
  reader.readAsDataURL(file);
}

function submitComplaint() {
  const title    = document.getElementById('title')?.value.trim();
  const desc     = document.getElementById('desc')?.value.trim();
  const location = document.getElementById('location')?.value.trim();
  const name     = document.getElementById('name')?.value.trim();
  const category = selectedCat;

  if (!title || !desc || !location || !name || !category) {
    alert('Please fill in all required fields and select a category.');
    return;
  }

  const complaints = loadComplaints();
  const newId = Math.max(...complaints.map(c => c.id), 0) + 1;
  const photoPreview = document.getElementById('photoPreview');
  const img = photoPreview && photoPreview.style.display !== 'none' ? photoPreview.src : null;

  complaints.push({
    id: newId, title, desc, category, location, name,
    status: 'Submitted', votes: 0,
    date: new Date().toISOString().split('T')[0],
    img,
  });

  saveComplaints(complaints);

  document.getElementById('complaintForm').style.display = 'none';
  document.getElementById('formSuccess').style.display = 'block';
}

// ---- NAV TOGGLE ----
function toggleMenu() {
  document.querySelector('.nav-links').classList.toggle('open');
}
