/* ==========================================================================
   Application controller: state, page shell, router and start-up
   ========================================================================== */

const S = {
  user: null, recovery: false,
  departments: [], subjects: [], resources: [], progress: [], reviews: [], applications: [],
  notices: [], items: [], claims: [], notifications: [], profiles: [],
  q: "", fType: "", fSubject: "", lf: { kind: "all", cat: "", q: "" },
  quiz: { id: null, answers: {}, done: false },
  fileUrl: "", lfUrls: {}, viewed: new Set()
};
let lastRoute = "";

/* ---------- Data loading ------------------------------------------------------- */
async function loadData() {
  const staff = ["admin", "dept_admin"].includes(S.user.role);
  [S.resources, S.progress, S.reviews, S.notices, S.items, S.claims, S.notifications, S.applications, S.subjects, S.profiles] =
    await Promise.all([
      Api.listResources(), Api.listProgress(), Api.listReviews(), Api.listNotices(), Api.listItems(),
      Api.listClaims(), Api.listNotifications(), Api.listApplications(), Api.listSubjects(),
      staff ? Api.listProfiles() : Promise.resolve([])
    ]);
}

async function enterApp() {
  await loadData();
  history.replaceState(null, "", "#/");
  render();
}

/* ---------- Page shell (sidebar + top bar) ------------------------------------- */
function shell(content, active) {
  const u = S.user;
  const unread = S.notifications.filter(n => !n.read).length;
  const link = (href, icon, label, key) => `<a href="${href}" class="${active === key ? "on" : ""}">${icon} <span>${label}</span></a>`;
  return `
  <div class="shell">
    <aside class="side">
      <a class="logo" href="#/">Learn<b>IQ</b></a>
      <nav>
        ${link("#/", "🏠", "Learn", "home")}
        ${link("#/library", "📈", "My progress", "library")}
        ${link("#/lostfound", "🔎", "Lost & Found", "lostfound")}
        ${link("#/notices", "📢", "Notice board", "notices")}
        ${["teacher", "admin", "dept_admin"].includes(u.role) ? link("#/upload", "⬆", "Upload", "upload") + link("#/mine", "🗂", "My uploads", "mine") : ""}
        ${["admin", "dept_admin"].includes(u.role) ? link("#/admin", "🛡", "Administration", "admin") : ""}
        ${link("#/profile", "👤", "Profile", "profile")}
      </nav>
      <button class="link signout" data-act="logout">Sign out</button>
    </aside>
    <div class="content">
      <header class="top">
        <form id="searchForm" class="search"><input id="q" placeholder="Search lectures, notes, teachers" value="${esc(S.q)}"><button aria-label="Search">🔍</button></form>
        <a class="bell" href="#/notifications" aria-label="Notifications">🔔${unread ? `<span class="count">${unread}</span>` : ""}</a>
        <span class="who">${esc(u.name.split(" ")[0])} · <i>${ROLE_LABEL[u.role]}</i></span>
      </header>
      <main>${content}</main>
    </div>
  </div>`;
}

/* ---------- Router ------------------------------------------------------------- */
async function render() {
  const app = $("#app");
  if (!Api.configured) { app.innerHTML = setupView(); return; }
  const [page = "", arg] = location.hash.replace(/^#\/?/, "").split("/");
  if (S.recovery) { app.innerHTML = recoveryView(); return; }
  if (!S.user)    { app.innerHTML = authView(page === "auth" && arg === "signup" ? "signup" : "login"); return; }

  $("main") && $("main").classList.add("busy");
  let html, active = page || "home";
  try {
    switch (page) {
      case "resource": {
        const r = S.resources.find(x => x.id === arg);
        if (S.quiz.id !== arg) S.quiz = { id: arg, answers: {}, done: false };
        if (r) {
          S.fileUrl = await Api.signedUrl("resources", r.file_path);
          if (!S.viewed.has(arg)) { S.viewed.add(arg); Api.bumpViews(arg); r.views++; }
        }
        html = resourceView(r); active = "home"; break;
      }
      case "upload":        html = uploadView(arg); break;
      case "mine":          html = mineView(); break;
      case "library":       html = libraryView(); break;
      case "lostfound": {
        S.lfUrls = await Api.signedUrls("lostfound", S.items.map(i => i.image_path).filter(Boolean));
        html = arg ? lfDetailView(S.items.find(i => i.id === arg)) : lostFoundView(); break;
      }
      case "notices":       html = noticesView(); break;
      case "notifications": html = notificationsView(); break;
      case "admin":         html = adminView(); break;
      case "profile":       html = profileView(); break;
      default:              html = homeView(); active = "home";
    }
  } catch (error) {
    html = empty(`⚠ ${esc(error.message)}`);
  }
  app.innerHTML = shell(html, active);
  if (location.hash !== lastRoute) { scrollTo(0, 0); lastRoute = location.hash; }
  if (page === "resource") attachPlayer(S.resources.find(x => x.id === arg));
}

/* ---------- Start-up ----------------------------------------------------------- */
(async function boot() {
  if (!Api.configured) { render(); return; }
  try {
    S.departments = await Api.listDepartments();
    Api.onAuth(event => { if (event === "PASSWORD_RECOVERY") { S.recovery = true; render(); } });
    S.user = await Api.session();
    if (S.user) await loadData();
  } catch (error) {
    $("#app").innerHTML = empty(`⚠ Could not reach Supabase: ${esc(error.message)}<br>Check js/config.js and that schema.sql was run.`);
    return;
  }
  addEventListener("hashchange", render);
  render();
})();
