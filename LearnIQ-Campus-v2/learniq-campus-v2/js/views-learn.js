/* ==========================================================================
   Views: learning – home, resource player, progress, upload, my uploads
   ========================================================================== */

function homeView() {
  const q = S.q.trim().toLowerCase();
  const searching = Boolean(q || S.fType || S.fSubject);
  const matches = S.resources.filter(r =>
    (!S.fType || r.resource_type === S.fType) && (!S.fSubject || r.subject === S.fSubject) &&
    (!q || `${r.title} ${r.topic} ${r.subject} ${r.uploader_name} ${r.description}`.toLowerCase().includes(q)));
  const progressOf = id => S.progress.find(p => p.resource_id === id);
  const recs = recommend(S);
  const videoRecs = recs.filter(x => x.resource.resource_type === "video").slice(0, 4);
  const otherRecs = recs.filter(x => x.resource.resource_type !== "video").slice(0, 4);
  const cont = continueWatching(S).slice(0, 4);
  const subjects = [...new Set(S.resources.map(r => r.subject))].sort();

  const row = (title, cards) => cards.length ? `<h2>${title}</h2><div class="grid">${cards.join("")}</div>` : "";
  const filters = `
    <div class="filters">
      <select data-filter="fType"><option value="">All types</option>${Object.entries(RESOURCE_TYPES).map(([k, v]) => `<option value="${k}" ${S.fType === k ? "selected" : ""}>${v}</option>`).join("")}</select>
      <select data-filter="fSubject"><option value="">All subjects</option>${subjects.map(s => `<option ${S.fSubject === s ? "selected" : ""}>${esc(s)}</option>`).join("")}</select>
      ${searching ? `<button class="btn" data-act="clearFilters">Clear</button>` : ""}
    </div>`;

  if (!S.resources.length) return filters + empty("No resources yet. Teachers can upload lectures and notes from the <b>Upload</b> page.");
  return `${filters}
    ${searching ? "" : row("Continue watching", cont.map(c => resourceCard(c.resource, { progress: c.progress })))}
    ${searching ? "" : row("Recommended lectures for you", videoRecs.map(x => resourceCard(x.resource, { why: x.why, progress: progressOf(x.resource.id) })))}
    ${searching ? "" : row("Recommended study material", otherRecs.map(x => resourceCard(x.resource, { why: x.why, progress: progressOf(x.resource.id) })))}
    <h2>${searching ? `Results (${matches.length})` : "All resources"}</h2>
    <div class="grid">${matches.map(r => resourceCard(r, { progress: progressOf(r.id) })).join("") || empty("Nothing matches your search.")}</div>`;
}

/* ---------- Resource page: plays / previews the file inside the site --------- */
function resourceView(r) {
  if (!r) return empty("This resource was not found, or you do not have access. <a href='#/'>Back to home</a>");
  const progress  = S.progress.find(p => p.resource_id === r.id);
  const reviews   = S.reviews.filter(x => x.resource_id === r.id);
  const rating    = ratingOf(r.id, S.reviews);
  const kind      = fileKind(r.file_name);
  const owner     = r.uploader_id === S.user.id;
  const manage    = owner || S.user.role === "admin" || (S.user.role === "dept_admin" && r.department_id === S.user.department_id);
  const related   = recommend(S).filter(x => x.resource.id !== r.id && (x.resource.topic === r.topic || x.resource.subject === r.subject)).slice(0, 4);

  const viewer = {
    video: `<video id="player" controls controlsList="nodownload" playsinline preload="metadata" src="${esc(S.fileUrl)}"></video>`,
    pdf:   `<iframe class="docframe" src="${esc(S.fileUrl)}" title="${esc(r.title)}"></iframe>`,
    image: `<img class="imgview" src="${esc(S.fileUrl)}" alt="${esc(r.title)}">`,
    office: `<div class="office"><div class="ico">${TYPE_ICON[r.resource_type]}</div><b>${esc(r.file_name)}</b>
             <span class="mut">${fileSize(r.size_bytes || 0)} · Browsers cannot preview Office files, so download it from LearnIQ.</span></div>`
  }[kind];

  return `
  <div class="watch">
    <div>
      <div class="${kind === "video" ? "player" : "viewer"}">${viewer}</div>
      <h1>${esc(r.title)}</h1>
      <div class="row between">
        <div><b>${esc(r.uploader_name)}</b>
          <div class="mut">${deptName(r.department_id)} · Semester ${r.semester} · ${esc(r.subject)} › ${esc(r.topic)} · ${LEVELS[r.level]} · ${fmtDate(r.created_at)} · ${r.views} views</div></div>
        <div class="row">
          ${kind !== "video" ? `<a class="btn" href="${esc(S.fileUrl)}" download="${esc(r.file_name)}">⬇ Download</a>` : ""}
          <button class="btn ${progress && progress.completed ? "done" : ""}" data-act="complete" data-id="${r.id}">${progress && progress.completed ? "✓ Completed" : "Mark as completed"}</button>
          ${manage ? `<a class="btn" href="#/upload/${r.id}">Edit</a><button class="btn danger" data-act="deleteResource" data-id="${r.id}">Delete</button>` : ""}
        </div>
      </div>
      <p class="desc">${esc(r.description) || "<span class='mut'>No description.</span>"}</p>

      ${quizSection(r, progress)}

      <h2>Ratings & reviews ${rating.count ? `<span class="mut">${rating.avg.toFixed(1)} ★ (${rating.count})</span>` : ""}</h2>
      ${owner ? "" : `
      <form id="reviewForm" data-id="${r.id}" class="review-form">
        <select name="rating">${[5, 4, 3, 2, 1].map(n => `<option value="${n}">${"★".repeat(n)}</option>`).join("")}</select>
        <input name="comment" placeholder="Was this helpful?" maxlength="300">
        <button class="btn">Post</button>
      </form>`}
      ${reviews.map(x => `<div class="review">${stars(x.rating)} <b>${esc(x.user_name)}</b><div>${esc(x.comment)}</div></div>`).join("") || `<p class="mut">No reviews yet.</p>`}
    </div>
    <aside><h3>Up next</h3>${related.map(x => resourceCard(x.resource)).join("") || `<p class="mut">More material will appear here.</p>`}</aside>
  </div>`;
}

function quizSection(r, progress) {
  const questions = QUESTIONS.filter(q => q[0] === r.topic);
  if (!questions.length) return "";
  const quiz = S.quiz;
  return `
  <div class="card">
    <h3>Test yourself · ${esc(r.topic)}</h3>
    ${progress && progress.quiz_total ? `<p class="mut">Last result: ${progress.quiz_correct}/${progress.quiz_total}</p>` : ""}
    ${questions.map((q, i) => `
      <div class="q"><b>${i + 1}. ${esc(q[1])}</b>
        ${q[2].map((opt, j) => `
          <label class="opt ${quiz.done ? (j === q[3] ? "right" : quiz.answers[i] === j ? "wrong" : "") : ""}">
            <input type="radio" name="q${i}" data-q="${i}" value="${j}" ${quiz.answers[i] === j ? "checked" : ""} ${quiz.done ? "disabled" : ""}>${esc(opt)}
          </label>`).join("")}
        ${quiz.done ? `<div class="mut">💡 ${esc(q[4])}</div>` : ""}
      </div>`).join("")}
    ${quiz.done ? `<button class="btn" data-act="retake">Retake quiz</button>`
                : `<button class="btn primary" data-act="submitQuiz" data-id="${r.id}">Submit answers</button>`}
  </div>`;
}

/* ---------- My progress ------------------------------------------------------- */
function libraryView() {
  const mastery = topicMastery(S.progress, S.resources);
  const list = rows => rows.map(p => S.resources.find(r => r.id === p.resource_id)).filter(Boolean).map(r => resourceCard(r, { progress: S.progress.find(p => p.resource_id === r.id) })).join("");
  const started = S.progress.filter(p => !p.completed && (p.position_sec > 0 || p.quiz_total));
  const done = S.progress.filter(p => p.completed);
  return `
    <h2>My progress</h2>
    <div class="stats">
      <div class="stat"><span class="mut">Completed</span><b>${done.length}</b></div>
      <div class="stat"><span class="mut">In progress</span><b>${started.length}</b></div>
      <div class="stat"><span class="mut">Quizzes taken</span><b>${S.progress.filter(p => p.quiz_total).length}</b></div>
    </div>
    <div class="card"><h3>Topic mastery</h3>
      ${Object.keys(mastery).map(t => { const m = mastery[t], pct = Math.round(m.correct / m.total * 100);
        return `<div class="br"><div class="row between"><span>${esc(t)}</span><b>${m.correct}/${m.total}</b></div><div class="pg"><i style="width:${pct}%"></i></div></div>`; }).join("")
        || `<p class="mut">Take a quiz under a lesson to see your mastery here.</p>`}
    </div>
    <h2>In progress</h2><div class="grid">${list(started) || empty("Nothing in progress.")}</div>
    <h2>Completed</h2><div class="grid">${list(done) || empty("No completed lessons yet.")}</div>`;
}

/* ---------- Upload / edit (teachers, department admins, admins) ---------------- */
function uploadView(editId) {
  const u = S.user;
  if (!["teacher", "admin", "dept_admin"].includes(u.role)) return empty("Only verified teachers can upload. Apply in your <a href='#/profile'>profile</a>.");
  if (!u.department_id && u.role !== "admin") return empty("Choose your department in your <a href='#/profile'>profile</a> first.");
  const e = S.resources.find(r => r.id === editId) || {};
  const dept = e.department_id || u.department_id;
  const names = [...new Set(S.subjects.filter(s => u.role === "admin" || s.department_id === dept).map(s => s.name))];
  const opt = (list, selected) => Object.entries(list).map(([k, v]) => `<option value="${k}" ${k === selected ? "selected" : ""}>${v}</option>`).join("");
  const accept = CONFIG.FILES.resources.ext.map(x => "." + x).join(",");

  return `
    <h2>${e.id ? "Edit resource" : "Upload a resource"}</h2>
    <form id="resourceForm" class="card narrow" data-id="${e.id || ""}">
      <label>Title<input name="title" value="${esc(e.title)}" required maxlength="140"></label>
      <label>Description<textarea name="description" rows="3" maxlength="800">${esc(e.description)}</textarea></label>
      <div class="cols">
        <label>Resource type<select name="resource_type">${opt(RESOURCE_TYPES, e.resource_type)}</select></label>
        <label>Department<select name="department_id" ${u.role === "admin" ? "" : "disabled"}>${S.departments.map(d => `<option value="${d.id}" ${d.id === dept ? "selected" : ""}>${esc(d.code)}</option>`).join("")}</select></label>
        <label>Semester<select name="semester">${[1, 2, 3, 4, 5, 6, 7, 8].map(n => `<option ${n === e.semester ? "selected" : ""}>${n}</option>`).join("")}</select></label>
        <label>Subject<input name="subject" list="subjectList" value="${esc(e.subject)}" required></label>
        <label>Topic<input name="topic" list="topicList" value="${esc(e.topic)}" required></label>
        <label>Level<select name="level">${[1, 2, 3].map(n => `<option value="${n}" ${n === e.level ? "selected" : ""}>${LEVELS[n]}</option>`).join("")}</select></label>
        <label>Length (minutes)<input name="minutes" type="number" min="1" max="600" value="${e.minutes || 10}"></label>
        <label>Who can see it<select name="visibility">${opt(VISIBILITY, e.visibility)}</select></label>
      </div>
      <datalist id="subjectList">${names.map(n => `<option>${esc(n)}</option>`).join("")}</datalist>
      <datalist id="topicList">${[...new Set(QUESTIONS.map(q => q[0]))].map(t => `<option>${t}</option>`).join("")}</datalist>
      <label>${e.id ? "Replace file (optional)" : "File"}<input name="file" type="file" accept="${accept}" ${e.id ? "" : "required"}></label>
      <p class="mut">Max ${CONFIG.FILES.resources.maxMB} MB · PDF, PPT/PPTX, DOC/DOCX, images, MP4/WebM video. Upload only material you have the right to share.
        ${e.id ? `<br>Current file: ${esc(e.file_name)}` : ""}</p>
      <div class="row"><button class="btn primary">${e.id ? "Save changes" : "Upload & publish"}</button>${e.id ? `<a class="btn" href="#/mine">Cancel</a>` : ""}</div>
    </form>`;
}

function mineView() {
  const mine = S.resources.filter(r => r.uploader_id === S.user.id);
  return `
    <div class="row between"><h2>My uploads</h2><a class="btn primary" href="#/upload">+ Upload</a></div>
    <div class="card"><table>
      <tr><th>Title</th><th>Type</th><th>Visible to</th><th>Views</th><th></th></tr>
      ${mine.map(r => `<tr><td><a href="#/resource/${r.id}">${esc(r.title)}</a></td><td>${RESOURCE_TYPES[r.resource_type]}</td><td>${VISIBILITY[r.visibility]}</td><td>${r.views}</td>
        <td><a href="#/upload/${r.id}">Edit</a> · <button class="link" data-act="deleteResource" data-id="${r.id}">Delete</button></td></tr>`).join("")
        || `<tr><td colspan="5" class="mut">You have not uploaded anything yet.</td></tr>`}
    </table></div>`;
}
