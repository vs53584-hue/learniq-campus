/* ==========================================================================
   Views: setup notice, login / sign-up, password recovery, profile
   ========================================================================== */

function setupView() {
  return `
  <div class="setup card">
    <h1>One-time setup needed</h1>
    <p>LearnIQ Campus runs on your own Supabase project. Follow <b>SETUP-GUIDE.md</b>, then paste your two values into <code>js/config.js</code>:</p>
    <pre>SUPABASE_URL:      "https://xxxx.supabase.co"
SUPABASE_ANON_KEY: "your anon / publishable key"</pre>
    <p class="mut">Save the file and reload this page.</p>
  </div>`;
}

function authView(mode) {
  const signup = mode === "signup";
  const deptOptions = S.departments.map(d => `<option value="${d.id}">${esc(d.code)} – ${esc(d.name)}</option>`).join("");
  return `
  <div class="auth">
    <aside class="auth-brand">
      <a class="logo" href="#/">Learn<b>IQ</b> Campus</a>
      <h1>Your university,<br>in one place.</h1>
      <p>Lectures and notes from your own teachers, lost-and-found with photos, official notices and a learning dashboard that adapts to you.</p>
      <ul>
        <li>▶ Watch lectures right here – no external links</li>
        <li>📄 Notes, slides and question papers by semester</li>
        <li>🔎 Report and find lost items on campus</li>
        <li>📢 Official notices from your department</li>
      </ul>
    </aside>
    <section class="auth-panel">
      <form id="authForm" class="auth-form" data-mode="${mode}" novalidate>
        <h2>${signup ? "Create your student account" : "Welcome back"}</h2>
        <p class="mut">${signup ? "Teachers: sign up as a student first, then apply for teacher access in your profile." : "Sign in with your university email."}</p>
        ${signup ? `
          <label>Full name<input name="name" autocomplete="name" required maxlength="80"></label>
          <div class="cols">
            <label>Department<select name="department_id" required><option value="">Select…</option>${deptOptions}</select></label>
            <label>Semester<select name="semester">${[1, 2, 3, 4, 5, 6, 7, 8].map(n => `<option>${n}</option>`).join("")}</select></label>
          </div>` : ""}
        <label>Email<input name="email" type="email" autocomplete="email" required></label>
        <label>Password
          <span class="pw"><input name="password" type="password" minlength="8" autocomplete="${signup ? "new-password" : "current-password"}" required>
          <button type="button" data-act="togglePw" aria-label="Show password">👁</button></span>
        </label>
        <div id="authError" class="error" hidden></div>
        <button class="btn primary wide" id="authSubmit">${signup ? "Create account" : "Sign in"}</button>
        ${signup ? "" : `<button type="button" class="link" data-act="forgot">Forgot password?</button>`}
        <p class="switch">${signup ? "Already registered?" : "New to LearnIQ?"} <a href="#/auth/${signup ? "login" : "signup"}">${signup ? "Sign in" : "Create an account"}</a></p>
        <p class="mut center">🔒 Secured by Supabase Authentication</p>
      </form>
    </section>
  </div>`;
}

function recoveryView() {
  return `
  <div class="auth"><section class="auth-panel" style="grid-column:1/-1">
    <form id="recoverForm" class="auth-form">
      <h2>Choose a new password</h2>
      <label>New password<input name="password" type="password" minlength="8" required></label>
      <button class="btn primary wide">Save password</button>
    </form>
  </section></div>`;
}

function profileView() {
  const u = S.user;
  const subjects = [...new Set(S.subjects.filter(s => s.department_id === u.department_id).map(s => s.name))];
  const myApps = S.applications.filter(a => a.user_id === u.id);
  const pending = myApps.find(a => a.status === "pending");
  const last = myApps[0];

  const teacherCard = u.role !== "student" ? "" : `
    <div class="card">
      <h3>Teacher access</h3>
      ${pending ? `<p>⏳ Your application is <b>pending</b> review by your department administrator.</p>`
        : `${last && last.status === "rejected" ? `<p class="no">Your last application was rejected. You may apply again.</p>` : ""}
        <form id="applyForm">
          <div class="cols">
            <label>Department<select name="department_id">${S.departments.map(d => `<option value="${d.id}" ${d.id === u.department_id ? "selected" : ""}>${esc(d.code)}</option>`).join("")}</select></label>
            <label>Staff / employee ID<input name="staff_id" required maxlength="40"></label>
          </div>
          <label>Note for the reviewer<input name="note" maxlength="200" placeholder="Subjects you teach"></label>
          <button class="btn primary">Apply as teacher</button>
        </form>`}
    </div>`;

  return `
    <h2>My profile</h2>
    <form id="profileForm" class="card narrow">
      <div class="row between"><b>${esc(u.email)}</b><span class="tag">${ROLE_LABEL[u.role]}</span></div>
      <label>Name<input name="name" value="${esc(u.name)}" required maxlength="80"></label>
      <div class="cols">
        <label>Department<select name="department_id" ${u.role !== "student" ? "disabled" : ""}>
          <option value="">Select…</option>${S.departments.map(d => `<option value="${d.id}" ${d.id === u.department_id ? "selected" : ""}>${esc(d.code)}</option>`).join("")}</select></label>
        <label>Semester<select name="semester">${[1, 2, 3, 4, 5, 6, 7, 8].map(n => `<option ${n === u.semester ? "selected" : ""}>${n}</option>`).join("")}</select></label>
        <label>Level<select name="level">${[1, 2, 3].map(n => `<option value="${n}" ${n === u.level ? "selected" : ""}>${LEVELS[n]}</option>`).join("")}</select></label>
        <label>Daily study (min)<input name="daily_min" type="number" min="10" max="600" value="${u.daily_min}"></label>
      </div>
      <b>Subjects I follow</b>
      <div class="chips">${subjects.map(s => `<label class="chip check"><input type="checkbox" name="interests" value="${esc(s)}" ${u.interests.includes(s) ? "checked" : ""}>${esc(s)}</label>`).join("")
        || `<span class="mut">Choose your department to see its subjects.</span>`}</div>
      <button class="btn primary">Save profile</button>
    </form>
    ${teacherCard}`;
}
