/* ==========================================================================
   Views: campus life – lost & found, notice board, notifications
   ========================================================================== */

/* ---------- Lost & found ------------------------------------------------------ */
function lfCard(item) {
  const url = item.image_path && S.lfUrls[item.image_path];
  return `
    <a class="rcard" href="#/lostfound/${item.id}">
      <div class="lfimg">
        ${url ? `<img src="${esc(url)}" alt="" loading="lazy">` : `<span class="ico">${item.kind === "lost" ? "❓" : "📦"}</span>`}
        <span class="badge ${item.kind}">${item.kind.toUpperCase()}</span>
        ${item.status === "resolved" ? '<span class="badge done">Resolved</span>' : ""}
      </div>
      <h3>${esc(item.title)}</h3>
      <div class="mut">📍 ${esc(item.location)} · ${fmtDate(item.event_date)}</div>
      <div class="mut">${esc(item.category)} · reported by ${esc(item.user_name)}</div>
    </a>`;
}

function lostFoundView() {
  const f = S.lf, q = f.q.trim().toLowerCase();
  const items = S.items.filter(i =>
    (f.kind === "all" || i.kind === f.kind) && (!f.cat || i.category === f.cat) &&
    (!q || `${i.title} ${i.description} ${i.location}`.toLowerCase().includes(q)));
  const chip = (value, label) => `<button class="chip ${f.kind === value ? "on" : ""}" data-act="lfKind" data-value="${value}">${label}</button>`;
  return `
    <div class="row between"><h2>Lost & Found</h2><button class="btn primary" data-act="newItem">+ Report an item</button></div>
    <div class="filters">
      ${chip("all", "All")}${chip("lost", "Lost")}${chip("found", "Found")}
      <select data-filter="lfCat"><option value="">All categories</option>${LF_CATEGORIES.map(c => `<option ${f.cat === c ? "selected" : ""}>${c}</option>`).join("")}</select>
      <input id="lfSearch" placeholder="Search items, places…" value="${esc(f.q)}" style="max-width:240px">
    </div>
    <div class="grid">${items.map(lfCard).join("") || empty("No reports match. Be the first to report an item.")}</div>`;
}

function newItemForm() {
  return `
    <h3>Report an item</h3>
    <form id="lfForm">
      <div class="roles">
        <label class="role"><input type="radio" name="kind" value="lost" checked><span>❓ I lost something</span></label>
        <label class="role"><input type="radio" name="kind" value="found"><span>📦 I found something</span></label>
      </div>
      <label>What is it?<input name="title" required maxlength="100" placeholder="e.g. Black wallet with college ID"></label>
      <div class="cols">
        <label>Category<select name="category">${LF_CATEGORIES.map(c => `<option>${c}</option>`).join("")}</select></label>
        <label>Date<input name="event_date" type="date" required max="${new Date().toISOString().slice(0, 10)}" value="${new Date().toISOString().slice(0, 10)}"></label>
      </div>
      <label>Where?<input name="location" required maxlength="100" placeholder="e.g. Library, 2nd floor"></label>
      <label>Description<textarea name="description" rows="3" maxlength="500" placeholder="Colour, brand, marks… (do not write private numbers)"></textarea></label>
      <label>Photo (optional, max ${CONFIG.FILES.lostfound.maxMB} MB)<input name="photo" type="file" accept="image/jpeg,image/png,image/webp"></label>
      <div class="row"><button class="btn primary">Submit report</button><button type="button" class="btn" data-act="closeDialog">Cancel</button></div>
    </form>`;
}

function lfDetailView(item) {
  if (!item) return empty("Report not found. <a href='#/lostfound'>Back</a>");
  const url = item.image_path && S.lfUrls[item.image_path];
  const mine = item.user_id === S.user.id, admin = S.user.role === "admin";
  const claims = S.claims.filter(c => c.item_id === item.id);
  const myClaim = claims.find(c => c.claimant_id === S.user.id);
  const matches = matchSuggestions(item, S.items);

  const claimBlock = mine || admin
    ? `<h3>Claims (${claims.length})</h3>${claims.map(c => `
        <div class="card"><b>${esc(c.claimant_name)}</b> <span class="tag">${c.status}</span>
          <p>Proof given: ${esc(c.proof)}</p>${c.contact ? `<p class="mut">Contact: ${esc(c.contact)}</p>` : ""}
          ${c.status === "pending" ? `<div class="row"><button class="btn primary" data-act="claimStatus" data-id="${c.id}" data-item="${item.id}" data-status="approved">Approve – this is the owner</button>
            <button class="btn" data-act="claimStatus" data-id="${c.id}" data-item="${item.id}" data-status="rejected">Reject</button></div>` : ""}</div>`).join("") || `<p class="mut">No claims yet.</p>`}`
    : myClaim ? `<div class="card"><b>Your claim</b> <span class="tag">${myClaim.status}</span><p class="mut">The reporter will review your proof and contact you.</p></div>`
    : item.status === "open" ? `
        <form id="claimForm" class="card" data-id="${item.id}">
          <h3>${item.kind === "found" ? "This is mine" : "I found this"}</h3>
          <label>Proof / identifying detail<textarea name="proof" rows="3" required minlength="10" maxlength="400" placeholder="Describe something only the owner would know"></textarea></label>
          <label>How can the reporter reach you? (shown only to them)<input name="contact" maxlength="80" placeholder="Phone or email"></label>
          <button class="btn primary">Send claim</button>
        </form>` : "";

  return `
    <a href="#/lostfound">← All reports</a>
    <div class="two">
      <div>${url ? `<img class="imgview" src="${esc(url)}" alt="">` : `<div class="lfimg big"><span class="ico">${item.kind === "lost" ? "❓" : "📦"}</span></div>`}</div>
      <div>
        <span class="badge inline ${item.kind}">${item.kind.toUpperCase()}</span> ${item.status === "resolved" ? '<span class="tag">Resolved</span>' : ""}
        <h1>${esc(item.title)}</h1>
        <p>${esc(item.description) || "<span class='mut'>No description.</span>"}</p>
        <p class="mut">📍 ${esc(item.location)} · ${fmtDate(item.event_date)} · ${esc(item.category)}<br>Reported by ${esc(item.user_name)} on ${fmtDate(item.created_at)}</p>
        ${mine || admin ? `<div class="row">
          ${item.status === "open" ? `<button class="btn" data-act="resolveItem" data-id="${item.id}">Mark as resolved</button>` : ""}
          <button class="btn danger" data-act="deleteItem" data-id="${item.id}">Delete report</button></div>` : ""}
        ${claimBlock}
      </div>
    </div>
    ${matches.length ? `<h2>Possible matches <span class="mut">(text matching on category, words, place and date)</span></h2>
      <div class="grid">${matches.map(m => lfCard(m.item)).join("")}</div>` : ""}`;
}

/* ---------- Notice board ------------------------------------------------------- */
function noticesView() {
  const u = S.user, canPost = u.role === "admin" || u.role === "dept_admin";
  const form = !canPost ? "" : `
    <form id="noticeForm" class="card">
      <h3>Publish an official notice</h3>
      <label>Title<input name="title" required maxlength="140"></label>
      <label>Message<textarea name="body" rows="3" required maxlength="1500"></textarea></label>
      <div class="cols">
        <label>Category<select name="category">${Object.entries(NOTICE_CATEGORIES).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select></label>
        <label>Audience<select name="scope">
          ${u.role === "admin" ? `<option value="all">Whole university</option>` : ""}
          <option value="dept">${esc(deptName(u.department_id))} department only</option></select></label>
      </div>
      <button class="btn primary">Publish notice</button>
    </form>`;
  return `
    <h2>Notice board</h2>${form}
    ${S.notices.map(n => `
      <div class="card notice ${n.category}">
        <div class="row between"><b>${esc(n.title)}</b><span class="tag">${NOTICE_CATEGORIES[n.category]} · ${n.department_id ? deptName(n.department_id) : "University"}</span></div>
        <p>${esc(n.body)}</p>
        <div class="row between"><span class="mut">${esc(n.author_name)} · ${fmtDate(n.created_at)}</span>
          ${n.author_id === u.id || u.role === "admin" ? `<button class="link" data-act="deleteNotice" data-id="${n.id}">Delete</button>` : ""}</div>
      </div>`).join("") || empty("No notices yet.")}`;
}

/* ---------- Notifications ------------------------------------------------------ */
function notificationsView() {
  return `
    <div class="row between"><h2>Notifications</h2><button class="btn" data-act="markRead">Mark all as read</button></div>
    ${S.notifications.map(n => `
      <a class="card notif ${n.read ? "" : "unread"}" href="${esc(n.link || "#/notifications")}">
        <b>${esc(n.title)}</b><span>${esc(n.body)}</span><span class="mut">${fmtDate(n.created_at)}</span>
      </a>`).join("") || empty("You are all caught up.")}`;
}
