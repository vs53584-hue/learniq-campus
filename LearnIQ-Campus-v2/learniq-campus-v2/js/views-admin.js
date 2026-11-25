/* ==========================================================================
   View: administration (administrators and department administrators)
   Every action here is ALSO enforced by database policies / RPC functions.
   ========================================================================== */

function adminView() {
  const u = S.user, isAdmin = u.role === "admin";
  if (!isAdmin && u.role !== "dept_admin") return empty("You do not have access to this page.");
  const pending = S.applications.filter(a => a.status === "pending");
  const nameOf = id => (S.profiles.find(p => p.id === id) || {}).name || "Unknown user";

  const applications = `
    <div class="card"><h3>Teacher applications (${pending.length})</h3>
      <table><tr><th>Applicant</th><th>Dept</th><th>Staff ID</th><th>Note</th><th></th></tr>
      ${pending.map(a => `<tr><td>${esc(nameOf(a.user_id))}</td><td>${deptName(a.department_id)}</td><td>${esc(a.staff_id)}</td><td>${esc(a.note)}</td>
        <td><button class="btn primary" data-act="reviewApp" data-id="${a.id}" data-approve="1">Approve</button>
            <button class="btn" data-act="reviewApp" data-id="${a.id}" data-approve="0">Reject</button></td></tr>`).join("")
        || `<tr><td colspan="5" class="mut">No pending applications.</td></tr>`}</table></div>`;

  const users = `
    <div class="card"><h3>People ${isAdmin ? "" : `(${esc(deptName(u.department_id))})`}</h3>
      <div style="overflow-x:auto"><table><tr><th>Name</th><th>Role</th><th>Department</th><th>Sem</th>${isAdmin ? "<th></th>" : ""}</tr>
      ${S.profiles.map(p => `<tr data-user="${p.id}"><td>${esc(p.name)}</td>
        <td>${isAdmin ? `<select class="roleSel">${Object.entries(ROLE_LABEL).map(([k, v]) => `<option value="${k}" ${k === p.role ? "selected" : ""}>${v}</option>`).join("")}</select>` : ROLE_LABEL[p.role]}</td>
        <td>${isAdmin ? `<select class="deptSel"><option value="">–</option>${S.departments.map(d => `<option value="${d.id}" ${d.id === p.department_id ? "selected" : ""}>${esc(d.code)}</option>`).join("")}</select>` : deptName(p.department_id)}</td>
        <td>${p.semester}</td>${isAdmin ? `<td><button class="btn" data-act="saveRole">Save</button></td>` : ""}</tr>`).join("")}
      </table></div></div>`;

  const structure = !isAdmin ? "" : `
    <div class="two">
      <form id="deptForm" class="card"><h3>Add department</h3>
        <div class="cols"><label>Code<input name="code" required maxlength="10"></label><label>Name<input name="name" required maxlength="80"></label></div>
        <button class="btn primary">Add department</button></form>
      <form id="subjectForm" class="card"><h3>Add subject</h3>
        <div class="cols"><label>Department<select name="department_id">${S.departments.map(d => `<option value="${d.id}">${esc(d.code)}</option>`).join("")}</select></label>
          <label>Semester<select name="semester">${[1, 2, 3, 4, 5, 6, 7, 8].map(n => `<option>${n}</option>`).join("")}</select></label></div>
        <label>Subject name<input name="name" required maxlength="80"></label>
        <button class="btn primary">Add subject</button></form>
    </div>`;

  const moderation = `
    <div class="card"><h3>Content moderation</h3>
      <div style="overflow-x:auto"><table><tr><th>Title</th><th>By</th><th>Dept</th><th>Type</th><th></th></tr>
      ${S.resources.slice(0, 50).map(r => `<tr><td><a href="#/resource/${r.id}">${esc(r.title)}</a></td><td>${esc(r.uploader_name)}</td><td>${deptName(r.department_id)}</td>
        <td>${RESOURCE_TYPES[r.resource_type]}</td><td><button class="link" data-act="deleteResource" data-id="${r.id}">Delete</button></td></tr>`).join("")
        || `<tr><td colspan="5" class="mut">No resources.</td></tr>`}</table></div></div>`;

  return `<h2>${isAdmin ? "Administrator" : "Department admin"} dashboard</h2>
    <div class="stats">
      <div class="stat"><span class="mut">Users</span><b>${S.profiles.length}</b></div>
      <div class="stat"><span class="mut">Pending teachers</span><b>${pending.length}</b></div>
      <div class="stat"><span class="mut">Resources</span><b>${S.resources.length}</b></div>
      <div class="stat"><span class="mut">Open lost & found</span><b>${S.items.filter(i => i.status === "open").length}</b></div>
    </div>
    ${applications}${users}${structure}${moderation}`;
}
