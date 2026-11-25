/* ==========================================================================
   Configuration  –  THIS IS THE ONLY FILE YOU EDIT FOR DEPLOYMENT
   --------------------------------------------------------------------------
   Supabase Dashboard > Project Settings > API
     SUPABASE_URL      -> "Project URL"          (https://xxxx.supabase.co)
     SUPABASE_ANON_KEY -> "anon public" key  OR  the new "publishable" key
   NEVER paste the "service_role" / "secret" key here. It would give every
   visitor full control of your database.
   ========================================================================== */
const CONFIG = {
  SUPABASE_URL:      "https://wuovjhztivdrwwkgezyy.supabase.co/rest/v1/",
  SUPABASE_ANON_KEY: "sb_publishable_8LkZ3y5fk_r1-uteP5R4Xg_Gznjr91D",

  // Upload limits (also enforced by the storage buckets in schema.sql)
  FILES: {
    resources: { maxMB: 50, ext: ["pdf", "ppt", "pptx", "doc", "docx", "jpg", "jpeg", "png", "webp", "mp4", "webm"] },
    lostfound: { maxMB: 5,  ext: ["jpg", "jpeg", "png", "webp"] }
  },

  // Recommendation weights (normalised, need not sum to 100)
  WEIGHTS: { dept: 15, semester: 15, interest: 15, topic: 20, level: 10, time: 5, quality: 10, popularity: 10 }
};
