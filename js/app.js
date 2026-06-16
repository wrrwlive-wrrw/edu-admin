// 主控逻辑 - 路由 & 导航 & 登录
let currentModule = 'dashboard';

const NAV_ITEMS = [
  { id: 'dashboard', icon: '&#9776;', label: '仪表盘' },
  { id: 'projects', icon: '&#128218;', label: '项目管理' },
  { id: 'students', icon: '&#128100;', label: '学员管理' },
  { id: 'courses', icon: '&#128214;', label: '课程管理' },
  { id: 'certificates', icon: '&#127942;', label: '证书管理' },
  { id: 'finance', icon: '&#128176;', label: '财务管理' },
  { id: 'users', icon: '&#128101;', label: '用户管理', role: '管理员' },
  { id: 'data', icon: '&#128190;', label: '数据管理' }
];

function initApp() {
  Store.initDefaultUsers();
  const user = Store.getCurrentUser();
  if (!user) { showLogin(); return; }
  renderApp();
}

function showLogin() {
  document.getElementById('app').innerHTML = `
    <div class="login-page">
      <div class="login-card">
        <h2>非学历教育管理平台</h2>
        <p class="login-sub">继续教育培训管理系统</p>
        <div class="form-group">
          <label>用户名</label>
          <input id="loginUser" placeholder="请输入用户名">
        </div>
        <div class="form-group">
          <label>密码</label>
          <input id="loginPass" type="password" placeholder="请输入密码">
        </div>
        <button class="btn btn-primary" style="width:100%;padding:10px;font-size:15px" onclick="doLogin()">登 录</button>
        <p style="margin-top:16px;font-size:11px;color:#999;text-align:center">
          默认账号：admin / admin123</p>
      </div>
    </div>`;
}

function doLogin() {
  const username = document.getElementById('loginUser').value.trim();
  const password = document.getElementById('loginPass').value;
  if (!username) { alert('请输入用户名'); return; }
  const users = Store.getUsers();
  const user = users.find(u => u.username === username && u.password === password);
  if (!user) { alert('用户名或密码错误'); return; }
  Store.setCurrentUser(user);
  renderApp();
}

function doLogout() { Store.logout(); showLogin(); }

function renderApp() {
  const user = Store.getCurrentUser();
  document.getElementById('app').innerHTML = `
    <div class="app-layout">
      <aside class="sidebar">
        <div class="sidebar-header"><h2>非学历教育管理</h2><p>继续教育培训平台</p></div>
        <nav class="nav-menu" id="navMenu"></nav>
      </aside>
      <main class="main" id="mainContent"></main>
    </div>`;
  renderSidebar();
  navigate('dashboard');
}

function renderSidebar() {
  const user = Store.getCurrentUser();
  const nav = document.getElementById('navMenu');
  const items = NAV_ITEMS.filter(it => !it.role || it.role === user.role);
  nav.innerHTML = items.map(item => `
    <div class="nav-item ${item.id === currentModule ? 'active' : ''}" onclick="navigate('${item.id}')">
      <span class="icon">${item.icon}</span><span>${item.label}</span>
    </div>`).join('') + `
    <div class="nav-divider"></div>
    <div class="nav-item" onclick="doLogout()">
      <span class="icon">&#10140;</span><span>退出登录</span>
    </div>`;
}

function navigate(module) {
  currentModule = module;
  renderSidebar();
  const main = document.getElementById('mainContent');
  const user = Store.getCurrentUser();
  main.innerHTML = `<div class="topbar"><h1>${getPageTitle(module)}</h1>
    <div class="user-info">当前用户：<b>${user.name}</b>（${user.role}）</div></div>`;
  switch(module) {
    case 'dashboard': renderDashboard(main); break;
    case 'projects': renderProjects(main); break;
    case 'students': renderStudents(main); break;
    case 'courses': renderCourses(main); break;
    case 'certificates': renderCertificates(main); break;
    case 'finance': renderFinance(main); break;
    case 'users': renderUserManage(main); break;
    case 'data': renderDataManage(main); break;
  }
}

function getPageTitle(p) {
  const map = { dashboard:'仪表盘', projects:'项目管理', students:'学员管理',
    courses:'课程管理', certificates:'证书管理', finance:'财务管理',
    users:'用户管理', data:'数据管理' };
  return map[p] || '';
}

// 仪表盘
function renderDashboard(el) {
  const projects = Store.getProjects();
  const students = Store.getStudents();
  const certs = Store.getCertificates();
  const finances = Store.getFinances();
  const activeProjects = projects.filter(p => p.status === '进行中');
  const totalIncome = finances.filter(f => f.type === '收入').reduce((s,f) => s + f.amount, 0);
  const totalExpense = finances.filter(f => f.type === '支出').reduce((s,f) => s + f.amount, 0);

  el.innerHTML += `
    <div class="stats-grid">
      <div class="stat-card"><div class="num">${projects.length}</div><div class="label">培训项目</div></div>
      <div class="stat-card"><div class="num">${students.length}</div><div class="label">在册学员</div></div>
      <div class="stat-card"><div class="num">${activeProjects.length}</div><div class="label">进行中</div></div>
      <div class="stat-card"><div class="num">${certs.length}</div><div class="label">已发证书</div></div>
      <div class="stat-card"><div class="num num-green">¥${totalIncome}</div><div class="label">总收入</div></div>
      <div class="stat-card"><div class="num num-red">¥${totalExpense}</div><div class="label">总支出</div></div>
    </div>
    <div class="card">
      <h3 style="margin-bottom:12px">近期项目</h3>
      ${projects.length === 0 ? '<p style="color:#aaa">暂无项目</p>' :
        `<table><tr><th>项目名称</th><th>类型</th><th>状态</th><th>起止日期</th></tr>
        ${projects.slice(-5).reverse().map(p => `<tr>
          <td>${p.name}</td><td>${p.type}</td>
          <td><span class="badge ${getBadgeClass(p.status)}">${p.status}</span></td>
          <td>${p.startDate||'-'} ~ ${p.endDate||'-'}</td>
        </tr>`).join('')}</table>`}
    </div>
    <div class="card">
      <h3 style="margin-bottom:12px">快捷操作</h3>
      <div style="display:flex;gap:10px;flex-wrap:wrap">
        <button class="btn btn-primary" onclick="navigate('projects')">新建项目</button>
        <button class="btn btn-success" onclick="navigate('students')">添加学员</button>
        <button class="btn btn-ghost" onclick="navigate('finance')">财务管理</button>
      </div>
    </div>`;
}

function getBadgeClass(status) {
  const map = {'草稿':'badge-gray','待审批':'badge-orange','进行中':'badge-blue','已结业':'badge-green'};
  return map[status] || 'badge-gray';
}

// 用户管理
function renderUserManage(el) {
  const users = Store.getUsers();
  el.innerHTML += `<div class="card">
    <div class="toolbar">
      <button class="btn btn-primary" onclick="showAddUserModal()">+ 添加用户</button>
    </div>
    <table><tr><th>姓名</th><th>用户名</th><th>角色</th><th>创建时间</th><th>操作</th></tr>
    ${users.map(u => `<tr>
      <td>${u.name}</td><td>${u.username}</td><td>${u.role}</td>
      <td>${u.createdAt ? u.createdAt.slice(0,10) : '-'}</td>
      <td><button class="btn btn-danger btn-sm" onclick="delUser('${u.id}')">删除</button></td>
    </tr>`).join('')}</table></div>`;
}

function showAddUserModal() {
  showModal('添加用户', `
    <div class="form-row">
      <div class="form-group"><label>姓名</label><input id="mName"></div>
      <div class="form-group"><label>用户名</label><input id="mUsername"></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>密码</label><input id="mPass" value="123456"></div>
      <div class="form-group"><label>角色</label>
        <select id="mRole"><option>管理员</option><option>教务人员</option><option>财务人员</option></select>
      </div>
    </div>`, function() {
    const name = document.getElementById('mName').value.trim();
    const username = document.getElementById('mUsername').value.trim();
    if (!name || !username) { alert('请填写完整信息'); return; }
    Store.addUser({ name, username, password: document.getElementById('mPass').value, role: document.getElementById('mRole').value });
    navigate('users');
  });
}

function delUser(id) {
  if (confirm('确定删除此用户？')) { Store.removeUser(id); navigate('users'); }
}

// 数据管理
function renderDataManage(el) {
  el.innerHTML += `
    <div class="card">
      <h3 style="margin-bottom:16px">数据导出</h3>
      <p style="color:#888;margin-bottom:12px;font-size:13px">导出所有数据为JSON文件</p>
      <button class="btn btn-primary" onclick="exportData()">导出数据</button>
    </div>
    <div class="card">
      <h3 style="margin-bottom:16px">数据导入</h3>
      <p style="color:#888;margin-bottom:12px;font-size:13px">导入JSON备份文件，将覆盖当前数据</p>
      <input type="file" id="importFile" accept=".json" onchange="importData(event)">
    </div>
    <div class="card">
      <h3 style="margin-bottom:16px;color:#e53935">清空数据</h3>
      <button class="btn btn-danger" onclick="clearData()">清空所有数据</button>
    </div>`;
}

function exportData() {
  const blob = new Blob([Store.exportAll()], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `edu-backup-${new Date().toISOString().slice(0,10)}.json`;
  a.click();
}

function importData(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(ev) {
    if (confirm('导入将覆盖当前数据，确认？')) {
      Store.importAll(ev.target.result);
      alert('导入成功');
      navigate('dashboard');
    }
  };
  reader.readAsText(file);
}

function clearData() {
  if (confirm('确定清空所有数据？不可恢复！')) {
    Store.clearAll();
    alert('已清空');
    navigate('dashboard');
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
