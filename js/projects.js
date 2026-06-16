// 培训项目管理模块
function renderProjects(el) {
  const projects = Store.getProjects();
  el.innerHTML += `
    <div class="card">
      <div class="toolbar">
        <button class="btn btn-primary" onclick="showAddProject()">+ 新建项目</button>
        <input class="search-input" placeholder="搜索项目名称..." oninput="filterProjects(this.value)">
        <select class="filter-select" onchange="filterProjectsByStatus(this.value)">
          <option value="">全部状态</option>
          <option value="草稿">草稿</option>
          <option value="待审批">待审批</option>
          <option value="进行中">进行中</option>
          <option value="已结业">已结业</option>
        </select>
      </div>
      <div id="projectsTable">${renderProjectsTable(projects)}</div>
    </div>`;
}

function renderProjectsTable(projects) {
  if (projects.length === 0) {
    return '<div class="empty-state"><div class="icon">&#128218;</div><p>暂无培训项目</p></div>';
  }
  return `<div class="table-wrap"><table>
    <tr><th>项目名称</th><th>类型</th><th>计划人数</th><th>状态</th><th>起止日期</th><th>操作</th></tr>
    ${projects.map(p => `<tr>
      <td><b>${p.name}</b></td>
      <td>${p.type}</td>
      <td>${p.planCount || '-'}</td>
      <td><span class="badge ${getBadgeClass(p.status)}">${p.status}</span></td>
      <td>${p.startDate || '-'} ~ ${p.endDate || '-'}</td>
      <td>
        <button class="btn btn-ghost btn-sm" onclick="editProject('${p.id}')">编辑</button>
        <button class="btn btn-danger btn-sm" onclick="deleteProject('${p.id}')">删除</button>
      </td>
    </tr>`).join('')}
  </table></div>`;
}

function filterProjects(keyword) {
  const projects = Store.getProjects().filter(p => p.name.includes(keyword));
  document.getElementById('projectsTable').innerHTML = renderProjectsTable(projects);
}

function filterProjectsByStatus(status) {
  let projects = Store.getProjects();
  if (status) projects = projects.filter(p => p.status === status);
  document.getElementById('projectsTable').innerHTML = renderProjectsTable(projects);
}

function showAddProject(editId) {
  const p = editId ? Store.getById('projects', editId) : {};
  const title = editId ? '编辑项目' : '新建培训项目';
  const html = `
    <div class="form-row">
      <div class="form-group"><label>项目名称</label>
        <input id="pName" value="${p.name||''}"></div>
      <div class="form-group"><label>项目类型</label>
        <select id="pType">
          <option ${p.type==='短期培训'?'selected':''}>短期培训</option>
          <option ${p.type==='研修班'?'selected':''}>研修班</option>
          <option ${p.type==='定制培训'?'selected':''}>定制培训</option>
        </select></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>计划人数</label>
        <input id="pCount" type="number" value="${p.planCount||''}"></div>
      <div class="form-group"><label>培训时长（天）</label>
        <input id="pDuration" type="number" value="${p.duration||''}"></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>开始日期</label>
        <input id="pStart" type="date" value="${p.startDate||''}"></div>
      <div class="form-group"><label>结束日期</label>
        <input id="pEnd" type="date" value="${p.endDate||''}"></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>负责人</label>
        <input id="pManager" value="${p.manager||''}"></div>
      <div class="form-group"><label>联系电话</label>
        <input id="pPhone" value="${p.phone||''}"></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>培训预算（元）</label>
        <input id="pBudget" type="number" value="${p.budget||''}"></div>
      <div class="form-group"><label>项目状态</label>
        <select id="pStatus">
          <option ${p.status==='草稿'?'selected':''}>草稿</option>
          <option ${p.status==='待审批'?'selected':''}>待审批</option>
          <option ${p.status==='进行中'?'selected':''}>进行中</option>
          <option ${p.status==='已结业'?'selected':''}>已结业</option>
        </select></div>
    </div>`;
  showModal(title, html, () => {
    const data = {
      name: document.getElementById('pName').value,
      type: document.getElementById('pType').value,
      planCount: document.getElementById('pCount').value,
      duration: document.getElementById('pDuration').value,
      startDate: document.getElementById('pStart').value,
      endDate: document.getElementById('pEnd').value,
      manager: document.getElementById('pManager').value,
      phone: document.getElementById('pPhone').value,
      budget: parseFloat(document.getElementById('pBudget').value) || 0,
      status: document.getElementById('pStatus').value
    };
    if (!data.name) { alert('请输入项目名称'); return; }
    if (editId) Store.updateProject(editId, data);
    else Store.addProject(data);
    navigate('projects');
  });
}

function editProject(id) { showAddProject(id); }
function deleteProject(id) {
  if (confirm('确定删除该项目？')) { Store.removeProject(id); navigate('projects'); }
}
