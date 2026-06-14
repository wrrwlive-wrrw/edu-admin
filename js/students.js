// 学员报名管理模块
function renderStudents(el) {
  const students = Store.getStudents();
  const projects = Store.getProjects();
  el.innerHTML = `
    <div class="topbar">
      <h1>学员管理</h1>
      <div class="topbar-actions">
        <button class="btn btn-primary" onclick="showAddStudent()">+ 添加学员</button>
        <button class="btn btn-ghost" onclick="importStudents()">批量导入</button>
      </div>
    </div>
    <div class="card">
      <div class="toolbar">
        <input class="search-input" placeholder="搜索姓名/手机号..." oninput="filterStudents(this.value)">
        <select class="filter-select" onchange="filterStudentsByProject(this.value)">
          <option value="">全部项目</option>
          ${projects.map(p => `<option value="${p.id}">${p.name}</option>`).join('')}
        </select>
        <select class="filter-select" onchange="filterStudentsByStatus(this.value)">
          <option value="">全部状态</option>
          <option value="已报名">已报名</option>
          <option value="已缴费">已缴费</option>
          <option value="学习中">学习中</option>
          <option value="已结业">已结业</option>
        </select>
      </div>
      <div id="studentsTable">${renderStudentsTable(students)}</div>
    </div>`;
}

function renderStudentsTable(students) {
  if (students.length === 0) {
    return '<div class="empty-state"><div class="icon">&#128100;</div><p>暂无学员</p></div>';
  }
  const projects = Store.getProjects();
  return `<div class="table-wrap"><table>
    <tr><th>姓名</th><th>性别</th><th>手机号</th><th>单位</th><th>报名项目</th><th>状态</th><th>操作</th></tr>
    ${students.map(s => {
      const proj = projects.find(p => p.id === s.projectId);
      return `<tr>
        <td><b>${s.name}</b></td>
        <td>${s.gender}</td>
        <td>${s.phone}</td>
        <td>${s.company || '-'}</td>
        <td>${proj ? proj.name : '-'}</td>
        <td><span class="badge ${getStudentBadge(s.status)}">${s.status}</span></td>
        <td>
          <button class="btn btn-ghost btn-sm" onclick="editStudent('${s.id}')">编辑</button>
          <button class="btn btn-danger btn-sm" onclick="deleteStudent('${s.id}')">删除</button>
        </td>
      </tr>`;
    }).join('')}
  </table></div>`;
}

function getStudentBadge(status) {
  const map = { '已报名':'badge-gray', '已缴费':'badge-orange', '学习中':'badge-blue', '已结业':'badge-green' };
  return map[status] || 'badge-gray';
}

function filterStudents(keyword) {
  const students = Store.getStudents().filter(s =>
    s.name.includes(keyword) || (s.phone && s.phone.includes(keyword)));
  document.getElementById('studentsTable').innerHTML = renderStudentsTable(students);
}

function filterStudentsByProject(projectId) {
  let students = Store.getStudents();
  if (projectId) students = students.filter(s => s.projectId === projectId);
  document.getElementById('studentsTable').innerHTML = renderStudentsTable(students);
}

function filterStudentsByStatus(status) {
  let students = Store.getStudents();
  if (status) students = students.filter(s => s.status === status);
  document.getElementById('studentsTable').innerHTML = renderStudentsTable(students);
}

function showAddStudent(editId) {
  const s = editId ? Store.getById('students', editId) : {};
  const projects = Store.getProjects();
  const title = editId ? '编辑学员' : '添加学员';
  const html = `
    <div class="form-row">
      <div class="form-group"><label>姓名</label>
        <input id="sName" value="${s.name||''}"></div>
      <div class="form-group"><label>性别</label>
        <select id="sGender">
          <option ${s.gender==='男'?'selected':''}>男</option>
          <option ${s.gender==='女'?'selected':''}>女</option>
        </select></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>身份证号</label>
        <input id="sIdCard" value="${s.idCard||''}"></div>
      <div class="form-group"><label>手机号</label>
        <input id="sPhone" value="${s.phone||''}"></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>工作单位</label>
        <input id="sCompany" value="${s.company||''}"></div>
      <div class="form-group"><label>报名项目</label>
        <select id="sProject">
          <option value="">请选择</option>
          ${projects.map(p => `<option value="${p.id}" ${s.projectId===p.id?'selected':''}>${p.name}</option>`).join('')}
        </select></div>
    </div>
    <div class="form-group"><label>状态</label>
      <select id="sStatus">
        <option ${s.status==='已报名'?'selected':''}>已报名</option>
        <option ${s.status==='已缴费'?'selected':''}>已缴费</option>
        <option ${s.status==='学习中'?'selected':''}>学习中</option>
        <option ${s.status==='已结业'?'selected':''}>已结业</option>
      </select></div>`;
  showModal(title, html, () => {
    const data = {
      name: document.getElementById('sName').value,
      gender: document.getElementById('sGender').value,
      idCard: document.getElementById('sIdCard').value,
      phone: document.getElementById('sPhone').value,
      company: document.getElementById('sCompany').value,
      projectId: document.getElementById('sProject').value,
      status: document.getElementById('sStatus').value
    };
    if (!data.name) { alert('请输入姓名'); return; }
    if (editId) Store.updateStudent(editId, data);
    else Store.addStudent(data);
    navigate('students');
  });
}

function editStudent(id) { showAddStudent(id); }
function deleteStudent(id) {
  if (confirm('确定删除该学员？')) { Store.removeStudent(id); navigate('students'); }
}

function importStudents() {
  const html = `<div class="form-group">
    <label>粘贴JSON数据（数组格式）</label>
    <textarea id="importJson" rows="8" placeholder='[{"name":"张三","gender":"男","phone":"13800000000","company":"XX公司"}]'></textarea>
  </div>`;
  showModal('批量导入学员', html, () => {
    try {
      const arr = JSON.parse(document.getElementById('importJson').value);
      arr.forEach(s => { s.status = s.status || '已报名'; Store.addStudent(s); });
      alert(`成功导入 ${arr.length} 名学员`);
      navigate('students');
    } catch(e) { alert('JSON格式错误：' + e.message); }
  });
}
