/* ==========================================================================
   Data-access layer – the ONLY file that talks to Supabase.
   Every function either returns data or throws an Error with a readable message.
   Security is enforced by Row Level Security in schema.sql, not by this code.
   ========================================================================== */

const configured = Boolean(CONFIG.SUPABASE_URL && CONFIG.SUPABASE_ANON_KEY);
const sb = configured ? window.supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY) : null;
let userId = null;

const unwrap   = ({ data, error }) => { if (error) throw new Error(error.message); return data; };
const newId    = () => (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(16).slice(2);
const safeName = name => name.replace(/[^\w.\-]+/g, "_").slice(-80);
const table    = name => sb.from(name);

const Api = {
  configured,

  /* ----- Authentication ---------------------------------------------------- */
  onAuth(callback) { sb.auth.onAuthStateChange(event => callback(event)); },

  async signUp({ email, password, name, department_id, semester }) {
    const { data, error } = await sb.auth.signUp({
      email, password,
      options: { data: { name, department_id, semester }, emailRedirectTo: location.origin + location.pathname }
    });
    if (error) throw new Error(error.message);
    return data.session ? this.session() : null;          // null => e-mail confirmation required
  },
  async signIn(email, password) {
    const { error } = await sb.auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.message);
    return this.session();
  },
  async signOut() { await sb.auth.signOut(); userId = null; },
  async resetPassword(email) {
    const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname });
    if (error) throw new Error(error.message);
  },
  async setNewPassword(password) {
    const { error } = await sb.auth.updateUser({ password });
    if (error) throw new Error(error.message);
  },
  async session() {
    const { data } = await sb.auth.getSession();
    if (!data.session) { userId = null; return null; }
    userId = data.session.user.id;
    const profile = unwrap(await table("profiles").select("*").eq("id", userId).maybeSingle());
    return profile ? { ...profile, email: data.session.user.email } : null;
  },
  async updateProfile(patch) { unwrap(await table("profiles").update(patch).eq("id", userId)); return this.session(); },

  /* ----- Reference data ---------------------------------------------------- */
  async listDepartments() { return unwrap(await table("departments").select("*").order("code")); },
  async listSubjects()    { return unwrap(await table("subjects").select("*").order("name")); },
  async addDepartment(row) { unwrap(await table("departments").insert(row)); },
  async addSubject(row)    { unwrap(await table("subjects").insert(row)); },

  /* ----- Resources + files ------------------------------------------------- */
  async listResources() { return unwrap(await table("resources").select("*").order("created_at", { ascending: false })); },
  async saveResource(row) {
    const { id, ...fields } = row;                         // new rows get their id from the database
    return id
      ? unwrap(await table("resources").update(fields).eq("id", id))
      : unwrap(await table("resources").insert({ ...fields, uploader_id: userId }));
  },
  async deleteResource(resource) {
    await this.removeFile("resources", resource.file_path);               // file first (policy needs the row to exist)
    unwrap(await table("resources").delete().eq("id", resource.id));
  },
  async bumpViews(id) { await sb.rpc("increment_views", { rid: id }); },

  async uploadFile(bucket, file) {
    const path = `${userId}/${newId()}-${safeName(file.name)}`;
    const { error } = await sb.storage.from(bucket).upload(path, file, { contentType: file.type, upsert: false });
    if (error) throw new Error(error.message);
    return path;
  },
  async removeFile(bucket, path) { if (path) await sb.storage.from(bucket).remove([path]); },
  async signedUrl(bucket, path, seconds = 3600) {
    const { data, error } = await sb.storage.from(bucket).createSignedUrl(path, seconds);
    if (error) throw new Error(error.message);
    return data.signedUrl;
  },
  async signedUrls(bucket, paths) {
    if (!paths.length) return {};
    const { data, error } = await sb.storage.from(bucket).createSignedUrls(paths, 3600);
    if (error) throw new Error(error.message);
    return Object.fromEntries(data.filter(d => d.signedUrl).map(d => [d.path, d.signedUrl]));
  },

  /* ----- Progress and reviews --------------------------------------------- */
  async listProgress() { return unwrap(await table("progress").select("*").eq("user_id", userId)); },
  async saveProgress(entry) {
    unwrap(await table("progress").upsert({ user_id: userId, updated_at: new Date().toISOString(), ...entry }, { onConflict: "user_id,resource_id" }));
  },
  async listReviews() { return unwrap(await table("reviews").select("*")); },
  async addReview(review) { unwrap(await table("reviews").upsert({ ...review, user_id: userId }, { onConflict: "user_id,resource_id" })); },

  /* ----- Teacher applications and roles ------------------------------------ */
  async listApplications() { return unwrap(await table("teacher_applications").select("*").order("created_at", { ascending: false })); },
  async applyTeacher(row)  { unwrap(await table("teacher_applications").insert({ ...row, user_id: userId })); },
  async reviewApplication(id, approve) { unwrap(await sb.rpc("review_teacher_application", { app: id, approve })); },
  async listProfiles() { return unwrap(await table("profiles").select("id,name,role,department_id,semester,created_at").order("created_at", { ascending: false })); },
  async setUserRole(target, role, dept) { unwrap(await sb.rpc("set_user_role", { target, new_role: role, dept })); },

  /* ----- Notices ----------------------------------------------------------- */
  async listNotices() { return unwrap(await table("notices").select("*").order("created_at", { ascending: false })); },
  async addNotice(row) { unwrap(await table("notices").insert({ ...row, author_id: userId })); },
  async deleteNotice(id) { unwrap(await table("notices").delete().eq("id", id)); },

  /* ----- Lost & found ------------------------------------------------------ */
  async listItems()  { return unwrap(await table("lost_found").select("*").order("created_at", { ascending: false })); },
  async addItem(row) { unwrap(await table("lost_found").insert({ ...row, user_id: userId })); },
  async updateItem(id, patch) { unwrap(await table("lost_found").update(patch).eq("id", id)); },
  async deleteItem(item) { await this.removeFile("lostfound", item.image_path); unwrap(await table("lost_found").delete().eq("id", item.id)); },
  async listClaims() { return unwrap(await table("lost_found_claims").select("*").order("created_at")); },
  async addClaim(row) { unwrap(await table("lost_found_claims").insert({ ...row, claimant_id: userId })); },
  async setClaimStatus(id, status) { unwrap(await table("lost_found_claims").update({ status }).eq("id", id)); },

  /* ----- Notifications ----------------------------------------------------- */
  async listNotifications() { return unwrap(await table("notifications").select("*").order("created_at", { ascending: false }).limit(40)); },
  async markAllRead() { unwrap(await table("notifications").update({ read: true }).eq("user_id", userId).eq("read", false)); }
};
