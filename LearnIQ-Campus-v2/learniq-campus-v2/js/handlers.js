/* ==========================================================================
   User actions: form submissions, button clicks and the video progress tracker
   ========================================================================== */

const showAuthError = message => { const el = $("#authError"); el.textContent = message; el.hidden = false; };
const reload = async (...loaders) => { await loadData(); render(); };

/* ---------- Video player: resume position + automatic completion ---------------- */
function attachPlayer(resource) {
  const video = $("#player");
  if (!video || !resource) return;
  const row = () => {
    let p = S.progress.find(x => x.resource_id === resource.id);
    if (!p) { p = { resource_id: resource.id, completed: false, position_sec: 0, quiz_correct: 0, quiz_total: 0 }; S.progress.push(p); }
    return p;
  };
  let lastSave = 0;
  const persist = async (extra = {}) => {
    const p = row();
    Object.assign(p, { position_sec: Math.floor(video.currentTime) }, extra);
    try { await Api.saveProgress({ resource_id: resource.id, position_sec: p.position_sec, completed: p.completed }); } catch (e) { /* offline: try again later */ }
  };
  video.addEventListener("loadedmetadata", () => {
    const p = row();
    if (p.position_sec > 5 && !p.completed && p.position_sec < video.duration - 5) video.currentTime = p.position_sec;   // resume
  });
  video.addEventListener("timeupdate", () => {
    if (Date.now() - lastSave < 10000) return;
    lastSave = Date.now();
    persist(video.duration && video.currentTime / video.duration > 0.9 ? { completed: true } : {});
  });
  video.addEventListener("pause", () => persist());
  video.addEventListener("ended", () => persist({ completed: true, position_sec: 0 }));
}

/* ---------- Forms ---------------------------------------------------------------- */
const forms = {
  async authForm(form, data) {
    const signup = form.dataset.mode === "signup";
    $("#authError").hidden = true;
    if (signup && !(data.name || "").trim())       return showAuthError("Please enter your name.");
    if (signup && !data.department_id)             return showAuthError("Please choose your department.");
    if (!/^\S+@\S+\.\S+$/.test(data.email || ""))  return showAuthError("Enter a valid email address.");
    if ((data.password || "").length < 8)          return showAuthError("Password must be at least 8 characters.");

    const button = $("#authSubmit");
    busy(button, "Please wait…");
    try {
      S.user = signup
        ? await Api.signUp({ email: data.email.trim(), password: data.password, name: data.name.trim(), department_id: data.department_id, semester: +data.semester })
        : await Api.signIn(data.email.trim(), data.password);
      if (!S.user) { showAuthError("Account created. Check your email and click the confirmation link, then sign in."); idle(button); return; }
      await enterApp();
    } catch (error) { showAuthError(error.message); idle(button); }
  },

  async recoverForm(form, data) {
    if ((data.password || "").length < 8) return toast("Password must be at least 8 characters.");
    await Api.setNewPassword(data.password);
    S.recovery = false;
    toast("Password updated.");
    S.user = await Api.session();
    if (S.user) await enterApp(); else render();
  },

  searchForm() {
    S.q = $("#q").value; S.fType = ""; S.fSubject = "";
    if (location.hash !== "#/") location.hash = "#/"; else render();
  },

  async reviewForm(form, data) {
    await Api.addReview({ resource_id: form.dataset.id, rating: +data.rating, comment: data.comment.trim(), user_name: S.user.name });
    S.reviews = await Api.listReviews();
    toast("Thanks for your review!");
    render();
  },

  async resourceForm(form, data) {
    const editing = S.resources.find(r => r.id === form.dataset.id);
    const file = form.querySelector("[name=file]").files[0];
    const department_id = data.department_id || S.user.department_id;
    if (!department_id) return toast("Choose a department first.");
    if (!editing && !file) return toast("Choose a file to upload.");
    if (file) { const problem = validateFile(file, "resources", TYPE_EXT[data.resource_type]); if (problem) return toast(problem); }

    const button = form.querySelector("button.primary");
    busy(button, file ? "Uploading… please wait" : "Saving…");
    try {
      let file_path = editing && editing.file_path, fileInfo = {};
      if (file) {
        file_path = await Api.uploadFile("resources", file);
        fileInfo = { file_name: file.name, mime_type: file.type, size_bytes: file.size };
      }
      await Api.saveResource({
        id: editing && editing.id,
        ...(editing ? {} : { uploader_name: S.user.name }),
        title: data.title.trim(), description: data.description.trim(), department_id,
        semester: +data.semester, subject: data.subject.trim(), topic: data.topic.trim(),
        resource_type: data.resource_type, level: +data.level, minutes: +data.minutes, visibility: data.visibility,
        file_path, ...fileInfo
      });
      if (file && editing) await Api.removeFile("resources", editing.file_path);       // old file replaced
      await loadData();
      toast(editing ? "Resource updated." : "Resource published!");
      location.hash = "#/mine";
    } catch (error) { toast("Upload failed: " + error.message); idle(button); }
  },

  async profileForm(form, data) {
    const patch = { name: data.name.trim(), semester: +data.semester, level: +data.level, daily_min: +data.daily_min,
                    interests: new FormData(form).getAll("interests") };
    if (data.department_id) patch.department_id = data.department_id;
    S.user = await Api.updateProfile(patch);
    toast("Profile saved. Recommendations updated.");
    render();
  },

  async applyForm(form, data) {
    await Api.applyTeacher({ department_id: data.department_id, staff_id: data.staff_id.trim(), note: data.note.trim() });
    S.applications = await Api.listApplications();
    toast("Application sent for review.");
    render();
  },

  async lfForm(form, data) {
    const photo = form.querySelector("[name=photo]").files[0];
    if (photo) { const problem = validateFile(photo, "lostfound"); if (problem) return toast(problem); }
    const button = form.querySelector("button.primary");
    busy(button, "Submitting…");
    try {
      const image_path = photo ? await Api.uploadFile("lostfound", photo) : null;
      await Api.addItem({ kind: data.kind, title: data.title.trim(), description: data.description.trim(), category: data.category,
                          location: data.location.trim(), event_date: data.event_date, image_path, user_name: S.user.name });
      $("#dialog").close();
      S.items = await Api.listItems();
      toast("Report submitted.");
      render();
    } catch (error) { toast("Could not submit: " + error.message); idle(button); }
  },

  async claimForm(form, data) {
    await Api.addClaim({ item_id: form.dataset.id, proof: data.proof.trim(), contact: data.contact.trim(), claimant_name: S.user.name });
    S.claims = await Api.listClaims();
    toast("Claim sent. The reporter has been notified.");
    render();
  },

  async noticeForm(form, data) {
    await Api.addNotice({ title: data.title.trim(), body: data.body.trim(), category: data.category,
                          department_id: data.scope === "dept" ? S.user.department_id : null, author_name: S.user.name });
    S.notices = await Api.listNotices();
    toast("Notice published.");
    render();
  },

  async deptForm(form, data) {
    await Api.addDepartment({ code: data.code.trim().toUpperCase(), name: data.name.trim() });
    S.departments = await Api.listDepartments();
    toast("Department added.");
    render();
  },

  async subjectForm(form, data) {
    await Api.addSubject({ department_id: data.department_id, semester: +data.semester, name: data.name.trim() });
    S.subjects = await Api.listSubjects();
    toast("Subject added.");
    render();
  }
};

document.addEventListener("submit", async event => {
  event.preventDefault();
  const form = event.target, handler = forms[form.id];
  if (!handler) return;
  try { await handler(form, Object.fromEntries(new FormData(form))); }
  catch (error) { toast("Something went wrong: " + error.message); }
});

/* ---------- Buttons -------------------------------------------------------------- */
const actions = {
  togglePw(el) { const input = el.previousElementSibling; input.type = input.type === "password" ? "text" : "password"; },

  async forgot() {
    const email = $("#authForm [name=email]").value.trim();
    if (!email) return showAuthError("Enter your email above first.");
    await Api.resetPassword(email);
    toast("If that email is registered, a reset link has been sent.");
  },

  async logout() {
    await Api.signOut();
    Object.assign(S, { user: null, resources: [], progress: [], reviews: [], notices: [], items: [], claims: [], notifications: [], applications: [], profiles: [], q: "" });
    history.replaceState(null, "", "#/auth/login");
    render();
  },

  clearFilters() { S.q = ""; S.fType = ""; S.fSubject = ""; render(); },
  lfKind(el)     { S.lf.kind = el.dataset.value; render(); },
  newItem()      { openDialog(newItemForm()); },
  closeDialog()  { $("#dialog").close(); },

  async complete(el) {
    const current = S.progress.find(p => p.resource_id === el.dataset.id);
    await Api.saveProgress({ resource_id: el.dataset.id, completed: !(current && current.completed) });
    S.progress = await Api.listProgress();
    render();
  },

  async submitQuiz(el) {
    const resource = S.resources.find(r => r.id === el.dataset.id);
    const questions = QUESTIONS.filter(q => q[0] === resource.topic);
    if (Object.keys(S.quiz.answers).length < questions.length) return toast("Answer every question first.");
    const correct = questions.filter((q, i) => S.quiz.answers[i] === q[3]).length;
    await Api.saveProgress({ resource_id: resource.id, quiz_correct: correct, quiz_total: questions.length });
    S.progress = await Api.listProgress();
    S.quiz.done = true;
    toast(`You scored ${correct}/${questions.length}`);
    render();
  },
  retake() { S.quiz = { id: S.quiz.id, answers: {}, done: false }; render(); },

  async deleteResource(el) {
    const resource = S.resources.find(r => r.id === el.dataset.id);
    if (!confirm(`Delete “${resource.title}” and its file permanently?`)) return;
    await Api.deleteResource(resource);
    await loadData();
    toast("Resource deleted.");
    if (location.hash.startsWith("#/resource")) location.hash = "#/mine"; else render();
  },

  async claimStatus(el) {
    await Api.setClaimStatus(el.dataset.id, el.dataset.status);
    if (el.dataset.status === "approved") await Api.updateItem(el.dataset.item, { status: "resolved" });
    [S.items, S.claims] = await Promise.all([Api.listItems(), Api.listClaims()]);
    toast("Claim " + el.dataset.status + ".");
    render();
  },
  async resolveItem(el) { await Api.updateItem(el.dataset.id, { status: "resolved" }); S.items = await Api.listItems(); render(); },
  async deleteItem(el) {
    const item = S.items.find(i => i.id === el.dataset.id);
    if (!confirm("Delete this report permanently?")) return;
    await Api.deleteItem(item);
    S.items = await Api.listItems();
    location.hash = "#/lostfound";
  },

  async deleteNotice(el) {
    if (!confirm("Delete this notice?")) return;
    await Api.deleteNotice(el.dataset.id);
    S.notices = await Api.listNotices();
    render();
  },
  async markRead() { await Api.markAllRead(); S.notifications = await Api.listNotifications(); render(); },

  async reviewApp(el) {
    await Api.reviewApplication(el.dataset.id, el.dataset.approve === "1");
    await loadData();
    toast(el.dataset.approve === "1" ? "Teacher approved." : "Application rejected.");
    render();
  },
  async saveRole(el) {
    const row = el.closest("tr");
    await Api.setUserRole(row.dataset.user, $(".roleSel", row).value, $(".deptSel", row).value || null);
    S.profiles = await Api.listProfiles();
    toast("Role updated.");
    render();
  }
};

document.addEventListener("click", async event => {
  const el = event.target.closest("[data-act]");
  if (!el || !actions[el.dataset.act]) return;
  try { await actions[el.dataset.act](el); }
  catch (error) { toast("Something went wrong: " + error.message); }
});

document.addEventListener("change", event => {
  const t = event.target;
  if (t.dataset.q !== undefined) S.quiz.answers[+t.dataset.q] = +t.value;
  if (t.dataset.filter) { if (t.dataset.filter === "lfCat") S.lf.cat = t.value; else S[t.dataset.filter] = t.value; render(); }
});

document.addEventListener("input", async event => {
  if (event.target.id !== "lfSearch") return;
  S.lf.q = event.target.value;
  await render();
  const box = $("#lfSearch"); box.focus(); box.setSelectionRange(box.value.length, box.value.length);
});
