// Simple client-only auth for demo purposes. Stores accounts and sessions in localStorage.
const $ = id=>document.getElementById(id)
const authForm=$('authForm'), signupForm=$('signupForm'), authSection=$('authSection')
const signupCard=$('signupCard'), authError=$('authError'), signupError=$('signupError')
const dashboard=$('dashboard'), dashContent=$('dashContent'), dashTitle=$('dashTitle')
const logoutBtn=$('logoutBtn'), toggleToSignup=$('toggleToSignup'), toggleToSignin=$('toggleToSignin')
const roleSelect=$('role');
const themeToggle=$('themeToggle');

function applyTheme(mode){
  document.body.classList.toggle('dark-mode', mode === 'dark');
  const btn = themeToggle;
  if (btn) btn.textContent = mode === 'dark' ? 'Light mode' : 'Dark mode';
  localStorage.setItem('portalTheme', mode);
}

const savedTheme = localStorage.getItem('portalTheme') || 'light';
applyTheme(savedTheme);

themeToggle.addEventListener('click', () => {
  const next = document.body.classList.contains('dark-mode') ? 'light' : 'dark';
  applyTheme(next);
});

function getAccounts(){return JSON.parse(localStorage.getItem('accounts')||'[]')}
function saveAccounts(a){localStorage.setItem('accounts',JSON.stringify(a))}

// API helpers (backend)
const API = {
  async login(email,password){
    const res = await fetch('/api/login',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'include',body:JSON.stringify({email,password})});
    if(!res.ok) throw await res.json();
    return res.json();
  },
  async signup(payload){
    const res = await fetch('/api/signup',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'include',body:JSON.stringify(payload)});
    if(!res.ok) throw await res.json();
    return res.json();
  },
  async logout(){
    await fetch('/api/logout',{method:'POST',credentials:'include'});
  },
  async session(){
    const res = await fetch('/api/session',{credentials:'include'});
    if(!res.ok) return null;
    return res.json();
  }
}

function strictPasswordMatch(stored, provided){return stored===provided}

function createSession(user, remember){const s={user,ts:Date.now()}; if(remember) localStorage.setItem('session',JSON.stringify(s)); else sessionStorage.setItem('session',JSON.stringify(s)); renderSessionControls()}
function clearSession(){localStorage.removeItem('session');sessionStorage.removeItem('session');renderSessionControls()}
function readSession(){return JSON.parse(sessionStorage.getItem('session')||localStorage.getItem('session')||'null')}

function renderSessionControls(){const sc=$('sessionControls'); const s=readSession(); sc.innerHTML=''; if(s){const span=document.createElement('span');span.textContent=s.user.name+' ('+s.user.role+')';sc.appendChild(span)} }

function showDashboardFor(user){$('authSection').classList.add('hidden');dashboard.classList.remove('hidden');dashTitle.textContent=user.role==='teacher'?'Teacher Dashboard':'Student Dashboard'; renderDashboard(user)}

const studentCourses = [
  {code:'ENG101', title:'English Communication', day:'Mon', time:'08:00-09:30', venue:'Room C-12', instructor:'Dr. Clara Reed', pdf:'/assets/materials/sample.pdf'},
  {code:'MTH201', title:'Calculus II', day:'Tue', time:'09:00-10:30', venue:'Hall A-4', instructor:'Prof. James Hall', pdf:'/assets/materials/sample.pdf'},
  {code:'PHY110', title:'Physics Fundamentals', day:'Wed', time:'11:00-12:30', venue:'Lab 3', instructor:'Dr. Nia Martin', pdf:'/assets/materials/sample.pdf'},
  {code:'BIO230', title:'Cell Biology', day:'Thu', time:'13:00-14:30', venue:'Room B-18', instructor:'Dr. Sarah Cole', pdf:'/assets/materials/sample.pdf'},
  {code:'CS101', title:'Programming Essentials', day:'Fri', time:'10:00-11:30', venue:'ICT Lab 1', instructor:'Mr. Peter Stone', pdf:'/assets/materials/sample.pdf'},
  {code:'HIS120', title:'World History', day:'Mon', time:'15:00-16:30', venue:'Room D-5', instructor:'Dr. Emma Brooks', pdf:'/assets/materials/sample.pdf'},
  {code:'CHE112', title:'Chemistry I', day:'Tue', time:'15:00-16:30', venue:'Science Block', instructor:'Dr. Henry Ford', pdf:'/assets/materials/sample.pdf'},
  {code:'ART100', title:'Art & Design', day:'Wed', time:'14:00-15:30', venue:'Studio 2', instructor:'Ms. Grace Kent', pdf:'/assets/materials/sample.pdf'},
  {code:'ECO210', title:'Microeconomics', day:'Thu', time:'09:00-10:30', venue:'Room E-4', instructor:'Dr. Kate Nwosu', pdf:'/assets/materials/sample.pdf'},
  {code:'PSY150', title:'Psychology Intro', day:'Fri', time:'08:30-10:00', venue:'Room F-2', instructor:'Dr. Olivia Price', pdf:'/assets/materials/sample.pdf'}
];

const teacherCourses = [
  {dept:'Computer Science', course:'Software Engineering', day:'Mon', time:'08:00-09:30', venue:'Lab 2', instructor:'Prof. Andrew White', pdf:'/assets/materials/sample.pdf'},
  {dept:'Mathematics', course:'Discrete Structures', day:'Tue', time:'09:00-10:30', venue:'Hall B-2', instructor:'Prof. Linda Moore', pdf:'/assets/materials/sample.pdf'},
  {dept:'Physics', course:'Modern Physics', day:'Wed', time:'10:00-11:30', venue:'Physics Lab', instructor:'Dr. Kevin Ross', pdf:'/assets/materials/sample.pdf'},
  {dept:'Biology', course:'Cell Signaling', day:'Thu', time:'11:00-12:30', venue:'Room B-10', instructor:'Dr. Nicole Adams', pdf:'/assets/materials/sample.pdf'},
  {dept:'Languages', course:'Academic Writing', day:'Fri', time:'08:00-09:30', venue:'Room C-7', instructor:'Ms. Rose Park', pdf:'/assets/materials/sample.pdf'},
  {dept:'Chemistry', course:'Analytical Chemistry', day:'Mon', time:'13:00-14:30', venue:'Science Hall 1', instructor:'Dr. Aaron Bell', pdf:'/assets/materials/sample.pdf'},
  {dept:'Economics', course:'Development Economics', day:'Tue', time:'13:00-14:30', venue:'Room E-9', instructor:'Prof. Daniel Kim', pdf:'/assets/materials/sample.pdf'},
  {dept:'Arts', course:'Visual Communication', day:'Wed', time:'15:00-16:30', venue:'Studio 4', instructor:'Mr. Ethan Ford', pdf:'/assets/materials/sample.pdf'},
  {dept:'Psychology', course:'Cognitive Science', day:'Thu', time:'15:00-16:30', venue:'Room F-6', instructor:'Dr. Maya Scott', pdf:'/assets/materials/sample.pdf'},
  {dept:'Engineering', course:'Circuit Design', day:'Fri', time:'09:30-11:00', venue:'Engineering Lab', instructor:'Dr. Victor Hall', pdf:'/assets/materials/sample.pdf'}
];

const roster = [
  {name:'Aisha Bello', role:'Student', type:'Student'},
  {name:'Daniel Okafor', role:'Student', type:'Student'},
  {name:'Tobi Adebayo', role:'Student', type:'Student'},
  {name:'Grace Mensah', role:'Teacher', type:'Teacher'},
  {name:'Haruna Yusuf', role:'Teacher', type:'Teacher'},
  {name:'Joyce Nwosu', role:'Student', type:'Student'}
];

function getDashboardData(role){
  const base = role === 'teacher' ? teacherCourses : studentCourses;
  const stored = JSON.parse(localStorage.getItem('portalCourses') || 'null');
  return Array.isArray(stored) && stored.length ? stored.filter(item => item.role === role || !item.role) : base;
}

function renderDashboard(user){
  const role = user.role || 'student';
  const courses = getDashboardData(role);
  const initials = (user.name || 'Student').split(' ').map(n => n[0]).slice(0,2).join('').toUpperCase();

  const stats = role === 'teacher'
    ? [{label:'Courses', value: courses.length}, {label:'Departments', value: 5}, {label:'Materials', value: 12}]
    : [{label:'Courses', value: courses.length}, {label:'Credits', value: 18}, {label:'Materials', value: 10}];

  const scheduleHtml = `
    <table class="data-table">
      <thead>
        <tr>
          <th>Course</th>
          <th>Day</th>
          <th>Time</th>
          <th>Venue</th>
          <th>Instructor</th>
        </tr>
      </thead>
      <tbody>
        ${courses.map(item => `
          <tr>
            <td>${item.title || item.course}</td>
            <td>${item.day}</td>
            <td>${item.time}</td>
            <td>${item.venue}</td>
            <td>${item.instructor || item.dept}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;

  const materialsHtml = `
    <table class="data-table">
      <thead>
        <tr>
          <th>Material</th>
          <th>Category</th>
          <th>Action</th>
        </tr>
      </thead>
      <tbody>
        ${courses.map(item => `
          <tr>
            <td>${item.title || item.course}</td>
            <td>${item.instructor || item.dept}</td>
            <td><a class="mini-download" href="${item.pdf}" download>Download</a></td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;

  const rosterHtml = roster.map(userRow => `
    <div class="roster-item">
      <div class="roster-user">
        <div class="roster-avatar">${userRow.name.split(' ').map(x => x[0]).slice(0,2).join('').toUpperCase()}</div>
        <div>
          <strong>${userRow.name}</strong>
          <div class="meta">${userRow.role}</div>
        </div>
      </div>
      <span class="status-pill" style="margin-left:0; background:${userRow.type === 'Teacher' ? '#eef5ff' : '#eaf7ee'}; color:${userRow.type === 'Teacher' ? '#0a66c2' : '#0b7a5d'};">${userRow.type}</span>
    </div>
  `).join('');

  const teacherActions = role === 'teacher' ? `
    <div class="toolbar">
      <label class="upload-box">
        <span>Upload PDF</span>
        <input type="file" accept=".pdf" id="materialUpload">
      </label>
      <button type="button" class="secondary" id="addCourseBtn">Add course</button>
    </div>
  ` : '';

  dashContent.innerHTML = `
    <div class="dashboard-top">
      <div class="profile-card">
        <div class="avatar">${initials}</div>
        <div>
          <strong>${user.name || 'User'}</strong>
          <div class="profile-meta">${user.email || 'student@school.edu'} • ${role === 'teacher' ? 'Teacher' : 'Student'}</div>
          <div class="profile-meta">${user.department || 'Department'} • ${user.studentId || user.employeeId || 'ID'} </div>
        </div>
        <span class="status-pill">${role === 'teacher' ? 'Faculty access' : 'Student access'}</span>
      </div>
      <div class="summary-card">
        <div class="summary-stats">
          ${stats.map(stat => `
            <div class="stat-box">
              <strong>${stat.value}</strong>
              <span>${stat.label}</span>
            </div>
          `).join('')}
        </div>
      </div>
    </div>

    ${teacherActions}

    <div class="dashboard-grid">
      <div class="panel">
        <h3>Schedule & class details</h3>
        ${scheduleHtml}
      </div>

      <div class="panel">
        <h3>Downloadable study materials</h3>
        ${materialsHtml}
      </div>
    </div>

    <div class="panel" style="margin-top:18px;">
      <h3>${role === 'teacher' ? 'Student & staff directory' : 'Academic support roster'}</h3>
      <div class="roster-list">${rosterHtml}</div>
    </div>
  `;

  const uploadInput = document.getElementById('materialUpload');
  if (uploadInput) {
    uploadInput.addEventListener('change', (event) => {
      const file = event.target.files && event.target.files[0];
      if (!file) return;
      const list = JSON.parse(localStorage.getItem('portalCourses') || 'null') || [];
      const row = {
        role: 'teacher',
        title: file.name.replace(/\.pdf$/i, ''),
        day: 'TBA',
        time: 'TBA',
        venue: 'Upload Center',
        instructor: 'Uploaded by Teacher',
        dept: 'Faculty Upload',
        code: 'UPL',
        pdf: '/assets/materials/sample.pdf'
      };
      list.push(row);
      localStorage.setItem('portalCourses', JSON.stringify(list));
      showDashboardFor(user);
    });
  }

  const addCourseBtn = document.getElementById('addCourseBtn');
  if (addCourseBtn) {
    addCourseBtn.addEventListener('click', () => {
      const list = JSON.parse(localStorage.getItem('portalCourses') || 'null') || [];
      list.push({
        role: 'teacher',
        title: 'New Faculty Course',
        day: 'Mon',
        time: '10:00-11:30',
        venue: 'Faculty Hall',
        instructor: 'Department Head',
        dept: 'Academic Affairs',
        course: 'New Faculty Course',
        code: 'FAC101',
        pdf: '/assets/materials/sample.pdf'
      });
      localStorage.setItem('portalCourses', JSON.stringify(list));
      showDashboardFor(user);
    });
  }
}

authForm.addEventListener('submit',async e=>{
  e.preventDefault(); authError.textContent=''; const email=$('email').value.trim().toLowerCase(); const pw=$('password').value; try{
    const data = await API.login(email,pw);
    const user = data.user;
    showDashboardFor(user);
  }catch(err){
    authError.textContent = err && err.error ? err.error : 'Wrong email or password.';
  }
})

signupForm.addEventListener('submit',async e=>{
  e.preventDefault(); signupError.textContent=''; const name=$('name').value.trim(); const email=$('s_email').value.trim().toLowerCase(); const pw=$('s_password').value; const role=$('role').value; const studentId=$('studentId').value.trim(); const employeeId=$('employeeId').value.trim(); const dept=$('department').value.trim(); if(!name||!email||!pw){signupError.textContent='Please fill required fields.'; return} if(role==='student' && !studentId){signupError.textContent='Student ID is required for students.'; return} if(role==='teacher' && !employeeId){signupError.textContent='Employee ID is required for teachers.'; return}
  try{
    const payload={name,email,password:pw,role,studentId,employeeId,department:dept};
    const data = await API.signup(payload);
    showDashboardFor(data.user);
  }catch(err){
    signupError.textContent = err && err.error ? err.error : 'Signup failed.';
  }
})

toggleToSignup.addEventListener('click',()=>{signupCard.classList.remove('hidden'); authSection.querySelector('.card').classList.add('hidden')})
toggleToSignin.addEventListener('click',()=>{signupCard.classList.add('hidden'); authSection.querySelector('.card').classList.remove('hidden')})

roleSelect.addEventListener('change',e=>{const v=e.target.value; document.querySelectorAll('.student-fields').forEach(n=>n.classList.toggle('hidden',v!=='student')); document.querySelectorAll('.teacher-fields').forEach(n=>n.classList.toggle('hidden',v!=='teacher'))})

logoutBtn.addEventListener('click',async ()=>{try{await API.logout()}catch(e){}; clearSession(); dashboard.classList.add('hidden'); authSection.classList.remove('hidden')})

// restore session if present
window.addEventListener('load',async ()=>{
  // try server session first
  try{
    const res = await API.session();
    if(res && res.user){ showDashboardFor(res.user); renderSessionControls(); return }
  }catch(e){ /* fallback to local session */ }
  const s=readSession(); if(s) showDashboardFor(s.user); renderSessionControls()
})
