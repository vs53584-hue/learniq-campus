/* ==========================================================================
   UI helpers and reusable components (no business logic)
   ========================================================================== */

const $ = (selector, root = document) => root.querySelector(selector);

const esc = text => String(text ?? "").replace(/[&<>"']/g, ch =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));

const fmtDate  = iso => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
const length   = m => m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m} min`;
const fileSize = b => b > 1048576 ? (b / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(b / 1024)) + " KB";
const extOf    = name => (name.split(".").pop() || "").toLowerCase();

// How the browser should display a stored file
function fileKind(name) {
  const ext = extOf(name);
  if (["mp4", "webm"].includes(ext)) return "video";
  if (ext === "pdf") return "pdf";
  if (["jpg", "jpeg", "png", "webp"].includes(ext)) return "image";
  return "office";
}

// Returns an error message, or "" when the file is acceptable
function validateFile(file, bucket, onlyExt) {
  const rules = CONFIG.FILES[bucket], ext = extOf(file.name);
  if (!rules.ext.includes(ext))                       return `.${ext} files are not allowed. Allowed: ${rules.ext.join(", ")}`;
  if (onlyExt && !onlyExt.includes(ext))              return `This resource type needs: ${onlyExt.join(", ")}`;
  if (file.size > rules.maxMB * 1048576)              return `File is too large (${fileSize(file.size)}). Maximum is ${rules.maxMB} MB.`;
  return "";
}

let toastTimer;
function toast(message) {
  const el = $("#toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 3500);
}

function busy(button, text) { button.dataset.label = button.textContent; button.textContent = text; button.disabled = true; }
function idle(button)       { button.textContent = button.dataset.label; button.disabled = false; }

function openDialog(html) { const d = $("#dialog"); d.innerHTML = html; d.showModal(); return d; }

const stars = avg => `<span class="stars">${"★".repeat(Math.round(avg))}${"☆".repeat(5 - Math.round(avg))}</span>`;
const empty = message => `<div class="empty">${message}</div>`;
const deptName = id => (S.departments.find(d => d.id === id) || {}).code || "–";

const TYPE_ICON = { video: "▶", notes: "📄", ppt: "📊", doc: "📝", paper: "📑", assignment: "✍", reference: "📚", image: "🖼" };

function resourceCard(resource, { why = "", progress = null } = {}) {
  const rating = ratingOf(resource.id, S.reviews);
  const pct = progress && progress.position_sec && !progress.completed ? Math.min(100, progress.position_sec / (resource.minutes * 60) * 100) : 0;
  return `
    <a class="rcard" href="#/resource/${resource.id}">
      <div class="rthumb t-${resource.resource_type}">
        <span class="ico">${TYPE_ICON[resource.resource_type]}</span>
        <span class="dur">${length(resource.minutes)}</span>
        ${progress && progress.completed ? '<span class="badge done">✓ Completed</span>' : ""}
        ${resource.visibility !== "university" ? `<span class="badge vis">${VISIBILITY[resource.visibility]}</span>` : ""}
        ${pct ? `<i class="pbar" style="width:${pct}%"></i>` : ""}
      </div>
      <h3>${esc(resource.title)}</h3>
      <div class="mut">${esc(resource.uploader_name)} · ${deptName(resource.department_id)} · Sem ${resource.semester}</div>
      <div class="mut">${esc(resource.subject)} › ${esc(resource.topic)} · ${RESOURCE_TYPES[resource.resource_type]}</div>
      <div class="mut">${rating.count ? `${stars(rating.avg)} ${rating.avg.toFixed(1)} (${rating.count})` : "No ratings yet"} · ${resource.views} views</div>
      ${why ? `<div class="why">Why: ${esc(why)}</div>` : ""}
    </a>`;
}
