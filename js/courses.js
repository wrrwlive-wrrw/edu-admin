// 课程/师资管理模块
function renderCourses(el) {
  const courses = Store.getCourses();
  const teachers = Store.getTeachers();
  el.innerHTML = `
    <div class="topbar">
      <h1>课程/师资管理</h1>
      <div class="topbar-actions">
        <button class="btn btn-primary" onclick="showAddCourse()">+ 新增课程</button>
        <button class="btn btn-success" onclick="showAddTeacher()">+ 新增教师</button>
      </div>
    </div>
    <div class="card">
      <h3 style="margin-bottom:12px">课程列表</h3>
      <div id="coursesTable">${renderCoursesTable(courses)}</div>
    </div>
    <div class="card">
      <h3 style="margin-bottom:12px">教师库</h3>
      <div id="teachersTable">${renderTeachersTable(teachers)}</div>
    </div>`;
}

function renderCoursesTable(courses) {
  if (courses.length === 0) {
    return '<div class="empty-state"><div class="icon">&#128214;</div><p>暂无课程</p></div>';
  }
  const projects = Store.getProjects();
  const teachers = Store.getTeachers();
  return `<div class="table-wrap"><table>
    <tr><th>课程名称</th><th>所属项目</th><th>授课教师</th><th>学时</th><th>上课时间</th><th>操作</th></tr>
    ${courses.map(c => {
      const proj = projects.find(p => p.id === c.projectId);
      const teacher = teachers.find(t => t.id === c.teacherId);
      return `<tr>
        <td><b>${c.name}</b></td>
        <td>${proj ? proj.name : '-'}</td>
        <td>${teacher ? teacher.name : (c.teacherName || '-')}</td>
        <td>${c.hours || '-'}</td>
        <td>${c.schedule || '-'}</td>
        <td>
          <button class="btn btn-ghost btn-sm" onclick="editCourse('${c.id}')">编辑</button>
          <button class="btn btn-danger btn-sm" onclick="deleteCourse('${c.id}')">删除</button>
        </td>
      </tr>`;
    }).join('')}
  </table></div>`;
}

function renderTeachersTable(teachers) {
  if (teachers.length === 0) {
    return '<div class="empty-state"><div class="icon">&#128104;&#8205;&#127891;</div><p>暂无教师</p></div>';
  }
  return `<div class="table-wrap"><table>
    <tr><th>姓名</th><th>职称</th><th>擅长领域</th><th>联系方式</th><th>操作</th></tr>
    ${teachers.map(t => `<tr>
      <td><b>${t.name}</b></td>
      <td>${t.title || '-'}</td>
      <td>${t.expertise || '-'}</td>
      <td>${t.phone || '-'}</td>
      <td>
        <button class="btn btn-ghost btn-sm" onclick="editTeacher('${t.id}')">编辑</button>
        <button class="btn btn-danger btn-sm" onclick="deleteTeacher('${t.id}')">删除</button>
      </td>
    </tr>`).join('')}
  </table></div>`;
}

function showAddCourse(editId) {
  const c = editId ? Store.getById('courses', editId) : {};
  const projects = Store.getProjects();
  const teachers = Store.getTeachers();
  const title = editId ? '编辑课程' : '新增课程';
  const html = `
    <div class="form-group"><label>课程名称</label>
      <input id="cName" value="${c.name||''}"></div>
    <div class="form-row">
      <div class="form-group"><label>所属项目</label>
        <select id="cProject">
          <option value="">请选择</option>
          ${projects.map(p => `<option value="${p.id}" ${c.projectId===p.id?'selected':''}>${p.name}</option>`).join('')}
        </select></div>
      <div class="form-group"><label>授课教师</label>
        <select id="cTeacher">
          <option value="">请选择</option>
          ${teachers.map(t => `<option value="${t.id}" ${c.teacherId===t.id?'selected':''}>${t.name}</option>`).join('')}
        </select></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>学时</label>
        <input id="cHours" type="number" value="${c.hours||''}"></div>
      <div class="form-group"><label>上课时间</label>
        <input id="cSchedule" value="${c.schedule||''}" placeholder="如：周一 9:00-11:00"></div>
    </div>`;
  showModal(title, html, () => {
    const data = {
      name: document.getElementById('cName').value,
      projectId: document.getElementById('cProject').value,
      teacherId: document.getElementById('cTeacher').value,
      hours: document.getElementById('cHours').value,
      schedule: document.getElementById('cSchedule').value
    };
    if (!data.name) { alert('请输入课程名称'); return; }
    if (editId) Store.updateCourse(editId, data);
    else Store.addCourse(data);
    navigate('courses');
  });
}

function editCourse(id) { showAddCourse(id); }
function deleteCourse(id) {
  if (confirm('确定删除该课程？')) { Store.removeCourse(id); navigate('courses'); }
}

function showAddTeacher(editId) {
  const t = editId ? Store.getById('teachers', editId) : {};
  const title = editId ? '编辑教师' : '新增教师';
  const html = `
    <div class="form-row">
      <div class="form-group"><label>姓名</label>
        <input id="tName" value="${t.name||''}"></div>
      <div class="form-group"><label>职称</label>
        <input id="tTitle" value="${t.title||''}" placeholder="教授/副教授/讲师"></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>擅长领域</label>
        <input id="tExpertise" value="${t.expertise||''}"></div>
      <div class="form-group"><label>联系方式</label>
        <input id="tPhone" value="${t.phone||''}"></div>
    </div>`;
  showModal(title, html, () => {
    const data = {
      name: document.getElementById('tName').value,
      title: document.getElementById('tTitle').value,
      expertise: document.getElementById('tExpertise').value,
      phone: document.getElementById('tPhone').value
    };
    if (!data.name) { alert('请输入教师姓名'); return; }
    if (editId) Store.updateTeacher(editId, data);
    else Store.addTeacher(data);
    navigate('courses');
  });
}

function editTeacher(id) { showAddTeacher(id); }
function deleteTeacher(id) {
  if (confirm('确定删除该教师？')) { Store.removeTeacher(id); navigate('courses'); }
}
