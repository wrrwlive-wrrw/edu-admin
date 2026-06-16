// 财务管理模块
function renderFinance(el) {
  const finances = Store.getFinances();
  const projects = Store.getProjects();
  const income = finances.filter(f => f.type === '收入');
  const expense = finances.filter(f => f.type === '支出');
  const totalIncome = income.reduce((s, f) => s + f.amount, 0);
  const totalExpense = expense.reduce((s, f) => s + f.amount, 0);
  const profit = totalIncome - totalExpense;

  el.innerHTML += `
    <div class="stats-grid">
      <div class="stat-card"><div class="num num-green">¥${totalIncome.toLocaleString()}</div>
        <div class="label">总收入</div></div>
      <div class="stat-card"><div class="num num-red">¥${totalExpense.toLocaleString()}</div>
        <div class="label">总支出</div></div>
      <div class="stat-card"><div class="num ${profit>=0?'num-green':'num-red'}">¥${profit.toLocaleString()}</div>
        <div class="label">净利润</div></div>
      <div class="stat-card"><div class="num">${finances.length}</div>
        <div class="label">记录总数</div></div>
    </div>
    <div class="card">
      <div class="toolbar">
        <button class="btn btn-primary" onclick="showAddFinance()">+ 新增记录</button>
        <button class="btn btn-success" onclick="showBudget()">预算管理</button>
        <select class="filter-select" onchange="filterFinance(this.value)">
          <option value="">全部类型</option>
          <option value="收入">收入</option>
          <option value="支出">支出</option>
        </select>
      </div>
      <div id="financeTable">${renderFinanceTable(finances, projects)}</div>
    </div>`;
}

function renderFinanceTable(finances, projects) {
  if (finances.length === 0) return '<p style="color:#aaa;text-align:center;padding:40px">暂无财务记录</p>';
  return `<table><tr><th>日期</th><th>类型</th><th>分类</th><th>关联项目</th><th>金额</th><th>说明</th><th>操作</th></tr>
    ${finances.reverse().map(f => {
      const proj = projects ? projects.find(p => p.id === f.projectId) : null;
      return `<tr>
        <td>${f.date || f.createdAt?.slice(0,10) || '-'}</td>
        <td><span class="badge ${f.type==='收入'?'badge-green':'badge-red'}">${f.type}</span></td>
        <td>${f.category || '-'}</td>
        <td>${proj ? proj.name : (f.projectName || '-')}</td>
        <td style="font-weight:600;color:${f.type==='收入'?'#43a047':'#e53935'}">¥${f.amount.toLocaleString()}</td>
        <td>${f.description || '-'}</td>
        <td><button class="btn btn-danger btn-sm" onclick="delFinance('${f.id}')">删除</button></td>
      </tr>`;
    }).join('')}</table>`;
}

function filterFinance(type) {
  const finances = type ? Store.getFinances().filter(f => f.type === type) : Store.getFinances();
  const projects = Store.getProjects();
  document.getElementById('financeTable').innerHTML = renderFinanceTable(finances, projects);
}

function showAddFinance() {
  const projects = Store.getProjects();
  showModal('新增财务记录', `
    <div class="form-row">
      <div class="form-group"><label>类型</label>
        <select id="fType"><option>收入</option><option>支出</option></select></div>
      <div class="form-group"><label>金额（元）</label>
        <input id="fAmount" type="number" placeholder="请输入金额"></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>分类</label>
        <select id="fCategory">
          <option>学费收入</option><option>培训费</option><option>教材费</option>
          <option>场地费</option><option>讲师费</option><option>设备费</option>
          <option>资料费</option><option>差旅费</option><option>其他</option>
        </select></div>
      <div class="form-group"><label>日期</label>
        <input id="fDate" type="date" value="${new Date().toISOString().slice(0,10)}"></div>
    </div>
    <div class="form-group"><label>关联项目</label>
      <select id="fProject"><option value="">无</option>
        ${projects.map(p => `<option value="${p.id}">${p.name}</option>`).join('')}
      </select></div>
    <div class="form-group"><label>说明</label>
      <textarea id="fDesc" rows="2" placeholder="选填"></textarea></div>
  `, function() {
    const amount = parseFloat(document.getElementById('fAmount').value);
    if (!amount || amount <= 0) { alert('请输入有效金额'); return; }
    Store.addFinance({
      type: document.getElementById('fType').value,
      amount,
      category: document.getElementById('fCategory').value,
      date: document.getElementById('fDate').value,
      projectId: document.getElementById('fProject').value,
      projectName: document.getElementById('fProject').selectedOptions[0]?.text || '',
      description: document.getElementById('fDesc').value
    });
    navigate('finance');
  });
}

function delFinance(id) {
  if (confirm('确定删除此记录？')) { Store.removeFinance(id); navigate('finance'); }
}

// 预算管理
function showBudget() {
  const projects = Store.getProjects();
  const finances = Store.getFinances();
  let html = '<div style="max-height:400px;overflow-y:auto">';
  html += '<table><tr><th>项目名称</th><th>预算</th><th>收入</th><th>支出</th><th>盈亏</th><th>执行率</th></tr>';
  projects.forEach(p => {
    const pIncome = finances.filter(f => f.projectId === p.id && f.type === '收入').reduce((s,f) => s+f.amount, 0);
    const pExpense = finances.filter(f => f.projectId === p.id && f.type === '支出').reduce((s,f) => s+f.amount, 0);
    const budget = p.budget || 0;
    const profit = pIncome - pExpense;
    const rate = budget > 0 ? Math.round(pExpense / budget * 100) : 0;
    html += `<tr>
      <td>${p.name}</td>
      <td>¥${budget.toLocaleString()}</td>
      <td style="color:#43a047">¥${pIncome.toLocaleString()}</td>
      <td style="color:#e53935">¥${pExpense.toLocaleString()}</td>
      <td style="color:${profit>=0?'#43a047':'#e53935'}">¥${profit.toLocaleString()}</td>
      <td><div class="progress-bar"><div class="progress-fill" style="width:${Math.min(rate,100)}%;background:${rate>90?'#e53935':'#1e88e5'}"></div></div>
        <span style="font-size:11px">${rate}%</span></td>
    </tr>`;
  });
  html += '</table></div>';
  if (projects.length === 0) html = '<p style="color:#aaa;text-align:center;padding:20px">暂无项目，请先创建培训项目</p>';

  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.innerHTML = `<div class="modal" style="max-width:700px">
    <div class="modal-header"><h3>项目预算概览</h3>
      <button class="modal-close" onclick="closeModal()">&times;</button></div>
    <div class="modal-body">${html}</div></div>`;
  document.body.appendChild(overlay);
  overlay.onclick = (e) => { if (e.target === overlay) closeModal(); };
}
