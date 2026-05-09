// ===========================
// AcadAI — Full Script
// ===========================

// ---- DEMO ACCOUNT ----
const DEMO = { firstName:'Maria', lastName:'Santos', studentId:'2024-00123', email:'maria.santos@uni.edu', password:'password123', course:'BS Computer Science', year:'3rd Year', section:'A' };

// ---- STORAGE ----
function getAccounts() {
  let a = JSON.parse(localStorage.getItem('acadai_accounts') || '[]');
  if (!a.find(x => x.email === DEMO.email)) a.push(DEMO);
  return a;
}
function saveAccounts(a) { localStorage.setItem('acadai_accounts', JSON.stringify(a)); }
function getSession() { return JSON.parse(localStorage.getItem('acadai_session') || 'null'); }
function setSession(u) { localStorage.setItem('acadai_session', JSON.stringify(u)); }
function clearSession() { localStorage.removeItem('acadai_session'); }

// Per-user data key
function dataKey(key) { const s = getSession(); return s ? `acadai_${s.email}_${key}` : null; }
function getUserData(key, def) { const k = dataKey(key); return k ? JSON.parse(localStorage.getItem(k) || JSON.stringify(def)) : def; }
function setUserData(key, val) { const k = dataKey(key); if (k) localStorage.setItem(k, JSON.stringify(val)); }

// ---- AUTH ----
function showLogin() {
  document.getElementById('register-page').style.display = 'none';
  document.getElementById('login-page').style.display = 'flex';
  clearAlerts();
}
function showRegister() {
  document.getElementById('login-page').style.display = 'none';
  document.getElementById('register-page').style.display = 'flex';
  clearAlerts();
}
function clearAlerts() {
  ['login-error','register-error','register-success'].forEach(id => {
    const el = document.getElementById(id);
    if (el) { el.style.display = 'none'; el.innerHTML = ''; }
  });
}
function showAlert(id, msg, type) {
  const el = document.getElementById(id);
  const icon = type === 'error' ? 'fa-exclamation-circle' : 'fa-check-circle';
  el.innerHTML = `<i class="fas ${icon}"></i> ${msg}`;
  el.style.display = 'flex';
}

function togglePw(inputId, btn) {
  const inp = document.getElementById(inputId);
  const icon = btn.querySelector('i');
  inp.type = inp.type === 'password' ? 'text' : 'password';
  icon.className = inp.type === 'password' ? 'fas fa-eye' : 'fas fa-eye-slash';
}
function checkPwStrength(pw) {
  const wrap = document.getElementById('pw-strength');
  const fill = document.getElementById('pw-strength-fill');
  const label = document.getElementById('pw-strength-label');
  if (!pw) { wrap.style.display = 'none'; return; }
  wrap.style.display = 'flex';
  let s = 0;
  if (pw.length >= 8) s++;
  if (/[A-Z]/.test(pw)) s++;
  if (/[0-9]/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  const lvls = [
    {p:'25%',c:'#ef4444',t:'Weak'},{p:'50%',c:'#f97316',t:'Fair'},
    {p:'75%',c:'#eab308',t:'Good'},{p:'100%',c:'#22c55e',t:'Strong'}
  ];
  const l = lvls[s-1] || lvls[0];
  fill.style.width = l.p; fill.style.background = l.c;
  label.textContent = l.t; label.style.color = l.c;
}

function doLogin() {
  clearAlerts();
  const email = document.getElementById('login-email').value.trim();
  const pw = document.getElementById('login-pw').value;
  if (!email || !pw) { showAlert('login-error','Please enter your email and password.','error'); return; }
  const user = getAccounts().find(a => (a.email.toLowerCase()===email.toLowerCase()||a.studentId===email) && a.password===pw);
  if (!user) { showAlert('login-error','Incorrect email/Student ID or password.','error'); return; }
  setSession(user);
  launchApp(user);
}

function doRegister() {
  clearAlerts();
  const fn = document.getElementById('reg-firstname').value.trim();
  const ln = document.getElementById('reg-lastname').value.trim();
  const sid = document.getElementById('reg-studentid').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const course = document.getElementById('reg-course').value;
  const year = document.getElementById('reg-year').value;
  const section = document.getElementById('reg-section').value.trim();
  const pw = document.getElementById('reg-pw').value;
  const pw2 = document.getElementById('reg-pw2').value;
  const agreed = document.getElementById('reg-agree').checked;

  if (!fn||!ln) { showAlert('register-error','Please enter your full name.','error'); return; }
  if (!sid) { showAlert('register-error','Please enter your Student ID.','error'); return; }
  if (!email||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showAlert('register-error','Please enter a valid email.','error'); return; }
  if (!course) { showAlert('register-error','Please select your program.','error'); return; }
  if (!year) { showAlert('register-error','Please select your year level.','error'); return; }
  if (!pw||pw.length<8) { showAlert('register-error','Password must be at least 8 characters.','error'); return; }
  if (pw!==pw2) { showAlert('register-error','Passwords do not match.','error'); return; }
  if (!agreed) { showAlert('register-error','Please agree to the Terms & Conditions.','error'); return; }

  const accounts = getAccounts();
  if (accounts.find(a => a.email.toLowerCase()===email.toLowerCase()||a.studentId===sid)) {
    showAlert('register-error','An account with this email or Student ID already exists.','error'); return;
  }
  const newUser = {firstName:fn,lastName:ln,studentId:sid,email,course,year,section,password:pw};
  accounts.push(newUser);
  saveAccounts(accounts);
  showAlert('register-success','Account created! Redirecting to login…','success');
  ['reg-firstname','reg-lastname','reg-studentid','reg-email','reg-pw','reg-pw2','reg-section'].forEach(id=>document.getElementById(id).value='');
  document.getElementById('reg-course').value=''; document.getElementById('reg-year').value='';
  document.getElementById('reg-agree').checked=false;
  setTimeout(showLogin, 2000);
}

function logout() {
  clearSession();
  document.getElementById('app').style.display = 'none';
  document.getElementById('login-page').style.display = 'flex';
  document.getElementById('login-email').value = '';
  document.getElementById('login-pw').value = '';
  clearAlerts();
}

function launchApp(user) {
  document.getElementById('login-page').style.display = 'none';
  document.getElementById('register-page').style.display = 'none';
  document.getElementById('app').style.display = 'block';
  const name = user.firstName + ' ' + user.lastName;
  document.querySelector('.user-name').textContent = name;
  document.querySelector('.avatar').textContent = user.firstName[0] + user.lastName[0];
  document.getElementById('dash-greeting').textContent = `Good day, ${user.firstName} 👋`;
  showPage('dashboard', document.querySelector('.nav-btn'));
  renderDashboard();
  syncAdvisorGrades();
}

// ---- NAVIGATION ----
function showPage(name, btn) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById('page-'+name).classList.add('active');
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  if (name === 'reports') renderReports();
  if (name === 'progress') renderProgress();
}

// ================================================================
// GRADES & GWA
// ================================================================

// Philippine grading: percentage → GWA grade
function pctToGWA(pct) {
  if (pct >= 99) return 1.0;
  if (pct >= 96) return 1.25;
  if (pct >= 93) return 1.5;
  if (pct >= 90) return 1.75;
  if (pct >= 87) return 2.0;
  if (pct >= 84) return 2.25;
  if (pct >= 81) return 2.5;
  if (pct >= 78) return 2.75;
  if (pct >= 75) return 3.0;
  return 5.0; // Failed
}

function gradeColor(gwa) {
  if (gwa <= 1.5) return '#1D9E75';
  if (gwa <= 2.0) return '#378ADD';
  if (gwa <= 2.75) return '#EF9F27';
  return '#EF4444';
}

function gradeRemark(gwa) {
  if (gwa === 5.0) return '<span class="chip chip-red">Failed</span>';
  if (gwa <= 1.5) return '<span class="chip chip-green">Excellent</span>';
  if (gwa <= 2.0) return '<span class="chip chip-blue">Good</span>';
  if (gwa <= 2.75) return '<span class="chip chip-amber">Average</span>';
  return '<span class="chip chip-red">Poor</span>';
}

function computeGWA(subjects) {
  if (!subjects.length) return null;
  const graded = subjects.filter(s => s.pct !== '' && s.pct !== null);
  if (!graded.length) return null;
  const totalUnits = graded.reduce((s, x) => s + x.units, 0);
  if (!totalUnits) return null;
  const weighted = graded.reduce((s, x) => s + pctToGWA(x.pct) * x.units, 0);
  return (weighted / totalUnits).toFixed(2);
}

function getSubjects() { return getUserData('subjects', []); }
function saveSubjects(s) { setUserData('subjects', s); }

function renderDashboard() {
  const subjects = getSubjects();
  const noMsg = document.getElementById('no-subjects-msg');
  const table = document.getElementById('grades-table');
  const tbody = document.getElementById('grades-tbody');

  document.getElementById('dash-subject-count').textContent = subjects.length;

  if (!subjects.length) {
    noMsg.style.display = 'block'; table.style.display = 'none';
    document.getElementById('dash-gwa').textContent = '—';
    document.getElementById('dash-gwa-sub').textContent = 'No grades yet';
    document.getElementById('dash-best').textContent = '—';
    document.getElementById('dash-best-grade').textContent = 'No grades yet';
    document.getElementById('dash-worst').textContent = '—';
    document.getElementById('dash-worst-grade').textContent = 'No grades yet';
    document.getElementById('table-gwa').textContent = '—';
    return;
  }

  noMsg.style.display = 'none'; table.style.display = 'table';

  tbody.innerHTML = subjects.map((s, i) => {
    const gwa = s.pct !== '' ? pctToGWA(s.pct) : null;
    const color = gwa ? gradeColor(gwa) : '#9CA3AF';
    return `<tr>
      <td style="font-weight:500;">${s.name}</td>
      <td>${s.units} units</td>
      <td>
        <input type="number" class="grade-edit-input" value="${s.pct}" min="0" max="100"
          placeholder="0-100" onchange="updateGrade(${i}, this.value)" title="Enter percentage score"/>
        ${gwa ? `<span style="color:${color};font-weight:600;margin-left:8px;">${gwa}</span>` : ''}
      </td>
      <td>${s.pct !== '' ? s.pct + '%' : '—'}</td>
      <td>${gwa ? gradeRemark(gwa) : '—'}</td>
      <td><button class="del-btn" onclick="deleteSubject(${i})" title="Remove subject"><i class="fas fa-trash"></i></button></td>
    </tr>`;
  }).join('');

  // Compute and display GWA
  const gwa = computeGWA(subjects);
  const tableGWAEl = document.getElementById('table-gwa');
  const dashGWAEl = document.getElementById('dash-gwa');

  if (gwa) {
    const gwaNum = parseFloat(gwa);
    const col = gradeColor(gwaNum);
    tableGWAEl.innerHTML = `<span style="color:${col};">${gwa}</span>`;
    dashGWAEl.textContent = gwa;
    dashGWAEl.style.color = col;
    document.getElementById('dash-gwa-sub').textContent = gwaNum <= 1.75 ? 'Dean\'s List range 🏅' : gwaNum <= 2.5 ? 'Good standing' : 'Keep improving!';
  } else {
    tableGWAEl.textContent = '—';
    dashGWAEl.textContent = '—';
    dashGWAEl.style.color = 'var(--text)';
    document.getElementById('dash-gwa-sub').textContent = 'Enter % scores above';
  }

  // Best & worst
  const graded = subjects.filter(s => s.pct !== '' && s.pct !== null);
  if (graded.length) {
    const best = graded.reduce((a, b) => b.pct > a.pct ? b : a);
    const worst = graded.reduce((a, b) => b.pct < a.pct ? b : a);
    document.getElementById('dash-best').textContent = best.name;
    document.getElementById('dash-best-grade').textContent = `GWA: ${pctToGWA(best.pct)} (${best.pct}%)`;
    document.getElementById('dash-worst').textContent = worst.name;
    document.getElementById('dash-worst-grade').textContent = `GWA: ${pctToGWA(worst.pct)} (${worst.pct}%)`;
  }
}

function updateGrade(index, value) {
  const subjects = getSubjects();
  const pct = value === '' ? '' : Math.min(100, Math.max(0, parseFloat(value)));
  subjects[index].pct = pct === '' ? '' : pct;
  saveSubjects(subjects);
  renderDashboard();
  syncAdvisorGrades();
  // Also update milestone
  updateMilestones();
}

function deleteSubject(index) {
  const subjects = getSubjects();
  subjects.splice(index, 1);
  saveSubjects(subjects);
  renderDashboard();
  syncAdvisorGrades();
}

function openAddSubjectModal() {
  document.getElementById('modal-title').textContent = 'Add Subject';
  document.getElementById('modal-body').innerHTML = `
    <div class="form-group"><label>Subject Name <span class="required">*</span></label>
      <input type="text" id="new-subj-name" placeholder="e.g. Data Structures, Calculus"/></div>
    <div class="form-group"><label>Units <span class="required">*</span></label>
      <select id="new-subj-units">
        <option value="">— Select units —</option>
        <option>1</option><option>2</option><option>3</option><option>4</option><option>5</option>
      </select></div>
    <div class="form-group"><label>Percentage Score (0–100) <span style="font-size:11px;color:var(--text-muted);">— leave blank if no grade yet</span></label>
      <input type="number" id="new-subj-pct" placeholder="e.g. 92" min="0" max="100"/></div>
    <div id="add-subj-error" class="alert-error" style="display:none;"></div>
    <div class="modal-actions">
      <button class="btn-secondary" onclick="closeModals()">Cancel</button>
      <button class="btn-primary" onclick="confirmAddSubject()"><i class="fas fa-plus"></i> Add Subject</button>
    </div>`;
  document.getElementById('modal-overlay').style.display = 'flex';
  setTimeout(() => document.getElementById('new-subj-name').focus(), 100);
}

function confirmAddSubject() {
  const name = document.getElementById('new-subj-name').value.trim();
  const units = parseInt(document.getElementById('new-subj-units').value);
  const pctVal = document.getElementById('new-subj-pct').value;
  const pct = pctVal === '' ? '' : Math.min(100, Math.max(0, parseFloat(pctVal)));
  const err = document.getElementById('add-subj-error');

  if (!name) { err.innerHTML = '<i class="fas fa-exclamation-circle"></i> Please enter a subject name.'; err.style.display = 'flex'; return; }
  if (!units) { err.innerHTML = '<i class="fas fa-exclamation-circle"></i> Please select the number of units.'; err.style.display = 'flex'; return; }

  const subjects = getSubjects();
  subjects.push({ name, units, pct });
  saveSubjects(subjects);
  closeModals();
  renderDashboard();
  syncAdvisorGrades();
  updateMilestones();
}

// ---- ADVISOR SYNC ----
function syncAdvisorGrades() {
  const subjects = getSubjects();
  const wrap = document.getElementById('advisor-grades-preview');
  if (!subjects.length) {
    wrap.innerHTML = '<p style="font-size:12px;color:var(--text-muted);">No subjects yet. Add them on the Dashboard.</p>';
    return;
  }
  wrap.innerHTML = subjects.map(s => {
    const gwa = s.pct !== '' ? pctToGWA(s.pct) : null;
    const col = gwa ? gradeColor(gwa) : '#9CA3AF';
    return `<div class="advisor-grades-row">
      <span class="subj">${s.name} <span style="color:var(--text-muted);font-size:11px;">(${s.units}u)</span></span>
      ${gwa ? `<span class="grade-badge" style="background:${col}20;color:${col};">${gwa}</span>` : '<span style="font-size:11px;color:var(--text-muted);">No grade</span>'}
    </div>`;
  }).join('');
}

// ================================================================
// TAGS — Add custom interests / strengths
// ================================================================
let currentTagTarget = '';

function openAddTagModal(target) {
  currentTagTarget = target;
  const label = target === 'interests' ? 'Interest' : 'Strength';
  document.getElementById('modal-title').textContent = `Add ${label}`;
  document.getElementById('modal-body').innerHTML = `
    <div class="form-group">
      <label>Enter a new ${label.toLowerCase()}</label>
      <input type="text" id="new-tag-input" placeholder="e.g. ${target === 'interests' ? 'Game Dev, Blockchain, IoT' : 'Teamwork, Fast Learner'}"/>
    </div>
    <p style="font-size:12px;color:var(--text-muted);margin-bottom:16px;">It will be added as a selectable tag. You can remove any custom tag by clicking the × on it.</p>
    <div id="add-tag-error" class="alert-error" style="display:none;"></div>
    <div class="modal-actions">
      <button class="btn-secondary" onclick="closeModals()">Cancel</button>
      <button class="btn-primary" onclick="confirmAddTag()"><i class="fas fa-plus"></i> Add Tag</button>
    </div>`;
  document.getElementById('modal-overlay').style.display = 'flex';
  setTimeout(() => document.getElementById('new-tag-input').focus(), 100);
}

function confirmAddTag() {
  const val = document.getElementById('new-tag-input').value.trim();
  const err = document.getElementById('add-tag-error');
  if (!val) { err.innerHTML = '<i class="fas fa-exclamation-circle"></i> Please enter a tag name.'; err.style.display = 'flex'; return; }

  const containerId = currentTagTarget === 'interests' ? 'interests-tags' : 'strengths-tags';
  const container = document.getElementById(containerId);

  // Check duplicate
  const existing = [...container.querySelectorAll('.tag')].map(t => t.dataset.label?.toLowerCase());
  if (existing.includes(val.toLowerCase())) {
    err.innerHTML = '<i class="fas fa-exclamation-circle"></i> This tag already exists.'; err.style.display = 'flex'; return;
  }

  const tag = document.createElement('span');
  tag.className = 'tag selected';
  tag.dataset.label = val;
  tag.dataset.custom = 'true';
  tag.innerHTML = `${val} <span class="tag-remove" onclick="removeTag(this)" title="Remove">×</span>`;
  tag.onclick = function(e) { if (!e.target.classList.contains('tag-remove')) toggleTag(this); };
  container.appendChild(tag);
  closeModals();
}

function removeTag(removeBtn) {
  removeBtn.parentElement.remove();
}

function toggleTag(el) { el.classList.toggle('selected'); }

// ================================================================
// AI RECOMMENDATIONS — Dynamic based on grades + interests + strengths
// ================================================================
let aiRunCount = 0;
let lastAIRun = null;

function runAI() {
  const subjects = getSubjects();
  const interests = [...document.querySelectorAll('#interests-tags .tag.selected')].map(t => (t.dataset.label || t.textContent.replace('×','').trim()).toLowerCase());
  const strengths = [...document.querySelectorAll('#strengths-tags .tag.selected')].map(t => (t.dataset.label || t.textContent.replace('×','').trim()).toLowerCase());

  document.getElementById('ai-output').style.display = 'none';
  document.getElementById('ai-thinking').style.display = 'block';

  setTimeout(() => {
    aiRunCount++;
    lastAIRun = new Date().toLocaleString();
    setUserData('ai_count', aiRunCount);
    setUserData('ai_last', lastAIRun);
    updateMilestones(true);

    const recs = buildRecommendations(subjects, interests, strengths);
    renderAIOutput(recs, interests, strengths, subjects);
  }, 1800);
}

function buildRecommendations(subjects, interests, strengths) {
  const gwa = computeGWA(subjects);
  const gwaNum = gwa ? parseFloat(gwa) : 3.0;

  // --- Map grades to subject areas ---
  const highGradeSubjects = subjects.filter(s => s.pct !== '' && s.pct >= 88).map(s => s.name.toLowerCase());
  const avgGradeSubjects  = subjects.filter(s => s.pct !== '' && s.pct >= 75 && s.pct < 88).map(s => s.name.toLowerCase());

  // Helper: does any subject or interest match keywords?
  const has = (...kws) => kws.some(kw => interests.some(i => i.includes(kw)) || highGradeSubjects.some(s => s.includes(kw)) || strengths.some(s => s.includes(kw)));

  // ---- SUBJECTS ----
  const subjectPool = [
    { title:'Machine Learning', desc:'Ideal for analytical thinkers with strong math background', kws:['ai','ml','machine','data','analytic','math'] },
    { title:'Deep Learning & Neural Networks', desc:'Advanced AI track for high-performing students', kws:['ai','ml','deep','neural','research'] },
    { title:'Data Science & Analytics', desc:'Combine stats and programming for data-driven insights', kws:['data','analytic','statistic','research','math'] },
    { title:'Natural Language Processing', desc:'AI for text and language — growing industry demand', kws:['ai','ml','language','nlp','research','communication'] },
    { title:'Computer Vision', desc:'Image recognition and visual AI applications', kws:['ai','ml','vision','image','robotic','creative'] },
    { title:'Full-Stack Web Development', desc:'Build complete modern web applications', kws:['web','frontend','backend','javascript','full'] },
    { title:'Cloud Computing & DevOps', desc:'Deploy scalable systems and automate workflows', kws:['web','cloud','system','deploy','leadership'] },
    { title:'Cybersecurity Fundamentals', desc:'Protect systems, networks and data from threats', kws:['cyber','security','network','hacking','problem'] },
    { title:'Ethical Hacking & Penetration Testing', desc:'Offensive security techniques and vulnerability assessment', kws:['cyber','hack','penetration','security','analytic'] },
    { title:'Mobile App Development', desc:'Build iOS and Android applications from scratch', kws:['mobile','app','android','ios','ux','design'] },
    { title:'UX/UI Design Principles', desc:'Design intuitive and beautiful user experiences', kws:['ux','ui','design','creative','communication','mobile'] },
    { title:'Robotics & Embedded Systems', desc:'Program physical systems and hardware interfaces', kws:['robot','hardware','embedded','electronic','engineer'] },
    { title:'Database Management Systems', desc:'Design, query and optimize data storage systems', kws:['database','data','sql','backend','system'] },
    { title:'Research Methods in Computing', desc:'Academic research design, writing and publication', kws:['research','writing','analytic','academic','critical'] },
    { title:'Software Engineering & Design Patterns', desc:'Build maintainable, scalable software systems', kws:['software','engineer','pattern','design','problem','leadership'] },
    { title:'Algorithms & Complexity', desc:'Master computational problem-solving and efficiency', kws:['algorithm','math','analytic','problem','competitive'] },
    { title:'Blockchain & Distributed Systems', desc:'Decentralized applications and smart contracts', kws:['blockchain','crypto','distributed','network','analytic'] },
    { title:'Statistics & Probability', desc:'Foundation for data science and research careers', kws:['statistic','math','data','research','analytic'] },
    { title:'Internet of Things (IoT)', desc:'Connect and program smart devices and sensors', kws:['iot','robot','embedded','hardware','network','creative'] },
    { title:'Game Development', desc:'Build 2D/3D games using engines like Unity or Unreal', kws:['game','creative','design','programming','3d'] },
  ];

  const scored = subjectPool.map(s => {
    const score = s.kws.filter(k => interests.some(i=>i.includes(k)) || strengths.some(st=>st.includes(k)) || highGradeSubjects.some(h=>h.includes(k))).length;
    return { ...s, score };
  }).sort((a,b) => b.score - a.score);
  const recommendedSubjects = scored.slice(0, 4);

  // ---- THESIS TOPICS ----
  const thesisPool = [
    { title:'Sentiment Analysis of Filipino Social Media using Large Language Models', desc:'NLP + AI + Local context', kws:['ai','ml','nlp','language','social','research','analytic'] },
    { title:'AI-Powered Crop Disease Detection using Convolutional Neural Networks', desc:'AgriTech + Computer vision + Deep learning', kws:['ai','ml','vision','image','research','analytic'] },
    { title:'Explainable AI for Academic Performance Prediction in Philippine Universities', desc:'Education tech + Transparent AI', kws:['ai','ml','data','research','education','analytic'] },
    { title:'Intrusion Detection System using Federated Machine Learning', desc:'Cybersecurity + ML + Privacy-preserving AI', kws:['cyber','security','ai','ml','network','analytic','problem'] },
    { title:'Real-Time Sign Language Recognition using Computer Vision and Deep Learning', desc:'Accessibility tech + AI + Computer vision', kws:['vision','ai','ml','accessibility','creative','research'] },
    { title:'Blockchain-Based Academic Credential Verification System', desc:'Blockchain + Security + Education', kws:['blockchain','security','education','trust','analytic'] },
    { title:'Emotion-Aware Music Recommendation System using Facial Recognition', desc:'AI + UX + Music tech', kws:['ai','vision','ux','creative','music','recommendation'] },
    { title:'Personalized Learning Path Generation using Reinforcement Learning', desc:'EdTech + AI + Adaptive systems', kws:['ai','ml','education','research','data','analytic'] },
    { title:'Smart Traffic Management System using IoT and Computer Vision', desc:'IoT + AI + Smart city', kws:['iot','robot','vision','ai','city','embedded','engineer'] },
    { title:'Progressive Web App for Offline-First Rural Healthcare', desc:'Web + Mobile + Social impact', kws:['web','mobile','healthcare','social','communication','leadership'] },
    { title:'Cyberbullying Detection on Social Media using Transformer Models', desc:'NLP + Social good + AI ethics', kws:['nlp','ai','cyber','social','research','communication','analytic'] },
    { title:'Automated Code Review and Bug Detection using Static Analysis and AI', desc:'Software quality + DevOps + AI', kws:['software','ai','ml','code','problem','analytic','engineer'] },
    { title:'Multi-Platform Mobile App for Disaster Risk Reduction in the Philippines', desc:'Mobile + Social impact + Local relevance', kws:['mobile','disaster','social','leadership','communication','ux'] },
    { title:'3D Game-Based Learning Environment for STEM Education', desc:'Game dev + Education + Interactive design', kws:['game','creative','education','design','3d','ux'] },
    { title:'Federated Learning for Privacy-Preserving Medical Image Analysis', desc:'AI + Healthcare + Privacy', kws:['ai','ml','vision','healthcare','research','analytic','privacy'] },
    { title:'Autonomous Drone Navigation System using Reinforcement Learning', desc:'Robotics + AI + Embedded systems', kws:['robot','ai','ml','hardware','embedded','autonomous','engineer'] },
    { title:'Predictive Analytics for Student Dropout Prevention in HEIs', desc:'Data science + Education policy + ML', kws:['data','ml','education','research','analytic','social'] },
    { title:'IoT-Based Smart Aquaculture Monitoring and Automation System', desc:'IoT + AgriTech + Embedded systems', kws:['iot','robot','hardware','embedded','agriculture','engineer'] },
  ];

  const thesisScored = thesisPool.map(t => {
    const score = t.kws.filter(k => interests.some(i=>i.includes(k)) || strengths.some(st=>st.includes(k))).length;
    return { ...t, score };
  }).sort((a,b) => b.score - a.score);
  const recommendedThesis = thesisScored.slice(0, 3);

  // ---- CAREER PATHS ----
  const careerPool = [
    { title:'AI / ML Engineer', match:98, desc:'Build intelligent systems and models', icon:'fa-brain', color:'#1D9E75', bg:'#E1F5EE', kws:['ai','ml','data','analytic','problem'] },
    { title:'Data Scientist', match:91, desc:'Extract insights from complex data', icon:'fa-chart-bar', color:'#378ADD', bg:'#E6F1FB', kws:['data','analytic','statistic','research','math'] },
    { title:'Full-Stack Developer', match:85, desc:'Build end-to-end web applications', icon:'fa-code', color:'#7F77DD', bg:'#EEEDFE', kws:['web','frontend','backend','javascript','creative'] },
    { title:'Cybersecurity Analyst', match:88, desc:'Protect digital infrastructure from threats', icon:'fa-shield-alt', color:'#EF9F27', bg:'#FAEEDA', kws:['cyber','security','network','analytic','problem'] },
    { title:'UX/UI Designer', match:82, desc:'Design beautiful user-centered products', icon:'fa-paint-brush', color:'#EC4899', bg:'#FCE7F3', kws:['ux','design','creative','communication','mobile'] },
    { title:'Mobile App Developer', match:84, desc:'Build iOS and Android applications', icon:'fa-mobile-alt', color:'#0EA5E9', bg:'#E0F2FE', kws:['mobile','app','ux','design','problem'] },
    { title:'Research Scientist', match:87, desc:'Advance knowledge through academic research', icon:'fa-microscope', color:'#6366F1', bg:'#EEF2FF', kws:['research','analytic','critical','writing','problem'] },
    { title:'Cloud/DevOps Engineer', match:83, desc:'Build and automate scalable cloud infrastructure', icon:'fa-cloud', color:'#14B8A6', bg:'#CCFBF1', kws:['cloud','deploy','system','leadership','problem'] },
    { title:'Robotics Engineer', match:80, desc:'Design and program autonomous machines', icon:'fa-robot', color:'#F97316', bg:'#FFEDD5', kws:['robot','hardware','embedded','engineer','problem'] },
    { title:'Game Developer', match:79, desc:'Create engaging game experiences', icon:'fa-gamepad', color:'#8B5CF6', bg:'#EDE9FE', kws:['game','creative','design','3d','problem'] },
  ];

  const careerScored = careerPool.map(c => {
    const score = c.kws.filter(k => interests.some(i=>i.includes(k)) || strengths.some(st=>st.includes(k))).length;
    return { ...c, score };
  }).sort((a,b) => b.score - a.score);
  const recommendedCareers = careerScored.slice(0, 3);

  // ---- STUDY PLAN — based on top interest ----
  const topInterest = interests[0] || 'general';
  let studyPlan = [];
  if (topInterest.includes('ai')||topInterest.includes('ml')||topInterest.includes('machine')) {
    studyPlan = [
      {label:'Week 1', task:'ML Foundations', sub:'Regression & Classification'},
      {label:'Week 2', task:'Neural Networks', sub:'Backpropagation & Activation'},
      {label:'Week 3', task:'Deep Learning', sub:'CNNs, RNNs & Transformers'},
      {label:'Week 4', task:'Capstone Project', sub:'Apply ML on real dataset'},
    ];
  } else if (topInterest.includes('data')||topInterest.includes('analytic')) {
    studyPlan = [
      {label:'Week 1', task:'Python & Pandas', sub:'Data wrangling basics'},
      {label:'Week 2', task:'Data Visualization', sub:'Matplotlib, Seaborn, Plotly'},
      {label:'Week 3', task:'Statistics', sub:'Hypothesis testing & regression'},
      {label:'Week 4', task:'Dashboard Project', sub:'Build an analytics dashboard'},
    ];
  } else if (topInterest.includes('web')||topInterest.includes('full')) {
    studyPlan = [
      {label:'Week 1', task:'HTML & CSS', sub:'Responsive layouts'},
      {label:'Week 2', task:'JavaScript ES6+', sub:'DOM, fetch, async/await'},
      {label:'Week 3', task:'React or Vue', sub:'Components & state management'},
      {label:'Week 4', task:'Full Project', sub:'Deploy a complete web app'},
    ];
  } else if (topInterest.includes('cyber')||topInterest.includes('security')) {
    studyPlan = [
      {label:'Week 1', task:'Networking Basics', sub:'TCP/IP, protocols, OSI model'},
      {label:'Week 2', task:'Linux & Shell', sub:'Commands and scripting'},
      {label:'Week 3', task:'Ethical Hacking', sub:'Kali Linux & Metasploit'},
      {label:'Week 4', task:'CTF Challenge', sub:'Compete in Capture The Flag'},
    ];
  } else if (topInterest.includes('mobile')) {
    studyPlan = [
      {label:'Week 1', task:'Flutter Basics', sub:'Widgets and navigation'},
      {label:'Week 2', task:'State Management', sub:'Provider, Riverpod or Bloc'},
      {label:'Week 3', task:'Backend Integration', sub:'REST APIs & Firebase'},
      {label:'Week 4', task:'Publish App', sub:'Deploy to Play Store / App Store'},
    ];
  } else if (topInterest.includes('robot')) {
    studyPlan = [
      {label:'Week 1', task:'Electronics Basics', sub:'Arduino & sensors'},
      {label:'Week 2', task:'Programming', sub:'C++ for embedded systems'},
      {label:'Week 3', task:'ROS Intro', sub:'Robot Operating System'},
      {label:'Week 4', task:'Mini Robot', sub:'Build and demo a robot'},
    ];
  } else {
    studyPlan = [
      {label:'Week 1', task:'Core Review', sub:'Revisit fundamental concepts'},
      {label:'Week 2', task:'Practice Sets', sub:'Solve exercises & quizzes'},
      {label:'Week 3', task:'Mini Project', sub:'Apply learning in real context'},
      {label:'Week 4', task:'Self Assessment', sub:'Test yourself & set next goals'},
    ];
  }

  return { subjects: recommendedSubjects, thesis: recommendedThesis, careers: recommendedCareers, studyPlan, gwa: gwaNum };
}

function renderAIOutput(recs, interests, strengths, subjects) {
  const out = document.getElementById('ai-output');

  const subjectsHTML = recs.subjects.map(s => `
    <div class="rec-item">
      <div class="rec-title">${s.title}</div>
      <div class="rec-desc">${s.desc}</div>
    </div>`).join('');

  const thesisHTML = recs.thesis.map(t => `
    <div class="thesis-item">
      <div class="rec-title">${t.title}</div>
      <div class="rec-desc">${t.desc}</div>
    </div>`).join('');

  const careerHTML = recs.careers.map((c, i) => `
    <div class="career-rec-item">
      <div class="career-rec-icon" style="background:${c.bg};color:${c.color};"><i class="fas ${c.icon}"></i></div>
      <div style="flex:1;">
        <div style="font-size:13px;font-weight:600;">${c.title}</div>
        <div style="font-size:12px;color:var(--text-secondary);">${c.match}% match · ${c.desc}</div>
      </div>
      ${i === 0 ? '<span class="chip chip-green">Top Pick</span>' : ''}
    </div>`).join('');

  const planHTML = recs.studyPlan.map(w => `
    <div class="plan-week">
      <div class="week-label">${w.label}</div>
      <div class="week-task">${w.task}</div>
      <div class="week-sub">${w.sub}</div>
    </div>`).join('');

  const gwaNote = recs.gwa <= 2.0
    ? `<div style="background:var(--green-light);border:1px solid #5DCAA5;border-radius:10px;padding:12px 16px;font-size:13px;color:var(--green-dark);display:flex;gap:8px;align-items:center;"><i class="fas fa-medal"></i> Your GWA of <strong>${recs.gwa}</strong> qualifies you for advanced research tracks and scholarship opportunities!</div>`
    : recs.gwa >= 3.0
    ? `<div style="background:var(--amber-light);border:1px solid #f6c36f;border-radius:10px;padding:12px 16px;font-size:13px;color:var(--amber-dark);display:flex;gap:8px;align-items:center;"><i class="fas fa-lightbulb"></i> Focus on improving grades in weak subjects. The study plan below is tailored to help you level up.</div>`
    : '';

  out.innerHTML = `
    ${gwaNote}
    <div class="rec-section">
      <h4><i class="fas fa-book-open" style="color:#1D9E75;"></i> Recommended Subjects</h4>
      <div class="rec-grid">${subjectsHTML}</div>
    </div>
    <div class="rec-section">
      <h4><i class="fas fa-file-alt" style="color:#378ADD;"></i> Thesis / Research Topics</h4>
      <p style="font-size:12px;color:var(--text-muted);margin-bottom:12px;">Based on your interests: <strong>${interests.slice(0,3).join(', ')}</strong></p>
      <div class="thesis-list">${thesisHTML}</div>
    </div>
    <div class="rec-section">
      <h4><i class="fas fa-briefcase" style="color:#7F77DD;"></i> Career Path Matches</h4>
      <div class="career-rec-list">${careerHTML}</div>
    </div>
    <div class="rec-section">
      <h4><i class="fas fa-calendar-alt" style="color:#EF9F27;"></i> Personalized 4-Week Study Plan</h4>
      <p style="font-size:12px;color:var(--text-muted);margin-bottom:12px;">Tailored for your top interest: <strong>${interests[0] || 'General'}</strong></p>
      <div class="study-plan">${planHTML}</div>
    </div>`;

  document.getElementById('ai-thinking').style.display = 'none';
  out.style.display = 'flex';
}

// ---- PROGRESS ----
function renderProgress() {
  const subjects = getSubjects();
  const barsEl = document.getElementById('progress-bars');

  if (!subjects.length) {
    barsEl.innerHTML = '<p style="font-size:13px;color:var(--text-muted);">No subjects added yet.</p>';
  } else {
    const graded = subjects.filter(s => s.pct !== '');
    if (!graded.length) {
      barsEl.innerHTML = '<p style="font-size:13px;color:var(--text-muted);">Enter percentage scores on the Dashboard to see mastery bars.</p>';
    } else {
      barsEl.innerHTML = graded.map(s => {
        const col = s.pct >= 90 ? '#1D9E75' : s.pct >= 80 ? '#378ADD' : s.pct >= 75 ? '#EF9F27' : '#EF4444';
        return `<div class="prog-bar-section">
          <div class="prog-bar-label"><span>${s.name}</span><span class="pct">${s.pct}%</span></div>
          <div class="prog-bar"><div class="prog-fill" style="width:${s.pct}%;background:${col};"></div></div>
        </div>`;
      }).join('');
    }
  }

  // GWA donut
  const gwa = computeGWA(subjects);
  const arc = document.getElementById('gwa-donut-arc');
  const txt = document.getElementById('gwa-donut-text');
  const stats = document.getElementById('gwa-donut-stats');
  if (gwa) {
    const gwaNum = parseFloat(gwa);
    // 1.0 = best, 5.0 = worst. Map to percentage for visual (invert: 1.0=100%, 5.0=0%)
    const pct = Math.max(0, Math.min(100, ((5.0 - gwaNum) / 4.0) * 100));
    const circ = 2 * Math.PI * 55;
    const dash = (pct / 100) * circ;
    const col = gradeColor(gwaNum);
    arc.setAttribute('stroke-dasharray', `${dash.toFixed(1)} ${circ.toFixed(1)}`);
    arc.setAttribute('stroke', col);
    txt.textContent = gwa;
    txt.setAttribute('fill', col);
    stats.innerHTML = `<span>GWA: ${gwa}</span><span>${gwaNum <= 2.0 ? 'Good Standing ✓' : 'Keep going!'}</span>`;
  } else {
    arc.setAttribute('stroke-dasharray', '0 346');
    txt.textContent = '—';
    stats.innerHTML = '<span>No grades entered yet</span>';
  }
}

// ---- MILESTONES ----
function updateMilestones(aiRan = false) {
  const subjects = getSubjects();
  const msSub = document.getElementById('ms-subjects');
  const msAI = document.getElementById('ms-ai');
  if (subjects.length > 0) {
    msSub.querySelector('.ms-icon').className = 'ms-icon done';
    msSub.querySelector('.ms-icon').innerHTML = '<i class="fas fa-check"></i>';
    msSub.querySelector('.ms-date').textContent = `${subjects.length} subject(s) added`;
  }
  if (aiRan || getUserData('ai_count', 0) > 0) {
    msAI.querySelector('.ms-icon').className = 'ms-icon done';
    msAI.querySelector('.ms-icon').innerHTML = '<i class="fas fa-check"></i>';
    msAI.querySelector('.ms-date').textContent = 'Completed';
  }
}

// ---- REPORTS ----
function renderReports() {
  const subjects = getSubjects();
  const gwa = computeGWA(subjects);
  const gwaNum = gwa ? parseFloat(gwa) : null;

  document.getElementById('rpt-gwa').textContent = gwa || '—';
  if (gwa) document.getElementById('rpt-gwa').style.color = gradeColor(gwaNum);
  document.getElementById('rpt-count').textContent = subjects.length;

  const graded = subjects.filter(s => s.pct !== '');
  if (graded.length) {
    const best = graded.reduce((a,b) => b.pct>a.pct?b:a);
    const worst = graded.reduce((a,b) => b.pct<a.pct?b:a);
    document.getElementById('rpt-best').textContent = `${best.name} (${pctToGWA(best.pct)})`;
    document.getElementById('rpt-worst').textContent = `${worst.name} (${pctToGWA(worst.pct)})`;
  } else {
    document.getElementById('rpt-best').textContent = '—';
    document.getElementById('rpt-worst').textContent = '—';
  }

  // Standing
  const standEl = document.getElementById('rpt-standing');
  if (gwaNum) {
    if (gwaNum <= 1.75) standEl.innerHTML = '<span class="chip chip-green">Dean\'s List 🏅</span>';
    else if (gwaNum <= 2.5) standEl.innerHTML = '<span class="chip chip-blue">Good Standing</span>';
    else if (gwaNum <= 3.0) standEl.innerHTML = '<span class="chip chip-amber">Average Standing</span>';
    else standEl.innerHTML = '<span class="chip chip-red">Academic Alert</span>';
  } else { standEl.textContent = '—'; }

  // Subject breakdown
  const listEl = document.getElementById('rpt-subject-list');
  if (!subjects.length) { listEl.innerHTML = '<p style="font-size:13px;color:var(--text-muted);padding:8px 0;">No subjects added yet.</p>'; }
  else {
    listEl.innerHTML = subjects.map(s => {
      const gwa = s.pct !== '' ? pctToGWA(s.pct) : null;
      const col = gwa ? gradeColor(gwa) : '#9CA3AF';
      return `<div class="report-stat">
        <span class="key">${s.name} (${s.units}u)</span>
        <span class="val" style="color:${col};">${gwa || '—'} ${s.pct !== '' ? `<small style="color:var(--text-muted);font-weight:400;">(${s.pct}%)</small>` : ''}</span>
      </div>`;
    }).join('');
  }

  // Interests & Strengths
  const interests = [...document.querySelectorAll('#interests-tags .tag.selected')].map(t => (t.dataset.label||t.textContent.replace('×','').trim()));
  const strengths = [...document.querySelectorAll('#strengths-tags .tag.selected')].map(t => (t.dataset.label||t.textContent.replace('×','').trim()));
  document.getElementById('rpt-interests').textContent = interests.join(', ') || '—';
  document.getElementById('rpt-strengths').textContent = strengths.join(', ') || '—';

  // AI log
  const aiCount = getUserData('ai_count', 0);
  const aiLast = getUserData('ai_last', null);
  document.getElementById('rpt-ai-count').textContent = aiCount;
  document.getElementById('rpt-ai-last').textContent = aiLast || 'Never';
}

// ---- MODAL ----
function closeModals() { document.getElementById('modal-overlay').style.display = 'none'; }
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeModals();
  if (e.key === 'Enter' && document.getElementById('login-page').style.display !== 'none') doLogin();
});

// ---- AUTO LOGIN ----
window.addEventListener('load', () => {
  const user = getSession();
  if (user) launchApp(user);
  aiRunCount = getUserData('ai_count', 0);
  lastAIRun = getUserData('ai_last', null);
});
