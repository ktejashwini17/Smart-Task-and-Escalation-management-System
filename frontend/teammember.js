/* app.js — main JS for InsightGrid Team Member (split files)
   Uses demo data if backend at http://localhost:3000/api is unavailable.
*/

const apiBase = "http://localhost:3000/api";
const memberId = new URLSearchParams(location.search).get('id') || 'member-1';

let member = null, tasks = [], reports = [];

/* DOM refs created on load */
const navButtons = document.querySelectorAll('.nav-btn');
const contentArea = document.getElementById('contentArea');
const pageTitle = document.getElementById('pageTitle');
const modalRoot = document.getElementById('modalRoot');

let viewMonth, viewYear;

/* Startup */
window.addEventListener('DOMContentLoaded', async () => {
  setupNav();
  attachGlobalHandlers();
  await loadMember();
  await loadTasks();
  await loadReports();
  navigate('dashboard');
});

/* NAV */
function setupNav() {
  navButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      navButtons.forEach(x => x.classList.remove('active'));
      btn.classList.add('active');
      const route = btn.dataset.route;
      navigate(route);
    });
  });
  // make sidebar profile button behave same as others
}

/* Global handlers */
function attachGlobalHandlers() {
  const logoutBtn = document.getElementById('logoutBtn');
  logoutBtn && logoutBtn.addEventListener('click', () => alert('Logging out...'));
}

/* Fetch wrappers with graceful fallback */
async function fetchJson(url, opts) {
  try {
    const r = await fetch(url, opts);
    if (!r.ok) throw new Error('network');
    return await r.json();
  } catch (e) {
    console.warn('fetch fail', url, e);
    return null;
  }
}

async function loadMember() {
  const data = await fetchJson(`${apiBase}/member/${encodeURIComponent(memberId)}`);
  member = data || { id: memberId, name: "Alex Parker", role: "Field Engineer", manager: "MGR-102", joinDate: "2024-08-01", email: "alex@insightgrid.com", phone: "+91 98765 43210", skills: ["PLC", "SCADA"] };
}
async function loadTasks() {
  const data = await fetchJson(`${apiBase}/tasks?memberId=${encodeURIComponent(memberId)}`);
  tasks = Array.isArray(data) ? data : demoTasks();
  tasks = tasks.map(t => ({ ...t, priority: (t.priority || "low").toLowerCase(), progress: (t.progress || "to do").toLowerCase(), subtasks: t.subtasks || [] }));
}
async function loadReports() {
  const data = await fetchJson(`${apiBase}/reports`);
  reports = Array.isArray(data) ? data : [];
}

/* Router */
function navigate(route) {
  if (!route) route = 'dashboard';
  if (route === 'dashboard') renderDashboard();
  else if (route === 'tasks') renderTasksPage();
  else if (route === 'teammember') renderTeamMemberPage();
  else if (route === 'reports') renderReportsPage();
  else if (route === 'profile') renderProfilePage();
  else renderDashboard();
}

/* ---------------- DASHBOARD ---------------- */
function renderDashboard() {
  pageTitle.textContent = 'Dashboard';
  contentArea.innerHTML = `
    <div class="left-col">
      <div class="card calendar-card">
        <div class="cal-head">
          <button id="prevMonth" class="cal-nav">&lt;</button>
          <div id="calendar-month" class="calendar-month">Month Year</div>
          <button id="nextMonth" class="cal-nav">&gt;</button>
        </div>
        <div id="monthGrid" class="month-grid"></div>
      </div>
      <div id="notifications" class="card">
        <div class="card-title">Notifications</div>
        <div id="notificationList"><em>No notifications yet</em></div>
      </div>
    </div>

    <div class="right-col">
      <div class="card tasks-overview" id="statsRow">
        <div id="statActiveBox" class="stat-box"><div class="stat-num" id="statActive">0</div><div class="stat-label">Active Tasks</div></div>
        <div id="statDueBox" class="stat-box"><div class="stat-num" id="statDueSoon">0</div><div class="stat-label">Due Soon</div></div>
        <div id="statEscalatedBox" class="stat-box"><div class="stat-num" id="statEscalated">0</div><div class="stat-label">Escalated</div></div>
        <div id="statProgressBox" class="stat-box"><div class="stat-num" id="statProgress">0%</div><div class="stat-label">Overall Progress</div></div>
      </div>

      <div class="card tasks-card">
        <div class="card-title">My Tasks <span class="hint">(click a task for details)</span></div>
        <div class="tasks-filters">
          <input id="taskSearch" placeholder="Search tasks..." />
          <select id="priorityFilter"><option value="">All</option><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="urgent">Urgent</option></select>
        </div>
        <div id="tasksList" class="tasks-list"></div>
      </div>

      <div id="timelineCard" class="card"><div class="card-title">Activity / Task History</div><div id="timelineList" class="timeline-list"></div></div>
    </div>
  `;

  bindDashboardElements();
  renderTasks(tasks);
  renderTimeline();
  renderStats();
  renderNotifications();
  initCalendar();
}

function bindDashboardElements() {
  const taskSearch = document.getElementById('taskSearch');
  const priorityFilter = document.getElementById('priorityFilter');
  if (taskSearch) taskSearch.addEventListener('input', () => renderTasks(tasks));
  if (priorityFilter) priorityFilter.addEventListener('change', () => renderTasks(tasks));
}

/* ---------------- TASKS PAGE ---------------- */
function renderTasksPage() {
  pageTitle.textContent = 'Tasks';
  contentArea.innerHTML = `
    <div class="right-col" style="grid-column: span 2;">
      <div class="card tasks-card" style="max-width:100%;">
        <div class="card-title">All My Tasks</div>
        <div class="tasks-filters">
          <input id="taskSearch2" placeholder="Search tasks..." />
          <select id="priorityFilter2">
            <option value="">All</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>
        </div>
        <div id="tasksListPage" class="tasks-list"></div>
      </div>

      <div class="card">
        <div class="card-title">Recent Activity</div>
        <div id="timelineListPage" class="timeline-list"></div>
      </div>
    </div>
  `;

  document.getElementById('taskSearch2')
    .addEventListener('input', () => renderTasks(tasks, document.getElementById('tasksListPage')));

  document.getElementById('priorityFilter2')
    .addEventListener('change', () => renderTasks(tasks, document.getElementById('tasksListPage')));

  renderTasks(tasks, document.getElementById('tasksListPage'));
  renderTimelineTo('timelineListPage');
}

/* ---------------- TEAM MEMBERS ---------------- */
function renderTeamMemberPage(){
  pageTitle.textContent = 'Team Members';
  contentArea.innerHTML = `
    <div class="right-col" style="grid-column: span 2;">
      <div class="card">
        <div class="card-title">Team Members</div>
        <div id="teammatesList" class="teammates-list"></div>
      </div>

      <div class="card">
        <div class="card-title">My Tasks Summary</div>
        <div id="miniTasksSummary" class="tasks-list"></div>
      </div>
    </div>
  `;

  const teammates = [
    {id:'M-101',name:'Samira Khan',role:'Engineer',email:'samira@ig.com'},
    {id:'M-102',name:'Ravi Patel',role:'Technician',email:'ravi@ig.com'},
    {id:'M-103',name:'Maya Chen',role:'Analyst',email:'maya@ig.com'}
  ];

  document.getElementById('teammatesList').innerHTML = teammates
    .map(tm=>`<div class="teammate-card">
      <div class="teammate-avatar">${tm.name.split(' ').map(n=>n[0]).slice(0,2).join('')}</div>
      <div><div style="font-weight:700">${tm.name}</div>
      <div style="color:var(--ig-soft)">${tm.role} • ${tm.email}</div></div>
    </div>`).join('');

  document.getElementById('miniTasksSummary').innerHTML = tasks
    .slice(0,5)
    .map(t=>`<div class="task-item">
      <div>${t.taskname}</div>
      <div>${computeTaskProgress(t)}%</div>
    </div>`).join('');
}

/* ---------------- REPORTS ---------------- */
function renderReportsPage(){
  pageTitle.textContent = 'Reports';
  contentArea.innerHTML = `
    <div class="right-col" style="grid-column: span 2;">
      <div class="card">
        <div class="card-title">Activity Logs</div>
        <div id="reportsList" class="reports-list"></div>
      </div>

      <div class="card">
        <div class="card-title">Summary</div>
        <div id="reportsSummary" style="display:flex;gap:8px"></div>
      </div>
    </div>
  `;

  document.getElementById('reportsList').innerHTML =
    reports.length ? reports.slice().reverse().map(r=>`
      <div class="timeline-item">
        <strong>${escapeHtml(r.actor||'System')}</strong> — ${escapeHtml(r.action)}
        <small>${new Date(r.ts).toLocaleString()}</small>
        <div>${escapeHtml(r.note||'')}</div>
      </div>
    `).join('') : '<div class="hint">No logs yet</div>';

  const assigned = reports.filter(r=>r.action==='Assigned task').length;
  const submitted = reports.filter(r=>r.action==='Submitted update').length;
  const escal = reports.filter(r=>r.action==='Escalated').length;
  const overdue = reports.filter(r=>r.action==='Overdue alert').length;

  document.getElementById('reportsSummary').innerHTML = `
    <div class="stat-box">Assigned: ${assigned}</div>
    <div class="stat-box">Submitted: ${submitted}</div>
    <div class="stat-box">Escalated: ${escal}</div>
    <div class="stat-box">Overdue: ${overdue}</div>
  `;
}


/* ---------------- PROFILE ---------------- */
function renderProfilePage(){
  pageTitle.textContent = 'Profile';
  contentArea.innerHTML = `
    <div class="right-col" style="grid-column: span 2;">
      <div class="card profile-page">
        <div style="display:flex;gap:12px;align-items:center">
          <div style="width:88px;height:88px;border-radius:12px;background:#071218;
              display:flex;align-items:center;justify-content:center;font-weight:700;font-size:28px">
            ${member.name.split(' ').map(n=>n[0]).slice(0,2).join('')}
          </div>
          <div>
            <div style="font-size:20px;font-weight:700">${member.name}</div>
            <div style="color:var(--ig-soft)">${member.role} • Manager: ${member.manager}</div>
            <div style="color:var(--ig-soft)">${member.email} • ${member.phone||''}</div>
            <div style="color:var(--ig-soft)">Joined: ${member.joinDate}</div>
          </div>
        </div>

        <div style="margin-top:12px">
          <strong>Skills</strong>
          <div style="display:flex;gap:8px;margin-top:8px">
            ${(member.skills||[]).map(s=>`<div class="tag">${s}</div>`).join('')}
          </div>
        </div>
      </div>
    </div>
  `;
}

/* ---------------- Tasks rendering & helpers ---------------- */
function renderTasks(taskArray, container = document.getElementById('tasksList')) {
  const target = container || document.getElementById('tasksList');
  target.innerHTML = '';
  const q = (document.getElementById('taskSearch') && document.getElementById('taskSearch').value.toLowerCase()) || (document.getElementById('taskSearch2') && document.getElementById('taskSearch2').value.toLowerCase()) || '';
  const pf = (document.getElementById('priorityFilter') && document.getElementById('priorityFilter').value) || (document.getElementById('priorityFilter2') && document.getElementById('priorityFilter2').value) || '';
  const filtered = taskArray.filter(t => { if (pf && t.priority !== pf) return false; if (q && !(`${t.taskname} ${t.desc}`.toLowerCase().includes(q))) return false; return true; });
  if (filtered.length === 0) { target.innerHTML = '<div class="hint">No tasks found.</div>'; return; }
  filtered.forEach(t => {
    const el = document.createElement('div'); el.className = 'task-item';
    const progress = computeTaskProgress(t);
    el.innerHTML = `
      <div class="task-left">
        <div style="width:8px;border-radius:6px;height:48px;background:${priorityColor(t.priority)}"></div>
        <div style="min-width:0">
          <div class="task-title">${escapeHtml(t.taskname)}</div>
          <div class="task-meta">${escapeHtml(truncate(t.desc || '', 120))}<br><small>Due: ${escapeHtml(t.dueDate || '—')}</small></div>
        </div>
      </div>
      <div class="task-right">
        <div style="display:flex;flex-direction:column;align-items:end;gap:6px">
          <div class="progress-bar"><div class="progress-fill" style="width:${progress}%"></div></div>
          <div style="display:flex;gap:8px;align-items:center">
            <div class="badge ${t.priority}">${priorityLabel(t.priority)}</div>
            <div class="status-pill" data-taskid="${t.taskid}">${capitalizeStatus(t.progress)}</div>
          </div>
        </div>
      </div>
    `;
    el.addEventListener('click', e => { if (e.target.classList.contains('status-pill')) return; openTaskDetailModal(t); });
    el.querySelector('.status-pill').addEventListener('click', ev => { ev.stopPropagation(); cycleStatusInline(t); });
    target.appendChild(el);
  });
}

function computeTaskProgress(task) { const subs = task.subtasks || []; if (subs.length === 0) return task.progress === 'done' ? 100 : 0; const done = subs.filter(s => s.done).length; return Math.round((done / subs.length) * 100); }
function cycleStatusInline(task) { const order = ['to do', 'in progress', 'done']; const idx = Math.max(0, order.indexOf(task.progress)); task.progress = task.progress === 'done' ? 'to do' : order[Math.min(idx + 1, order.length - 1)]; pushReport({ actor: member.name, action: `Status → ${capitalizeStatus(task.progress)}`, note: `${task.taskid}`, ts: Date.now() }); renderTasks(tasks); renderStats(); renderTimeline(); }

/* ---------------- Task detail modal ---------------- */
function openTaskDetailModal(task) {
  modalRoot.style.display = 'flex';
  modalRoot.innerHTML = `
    <div class="modal-large" role="dialog" aria-modal="true">
      <div style="display:flex;justify-content:space-between;align-items:center">
        <div>
          <h2 style="margin:0">${escapeHtml(task.taskname)}</h2>
          <div style="color:var(--ig-soft)">${escapeHtml(task.desc || '')}</div>
        </div>
        <div style="text-align:right">
          <div style="font-weight:700">${escapeHtml(task.dueDate || '—')}</div>
          <div style="margin-top:6px"><span class="badge ${task.priority}">${priorityLabel(task.priority)}</span></div>
        </div>
      </div>
      <hr style="margin:12px 0;border:none;border-top:1px solid rgba(255,255,255,0.03)">
      <div class="modal-row">
        <div class="modal-left" style="flex:1">
          <div><strong>Subtasks</strong></div>
          <div style="margin-top:8px">
            <input id="newSubtaskText" placeholder="Add subtask (press Add)" style="width:70%;padding:8px;border-radius:8px;background:rgba(0,0,0,0.2);border:1px solid rgba(255,255,255,0.04)"/>
            <button id="addSubBtn" class="btn btn-primary">Add</button>
          </div>
          <div id="subtaskList" class="subtask-list" style="margin-top:12px"></div>

          <div style="margin-top:12px">
            <strong>Comments</strong>
            <div id="taskComments" style="max-height:140px;overflow:auto;padding:8px;background:rgba(0,0,0,0.12);border-radius:8px;margin-top:8px">${renderComments(task.history || [])}</div>
            <textarea id="taskCommentText" placeholder="Write comment..." style="width:100%;height:80px;margin-top:8px;padding:8px;border-radius:8px;background:rgba(0,0,0,0.2);border:1px solid rgba(255,255,255,0.04)"></textarea>
          </div>
        </div>

        <div class="modal-right" style="width:320px">
          <div style="margin-bottom:10px"><strong>Progress</strong></div>
          <div class="progress-bar" style="width:100%"><div id="modalProgressFill" class="progress-fill" style="width:${computeTaskProgress(task)}%"></div></div>
          <div style="margin-top:12px;font-size:13px;color:var(--ig-soft)">Status: <span id="modalStatus">${capitalizeStatus(task.progress)}</span></div>
          <div style="margin-top:16px">
            <button id="submitTaskUpdate" class="btn btn-primary" style="width:100%;margin-bottom:8px">Submit Update</button>
            <button id="closeTaskModal" class="btn btn-ghost" style="width:100%">Close</button>
          </div>
        </div>
      </div>
    </div>
  `;

  const subList = document.getElementById('subtaskList');
  function refreshSubList() {
    subList.innerHTML = '';
    (task.subtasks || []).forEach((s, idx) => {
      const item = document.createElement('div'); item.className = 'subtask-item';
      item.innerHTML = `<input type="checkbox" ${s.done ? 'checked' : ''} data-idx="${idx}"><div style="flex:1">${escapeHtml(s.text)}</div><button class="btn btn-ghost" data-del="${idx}">Delete</button>`;
      subList.appendChild(item);
      item.querySelector('input[type=checkbox]').addEventListener('change', ev => {
        const i = +ev.target.dataset.idx; task.subtasks[i].done = ev.target.checked;
        document.getElementById('modalProgressFill').style.width = computeTaskProgress(task) + '%';
        renderTasks(tasks); renderStats();
      });
      item.querySelector('[data-del]').addEventListener('click', ev => {
        const i = +ev.target.dataset.del; task.subtasks.splice(i, 1); refreshSubList();
        document.getElementById('modalProgressFill').style.width = computeTaskProgress(task) + '%';
        renderTasks(tasks); renderStats();
      });
    });
  }
  refreshSubList();

  document.getElementById('addSubBtn').addEventListener('click', () => {
    const txt = document.getElementById('newSubtaskText').value.trim();
    if (!txt) return alert('Enter subtask');
    task.subtasks = task.subtasks || []; task.subtasks.push({ text: txt, done: false });
    document.getElementById('newSubtaskText').value = '';
    refreshSubList(); document.getElementById('modalProgressFill').style.width = computeTaskProgress(task) + '%';
    renderTasks(tasks); renderStats();
  });

  document.getElementById('submitTaskUpdate').addEventListener('click', () => {
    const comment = document.getElementById('taskCommentText').value.trim();
    if (comment) { task.history = task.history || []; task.history.push({ actor: member.name, action: 'Submitted update', note: comment, ts: Date.now() }); pushReport({ actor: member.name, action: 'Submitted update', note: `${task.taskid}: ${comment}`, ts: Date.now() }); }
    renderTasks(tasks); renderStats(); renderTimeline(); alert('Update submitted'); closeModal();
  });

  document.getElementById('closeTaskModal').addEventListener('click', closeModal);
}

function closeModal() { modalRoot.style.display = 'none'; modalRoot.innerHTML = ''; }

function renderComments(list) { if (!list || list.length === 0) return '<div class="hint">No comments yet.</div>'; return list.map(it => `<div style="padding:6px;border-bottom:1px solid rgba(255,255,255,0.02);margin-bottom:6px"><strong>${escapeHtml(it.actor)}</strong> <small style="color:var(--ig-muted)">${new Date(it.ts || Date.now()).toLocaleString()}</small><div style="margin-top:6px">${escapeHtml(it.note)}</div></div>`).join(''); }

/* Timeline */
function renderTimeline() {
  const timelineList = document.getElementById('timelineList') || document.getElementById('timelineListPage');
  if (!timelineList) return;
  timelineList.innerHTML = '';
  const events = [];
  tasks.forEach(t => { if (t.history) t.history.forEach(h => events.push({ ...h, taskname: t.taskname })); });
  events.sort((a, b) => (b.ts || 0) - (a.ts || 0));
  if (events.length === 0) { timelineList.innerHTML = '<div class="hint">No history yet.</div>'; return; }
  events.slice(0, 50).forEach(ev => {
    const div = document.createElement('div'); div.className = 'timeline-item';
    div.innerHTML = `<strong>${escapeHtml(ev.actor || 'System')}</strong> — ${escapeHtml(ev.action || 'updated')} <small>${escapeHtml(ev.taskname || '')}</small> <small>${new Date(ev.ts || Date.now()).toLocaleString()}</small><div style="margin-top:6px">${escapeHtml(ev.note || '')}</div>`;
    timelineList.appendChild(div);
  });
}
function renderTimelineTo(id) { const el = document.getElementById(id); if (!el) return; el.innerHTML = ''; renderTimeline(); if (document.getElementById('timelineList')) el.innerHTML = document.getElementById('timelineList').innerHTML; }

/* Notifications & Stats */
function renderNotifications() {
  const notif = document.getElementById('notificationList'); if (!notif) return;
  const now = Date.now(); const notes = [];
  tasks.forEach(t => {
    if (t.escalated) notes.push(`<div style="padding:8px;border-radius:8px;background:rgba(255,255,255,0.02);margin-bottom:6px">${escapeHtml(t.taskname)} was escalated</div>`);
    if (t.dueDate) {
      const dd = new Date(t.dueDate); const diff = Math.ceil((dd - now) / (1000 * 60 * 60 * 24));
      if (diff >= 0 && diff <= 3) notes.push(`<div style="padding:8px;border-radius:8px;background:rgba(255,255,255,0.02);margin-bottom:6px">${escapeHtml(t.taskname)} due in ${diff} day(s)</div>`);
      if (diff < 0) notes.push(`<div style="padding:8px;border-radius:8px;background:rgba(255,255,255,0.02);margin-bottom:6px">${escapeHtml(t.taskname)} is overdue</div>`);
    }
  });
  notif.innerHTML = notes.length ? notes.join('') : '<em>No notifications yet</em>';
}

function renderStats() {
  const now = Date.now();
  const activeCount = tasks.filter(t => t.progress !== 'done').length;
  const dueSoonCount = tasks.filter(t => { if (!t.dueDate) return false; const dd = new Date(t.dueDate); const diff = Math.ceil((dd - now) / (1000 * 60 * 60 * 24)); return diff >= 0 && diff <= 3; }).length;
  const escalatedCount = tasks.filter(t => t.escalated).length;
  const totalProgress = tasks.length ? Math.round(tasks.reduce((s, t) => s + computeTaskProgress(t), 0) / tasks.length) : 0;
  const statActiveEl = document.getElementById('statActive'), statDueEl = document.getElementById('statDueSoon'), statEscEl = document.getElementById('statEscalated'), statProgEl = document.getElementById('statProgress');
  if (statActiveEl) statActiveEl.textContent = activeCount;
  if (statDueEl) statDueEl.textContent = dueSoonCount;
  if (statEscEl) statEscEl.textContent = escalatedCount;
  if (statProgEl) statProgEl.textContent = totalProgress + '%';
  const boxA = document.getElementById('statActiveBox'), boxD = document.getElementById('statDueBox'), boxE = document.getElementById('statEscalatedBox'), boxP = document.getElementById('statProgressBox');
  boxA && boxA.classList.toggle('glow-cyan', activeCount > 0);
  boxD && boxD.classList.toggle('glow-orange', dueSoonCount > 0);
  boxE && boxE.classList.toggle('glow-red', escalatedCount > 0);
  boxP && boxP.classList.toggle('glow-cyan', totalProgress > 0);
}

/* ---------------- Calendar (compact month) ---------------- */
function initCalendar() {
  const now = new Date(); viewYear = now.getFullYear(); viewMonth = now.getMonth();
  const prev = document.getElementById('prevMonth'); const next = document.getElementById('nextMonth');
  if (prev) prev.onclick = () => changeMonth(-1); if (next) next.onclick = () => changeMonth(1);
  renderCalendar();
}
function changeMonth(offset) { viewMonth += offset; if (viewMonth < 0) { viewMonth = 11; viewYear--; } if (viewMonth > 11) { viewMonth = 0; viewYear++; } renderCalendar(); }
function renderCalendar() {
  const monthLabel = document.getElementById('calendar-month'); const grid = document.getElementById('monthGrid');
  if (!grid || !monthLabel) return;
  const first = new Date(viewYear, viewMonth, 1);
  monthLabel.textContent = first.toLocaleString(undefined, { month: 'long', year: 'numeric' });
  grid.innerHTML = '';
  const headers = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  headers.forEach(h => { const hd = document.createElement('div'); hd.className = 'day-cell'; hd.style.background = 'transparent'; hd.style.border = 'none'; hd.innerHTML = `<div class="date" style="top:6px;left:8px;font-weight:700">${h}</div>`; grid.appendChild(hd); });
  const startDay = first.getDay(); const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  for (let i = 0; i < startDay; i++) { const empty = document.createElement('div'); empty.className = 'day-cell'; empty.style.visibility = 'hidden'; grid.appendChild(empty); }
  for (let d = 1; d <= daysInMonth; d++) {
    const dateObj = new Date(viewYear, viewMonth, d);
    const iso = dateObj.toISOString().slice(0, 10);
    const tasksOnDate = tasks.filter(t => t.dueDate && t.dueDate.startsWith(iso));
    let color = null;
    if (tasksOnDate.length > 0) {
      const ranks = { urgent: 4, high: 3, medium: 2, low: 1 };
      tasksOnDate.sort((a, b) => (ranks[b.priority] || 0) - (ranks[a.priority] || 0));
      const top = tasksOnDate[0].priority || 'low';
      color = top === 'urgent' ? 'var(--red)' : top === 'high' ? 'var(--orange)' : top === 'medium' ? 'var(--blue)' : 'var(--green)';
    }
    const cell = document.createElement('div'); cell.className = 'day-cell';
    cell.innerHTML = `<div class="date">${d}</div><div class="count">${tasksOnDate.length ? tasksOnDate.length : ''}</div><div class="dot-row">${tasksOnDate.length ? '<div class="dot" style="background:' + (color || '#777') + '"></div>' : ''}</div>`;
    if (color) cell.style.boxShadow = `0 0 8px ${color}`;
    const today = new Date();
    if (d === today.getDate() && viewMonth === today.getMonth() && viewYear === today.getFullYear()) {
      cell.style.border = '1px solid rgba(0,224,255,0.12)';
      cell.style.boxShadow = cell.style.boxShadow ? cell.style.boxShadow + ', 0 6px 18px rgba(0,224,255,0.06)' : '0 6px 18px rgba(0,224,255,0.06)';
    }
    grid.appendChild(cell);
  }
}

/* ---------------- Reports push ---------------- */
function pushReport(ev) { reports.push(ev); if (document.querySelector('.nav-btn.active') && document.querySelector('.nav-btn.active').dataset.route === 'reports') renderReportsPage(); }

/* ---------------- Utilities & Demo data ---------------- */
function priorityColor(p) { return { low: '#3bd671', medium: '#4fb3ff', high: '#ff9b3b', urgent: '#ff6b6b' }[p] || '#888'; }
function priorityLabel(p) { return (p || '').charAt(0).toUpperCase() + (p || '').slice(1); }
function capitalizeStatus(s) { if (!s) return ''; if (s === 'to do') return 'To Do'; if (s === 'in progress') return 'In Progress'; return 'Done'; }
function escapeHtml(s) { if (s === undefined || s === null) return ''; return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function truncate(s, n) { return s && s.length > n ? s.slice(0, n) + '…' : s; }

function demoTasks() {
  return [
    { taskid: "T-1001", taskname: "Inspect Pump A", desc: "Check pressure & vibration", dueDate: addDays(1), priority: "high", progress: "to do", escalated: false, subtasks: [{ text: 'Check oil', done: false }, { text: 'Vibration log', done: false }], history: [] },
    { taskid: "T-1002", taskname: "Replace filter", desc: "Replace filter at site 3", dueDate: addDays(4), priority: "medium", progress: "in progress", escalated: false, subtasks: [{ text: 'Order filter', done: true }, { text: 'Install', done: false }], history: [] },
    { taskid: "T-1003", taskname: "System calibration", desc: "Calibrate sensor array", dueDate: addDays(-2), priority: "urgent", progress: "to do", escalated: true, subtasks: [], history: [{ actor: "Manager A", action: "Created", note: "Assigned", ts: Date.now() - 1000 * 60 * 60 * 24 * 5 }] }
  ];
}
function addDays(n) { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); }



/* debug */
window._IG = { navigate, renderDashboard, tasks, member, reports };
