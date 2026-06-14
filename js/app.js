// 主控逻辑 - 路由 & 导航
let currentModule = 'dashboard';

const NAV_ITEMS = [
  { id: 'dashboard', icon: '&#9776;', label: '仪表盘' },
  { id: 'projects', icon: '&#128218;', label: '项目管理' },
  { id: 'students', icon: '&#128100;', label: '学员管理' },
  { id: 'courses', icon: '&#128214;', label: '课程管理' },
  { id: 'certificates', icon: '&#127942;', label: '证书管理' },
  { id: 'data', icon: '&#128190;', label: '数据管理' }
];

function initApp() {
  renderSidebar();
  navigate('dashboard');
}

function renderSidebar() {
  const nav = document.getElementById('navMenu');
  nav.innerHTML = NAV_ITEMS.map(item => `
    <div class="nav-item ${item.id === currentModule ? 'active' : ''}" onclick="navigate('${item.id}')">
      <span class="icon">${item.icon}</span>
      <span>${item.label}</span>
    </div>
  `).join('');
}

function navigate(module) {
  currentModule = module;
  renderSidebar();
  const main = document.getElementById('mainContent');
  switch(module) {
    case 'dashboard': renderDashboard(main); break;
    case 'projects': renderProjects(main); break;
    case 'students': renderStudents(main); break;
    case 'courses': renderCourses(main); break;
    case 'certificates': renderCertificates(main); break;
    case 'data': renderDataManage(main); break;
  }
}

// 仪表盘
function renderDashboard(el) {
  const projects = Store.getProjects();
  const students = Store.getStudents();
  const certs = Store.getCertificates();
  const activeProjects = projects.filter(p => p.status === '进行中');

  el.innerHTML = `
    <div class="topbar"><h1>仪表盘</h1></div>
    <div class="stats-grid">
      <div class="stat-card"><div class="num">${projects.length}</div><div class="label">培训项目</div></div>
      <div class="stat-card"><div class="num">${students.length}</div><div class="label">在册学员</div></div>
      <div class="stat-card"><div class="num">${activeProjects.length}</div><div class="label">进行中项目</div></div>
      <div class="stat-card"><div class="num">${certs.length}</div><div class="label">已发证书</div></div>
    </div>
    <div class="card">
      <h3 style="margin-bottom:12px">近期项目</h3>
      ${projects.length === 0 ? '<p style="color:#aaa">暂无项目，请先新建培训项目</p>' :
        `<table><tr><th>项目名称</th><th>类型</th><th>状态</th><th>起止日期</th></tr>
        ${projects.slice(-5).reverse().map(p => `<tr>
          <td>${p.name}</td><td>${p.type}</td>
          <td><span class="badge ${getBadgeClass(p.status)}">${p.status}</span></td>
          <td>${p.startDate || '-'} ~ ${p.endDate || '-'}</td>
        </tr>`).join('')}</table>`}
    </div>
    <div class="card">
      <h3 style="margin-bottom:12px">快捷操作</h3>
      <div style="display:flex;gap:10px;flex-wrap:wrap">
        <button class="btn btn-primary" onclick="navigate('projects')">新建项目</button>
        <button class="btn btn-success" onclick="navigate('students')">添加学员</button>
        <button class="btn btn-ghost" onclick="navigate('certificates')">证书管理</button>
      </div>
    </div>`;
}

function getBadgeClass(status) {
  const map = { '草稿':'badge-gray', '待审批':'badge-orange', '进行中':'badge-blue', '已结业':'badge-green' };
  return map[status] || 'badge-gray';
}

// 数据管理
function renderDataManage(el) {
  el.innerHTML = `
    <div class="topbar"><h1>数据管理</h1></div>
    <div class="card">
      <h3 style="margin-bottom:16px">数据导出</h3>
      <p style="color:#888;margin-bottom:12px;font-size:13px">导出所有数据为JSON文件，可用于备份或迁移</p>
      <button class="btn btn-primary" onclick="exportData()">导出数据</button>
    </div>
    <div class="card">
      <h3 style="margin-bottom:16px">数据导入</h3>
      <p style="color:#888;margin-bottom:12px;font-size:13px">导入JSON备份文件，将覆盖当前数据</p>
      <input type="file" id="importFile" accept=".json" onchange="importData(event)">
    </div>
    <div class="card">
      <h3 style="margin-bottom:16px;color:#e53935">清空数据</h3>
      <p style="color:#888;margin-bottom:12px;font-size:13px">清除所有数据，此操作不可恢复</p>
      <button class="btn btn-danger" onclick="clearData()">清空所有数据</button>
    </div>`;
}

function exportData() {
  const data = Store.exportAll();
  const blob = new Blob([data], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `edu-admin-backup-${new Date().toISOString().slice(0,10)}.json`;
  a.click();
}

function importData(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(ev) {
    if (confirm('导入将覆盖当前数据，确认继续？')) {
      Store.importAll(ev.target.result);
      alert('导入成功');
      navigate('dashboard');
    }
  };
  reader.readAsText(file);
}

function clearData() {
  if (confirm('确定要清空所有数据吗？此操作不可恢复！')) {
    if (confirm('再次确认：所有项目、学员、课程、证书数据将被删除')) {
      Store.clearAll();
      alert('数据已清空');
      navigate('dashboard');
    }
  }
}

// 通用模态框
function showModal(title, contentHtml, onSave) {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.innerHTML = `<div class="modal">
    <div class="modal-header"><h3>${title}</h3>
      <button class="modal-close" onclick="closeModal()">&times;</button></div>
    <div class="modal-body">${contentHtml}</div>
    <div class="modal-footer">
      <button class="btn btn-ghost" onclick="closeModal()">取消</button>
      <button class="btn btn-primary" id="modalSaveBtn">保存</button>
    </div></div>`;
  document.body.appendChild(overlay);
  overlay.querySelector('#modalSaveBtn').onclick = () => { onSave(); closeModal(); };
  overlay.onclick = (e) => { if (e.target === overlay) closeModal(); };
}

function closeModal() {
  const m = document.querySelector('.modal-overlay');
  if (m) m.remove();
}

document.addEventListener('DOMContentLoaded', initApp);
