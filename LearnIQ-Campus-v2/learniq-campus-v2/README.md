# LearnIQ Campus v2
University learning + campus life on vanilla HTML/CSS/JS and Supabase. Start with **SETUP-GUIDE.md**.

## Folder structure
```
learniq-campus-v2/
├── index.html                 (MODIFIED) loads the scripts in the correct order
├── SETUP-GUIDE.md             (NEW) step-by-step Supabase + deployment guide
├── css/styles.css             (MODIFIED) sidebar layout, new components
├── supabase/schema.sql        (REPLACED) tables, RLS, buckets, storage policies, triggers, RPCs
└── js/
    ├── config.js              (MODIFIED) YOUR Supabase URL + anon key go here
    ├── data.js                (MODIFIED) constants + practice questions
    ├── api.js                 (REPLACED) Supabase only – no local/demo data
    ├── recommender.js         (MODIFIED) 8-factor ranking, continue-watching, lost-and-found matching
    ├── ui.js                  (MODIFIED) helpers, file validation, resource card
    ├── views-auth.js          (NEW) setup notice, login/sign-up, password reset, profile + teacher application
    ├── views-learn.js         (NEW) home, in-site player/viewer, progress, upload, my uploads
    ├── views-campus.js        (NEW) lost & found, notice board, notifications
    ├── views-admin.js         (NEW) approvals, roles, departments, moderation
    ├── handlers.js            (NEW) forms, buttons, video progress tracker
    └── app.js                 (MODIFIED) state, shell, router, start-up
```
(`views.js` from v1 is split into the four `views-*.js` files.)

## How the pieces connect
`index.html → config → data → api → recommender → ui → views-* → handlers → app`. Views only return HTML; `handlers.js` reacts to clicks/forms and calls `Api.*`; `api.js` is the only file that touches Supabase; security lives in `schema.sql`.

## Roles
Student (default) · Teacher (admin-approved) · Department admin (own department only) · Administrator. Roles are stored in `profiles.role` and can only be changed by the `review_teacher_application` / `set_user_role` database functions.

## Revenue idea for your presentation
Free for students; universities pay a per-student licence (admin dashboard, storage, analytics, support). Optional later: premium teacher storage and sponsored notices.
