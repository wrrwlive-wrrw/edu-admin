// 结业证书管理模块
function renderCertificates(el) {
  const certs = Store.getCertificates();
  const projects = Store.getProjects();
  el.innerHTML = `
    <div class="topbar">
      <h1>证书管理</h1>
      <div class="topbar-actions">
        <button class="btn btn-primary" onclick="showGenerateCert()">+ 批量生成证书</button>
        <button class="btn btn-ghost" onclick="showVerifyCert()">证书查验</button>
      </div>
    </div>
    <div class="card">
      <div class="toolbar">
        <select class="filter-select" onchange="filterCerts(this.value)">
          <option value="">全部项目</option>
          ${projects.map(p => `<option value="${p.id}">${p.name}</option>`).join('')}
        </select>
        <input class="search-input" placeholder="搜索证书编号/姓名..." oninput="searchCerts(this.value)">
      </div>
      <div id="certsTable">${renderCertsTable(certs)}</div>
    </div>`;
}

function renderCertsTable(certs) {
  if (certs.length === 0) {
    return '<div class="empty-state"><div class="icon">&#127942;</div><p>暂无证书记录</p></div>';
  }
  const projects = Store.getProjects();
  return `<div class="table-wrap"><table>
    <tr><th>证书编号</th><th>学员姓名</th><th>项目名称</th><th>结业日期</th><th>操作</th></tr>
    ${certs.map(c => {
      const proj = projects.find(p => p.id === c.projectId);
      return `<tr>
        <td><code>${c.certNo}</code></td>
        <td>${c.studentName}</td>
        <td>${proj ? proj.name : '-'}</td>
        <td>${c.issueDate}</td>
        <td><button class="btn btn-ghost btn-sm" onclick="previewCert('${c.id}')">打印预览</button></td>
      </tr>`;
    }).join('')}
  </table></div>`;
}

function filterCerts(projectId) {
  let certs = Store.getCertificates();
  if (projectId) certs = certs.filter(c => c.projectId === projectId);
  document.getElementById('certsTable').innerHTML = renderCertsTable(certs);
}

function searchCerts(keyword) {
  const certs = Store.getCertificates().filter(c =>
    c.certNo.includes(keyword) || c.studentName.includes(keyword));
  document.getElementById('certsTable').innerHTML = renderCertsTable(certs);
}

function showGenerateCert() {
  const projects = Store.getProjects().filter(p => p.status === '进行中' || p.status === '已结业');
  if (projects.length === 0) { alert('没有可结业的项目'); return; }

  const html = `
    <div class="form-group"><label>选择项目</label>
      <select id="certProject" onchange="loadProjectStudents()">
        <option value="">请选择项目</option>
        ${projects.map(p => `<option value="${p.id}">${p.name}</option>`).join('')}
      </select></div>
    <div class="form-group"><label>结业日期</label>
      <input id="certDate" type="date" value="${new Date().toISOString().slice(0,10)}"></div>
    <div class="form-group"><label>选择合格学员</label>
      <div id="certStudentList" style="max-height:200px;overflow-y:auto;border:1px solid #eee;border-radius:6px;padding:8px">
        <p style="color:#aaa;font-size:12px">请先选择项目</p>
      </div></div>`;
  showModal('批量生成证书', html, () => {
    const projectId = document.getElementById('certProject').value;
    const issueDate = document.getElementById('certDate').value;
    if (!projectId) { alert('请选择项目'); return; }
    const checks = document.querySelectorAll('#certStudentList input:checked');
    if (checks.length === 0) { alert('请至少选择一名学员'); return; }
    const proj = Store.getById('projects', projectId);
    checks.forEach(chk => {
      const student = Store.getById('students', chk.value);
      Store.addCertificate({
        certNo: generateCertNo(),
        studentId: student.id,
        studentName: student.name,
        projectId: projectId,
        projectName: proj.name,
        issueDate: issueDate
      });
      Store.updateStudent(student.id, { status: '已结业' });
    });
    alert(`成功生成 ${checks.length} 张证书`);
    navigate('certificates');
  });
}

function loadProjectStudents() {
  const projectId = document.getElementById('certProject').value;
  const container = document.getElementById('certStudentList');
  if (!projectId) { container.innerHTML = '<p style="color:#aaa;font-size:12px">请先选择项目</p>'; return; }
  const students = Store.getStudents().filter(s => s.projectId === projectId && s.status !== '已结业');
  if (students.length === 0) {
    container.innerHTML = '<p style="color:#aaa;font-size:12px">该项目下无可结业学员</p>';
    return;
  }
  container.innerHTML = students.map(s => `
    <label style="display:block;padding:6px 4px;cursor:pointer">
      <input type="checkbox" value="${s.id}" checked> ${s.name}（${s.phone || '-'}）
    </label>`).join('');
}

function generateCertNo() {
  const year = new Date().getFullYear();
  const rand = Math.random().toString().slice(2, 8);
  return `CERT-${year}-${rand}`;
}

function showVerifyCert() {
  const html = `<div class="form-group"><label>输入证书编号</label>
    <input id="verifyCertNo" placeholder="CERT-2026-XXXXXX"></div>
    <div id="verifyResult"></div>`;
  showModal('证书查验', html, () => {
    const certNo = document.getElementById('verifyCertNo').value.trim();
    const cert = Store.getCertificates().find(c => c.certNo === certNo);
    const result = document.getElementById('verifyResult');
    if (cert) {
      result.innerHTML = `<div style="padding:12px;background:#e8f5e9;border-radius:6px;margin-top:12px">
        <p style="color:#2e7d32;font-weight:600">&#9989; 证书有效</p>
        <p style="margin-top:8px;font-size:13px">学员：${cert.studentName}<br>项目：${cert.projectName}<br>结业日期：${cert.issueDate}</p>
      </div>`;
    } else {
      result.innerHTML = `<div style="padding:12px;background:#fbe9e7;border-radius:6px;margin-top:12px">
        <p style="color:#c62828;font-weight:600">&#10060; 未找到该证书</p>
        <p style="font-size:12px;color:#888;margin-top:4px">请检查编号是否正确</p>
      </div>`;
    }
  });
}

function previewCert(id) {
  const cert = Store.getById('certificates', id);
  if (!cert) return;
  const html = `<div class="cert-preview">
    <h2>结业证书</h2>
    <p style="font-size:16px;margin:20px 0">兹证明</p>
    <p style="font-size:22px;font-weight:600;color:#333">${cert.studentName}</p>
    <p style="margin:16px 0">参加 <b>${cert.projectName}</b> 培训</p>
    <p>学习期满，成绩合格，准予结业。</p>
    <p style="margin-top:30px;font-size:13px;color:#888">结业日期：${cert.issueDate}</p>
    <p class="cert-no">证书编号：${cert.certNo}</p>
  </div>
  <div style="margin-top:16px;text-align:center">
    <button class="btn btn-primary" onclick="window.print()">打印证书</button>
  </div>`;
  showModal('证书预览', html, () => {});
  // 隐藏保存按钮
  setTimeout(() => {
    const btn = document.getElementById('modalSaveBtn');
    if (btn) btn.style.display = 'none';
  }, 0);
}
