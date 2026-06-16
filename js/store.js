// 数据存储层 - LocalStorage CRUD
const Store = {
  _getAll(key) {
    return JSON.parse(localStorage.getItem(key) || '[]');
  },
  _saveAll(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
  },
  _genId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  },

  // 通用 CRUD
  getList(key) { return this._getAll(key); },
  getById(key, id) { return this._getAll(key).find(item => item.id === id); },
  add(key, item) {
    const list = this._getAll(key);
    item.id = this._genId();
    item.createdAt = new Date().toISOString();
    list.push(item);
    this._saveAll(key, list);
    return item;
  },
  update(key, id, updates) {
    const list = this._getAll(key);
    const idx = list.findIndex(item => item.id === id);
    if (idx === -1) return null;
    list[idx] = { ...list[idx], ...updates, updatedAt: new Date().toISOString() };
    this._saveAll(key, list);
    return list[idx];
  },
  remove(key, id) {
    const list = this._getAll(key).filter(item => item.id !== id);
    this._saveAll(key, list);
  },

  // 项目
  getProjects() { return this.getList('projects'); },
  addProject(p) { return this.add('projects', p); },
  updateProject(id, p) { return this.update('projects', id, p); },
  removeProject(id) { this.remove('projects', id); },

  // 学员
  getStudents() { return this.getList('students'); },
  addStudent(s) { return this.add('students', s); },
  updateStudent(id, s) { return this.update('students', id, s); },
  removeStudent(id) { this.remove('students', id); },

  // 课程
  getCourses() { return this.getList('courses'); },
  addCourse(c) { return this.add('courses', c); },
  updateCourse(id, c) { return this.update('courses', id, c); },
  removeCourse(id) { this.remove('courses', id); },

  // 教师
  getTeachers() { return this.getList('teachers'); },
  addTeacher(t) { return this.add('teachers', t); },
  updateTeacher(id, t) { return this.update('teachers', id, t); },
  removeTeacher(id) { this.remove('teachers', id); },

  // 证书
  getCertificates() { return this.getList('certificates'); },
  addCertificate(c) { return this.add('certificates', c); },

  // 用户
  getUsers() { return this.getList('edu_users'); },
  addUser(u) { return this.add('edu_users', u); },
  updateUser(id, u) { return this.update('edu_users', id, u); },
  removeUser(id) { this.remove('edu_users', id); },
  getCurrentUser() {
    const u = localStorage.getItem('edu_currentUser');
    return u ? JSON.parse(u) : null;
  },
  setCurrentUser(u) { localStorage.setItem('edu_currentUser', JSON.stringify(u)); },
  logout() { localStorage.removeItem('edu_currentUser'); },
  initDefaultUsers() {
    if (this.getUsers().length === 0) {
      this.addUser({ name: '管理员', role: '管理员', username: 'admin', password: 'admin123' });
      this.addUser({ name: '张老师', role: '教务人员', username: 'zhang', password: '123456' });
      this.addUser({ name: '李财务', role: '财务人员', username: 'li', password: '123456' });
    }
  },

  // 财务记录
  getFinances() { return this.getList('finances'); },
  addFinance(f) { return this.add('finances', f); },
  updateFinance(id, f) { return this.update('finances', id, f); },
  removeFinance(id) { this.remove('finances', id); },

  // 数据导入导出
  exportAll() {
    return JSON.stringify({
      projects: this.getProjects(),
      students: this.getStudents(),
      courses: this.getCourses(),
      teachers: this.getTeachers(),
      certificates: this.getCertificates(),
      users: this.getUsers(),
      finances: this.getFinances()
    }, null, 2);
  },
  importAll(jsonStr) {
    const data = JSON.parse(jsonStr);
    if (data.projects) this._saveAll('projects', data.projects);
    if (data.students) this._saveAll('students', data.students);
    if (data.courses) this._saveAll('courses', data.courses);
    if (data.teachers) this._saveAll('teachers', data.teachers);
    if (data.certificates) this._saveAll('certificates', data.certificates);
    if (data.users) this._saveAll('edu_users', data.users);
    if (data.finances) this._saveAll('finances', data.finances);
  },
  clearAll() {
    ['projects','students','courses','teachers','certificates','edu_users','finances'].forEach(k => localStorage.removeItem(k));
  }
};
