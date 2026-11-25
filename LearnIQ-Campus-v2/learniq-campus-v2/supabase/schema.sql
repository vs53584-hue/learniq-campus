-- ============================================================================
-- LearnIQ Campus v2 – complete Supabase schema
-- Run ONCE in: Supabase Dashboard > SQL Editor > New query > paste all > Run
-- Creates: tables, indexes, helper functions, triggers, RLS policies,
--          storage buckets and storage policies.
-- ============================================================================

-- ---------- 1. TABLES --------------------------------------------------------
create table departments (
  id   uuid primary key default gen_random_uuid(),
  code text unique not null,
  name text not null
);

create table subjects (
  id            uuid primary key default gen_random_uuid(),
  department_id uuid not null references departments(id) on delete cascade,
  semester      int  not null check (semester between 1 and 8),
  name          text not null,
  unique (department_id, semester, name)
);

create table profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  name          text not null,
  role          text not null default 'student' check (role in ('student','teacher','admin','dept_admin')),
  department_id uuid references departments(id),
  semester      int  default 1 check (semester between 1 and 8),
  interests     text[] default '{}',
  level         int  default 1 check (level between 1 and 3),
  daily_min     int  default 60 check (daily_min between 10 and 600),
  created_at    timestamptz default now()
);

create table teacher_applications (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references profiles(id) on delete cascade,
  department_id uuid not null references departments(id),
  staff_id      text,
  note          text,
  status        text not null default 'pending' check (status in ('pending','approved','rejected')),
  reviewed_by   uuid references profiles(id),
  reviewed_at   timestamptz,
  created_at    timestamptz default now()
);
create unique index one_pending_application on teacher_applications(user_id) where status = 'pending';

create table resources (
  id            uuid primary key default gen_random_uuid(),
  uploader_id   uuid not null references profiles(id) on delete cascade,
  uploader_name text not null,
  title         text not null check (char_length(title) between 3 and 140),
  description   text default '',
  department_id uuid not null references departments(id),
  semester      int  not null check (semester between 1 and 8),
  subject       text not null,
  topic         text not null,
  resource_type text not null check (resource_type in ('video','notes','ppt','doc','paper','assignment','reference','image')),
  level         int  default 1 check (level between 1 and 3),
  minutes       int  default 10 check (minutes between 1 and 600),
  visibility    text not null default 'university' check (visibility in ('university','department','private')),
  file_path     text not null,
  file_name     text not null,
  mime_type     text,
  size_bytes    bigint,
  views         int default 0,
  created_at    timestamptz default now()
);

create table progress (
  user_id      uuid references profiles(id)  on delete cascade,
  resource_id  uuid references resources(id) on delete cascade,
  completed    boolean default false,
  position_sec int default 0,
  quiz_correct int default 0,
  quiz_total   int default 0,
  updated_at   timestamptz default now(),
  primary key (user_id, resource_id)
);

create table reviews (
  id          uuid primary key default gen_random_uuid(),
  resource_id uuid not null references resources(id) on delete cascade,
  user_id     uuid not null references profiles(id)  on delete cascade,
  user_name   text not null,
  rating      int  not null check (rating between 1 and 5),
  comment     text default '',
  created_at  timestamptz default now(),
  unique (user_id, resource_id)
);

create table notices (
  id            uuid primary key default gen_random_uuid(),
  author_id     uuid not null references profiles(id) on delete cascade,
  author_name   text not null,
  title         text not null check (char_length(title) between 3 and 140),
  body          text not null,
  category      text not null default 'general' check (category in ('general','exam','holiday','department','urgent')),
  department_id uuid references departments(id),          -- null = whole university
  created_at    timestamptz default now()
);

create table lost_found (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references profiles(id) on delete cascade,
  user_name   text not null,
  kind        text not null check (kind in ('lost','found')),
  title       text not null check (char_length(title) between 3 and 100),
  description text default '',
  category    text not null default 'other',
  location    text not null,
  event_date  date not null,
  image_path  text,
  status      text not null default 'open' check (status in ('open','resolved')),
  created_at  timestamptz default now()
);

create table lost_found_claims (
  id            uuid primary key default gen_random_uuid(),
  item_id       uuid not null references lost_found(id) on delete cascade,
  claimant_id   uuid not null references profiles(id)  on delete cascade,
  claimant_name text not null,
  proof         text not null check (char_length(proof) >= 10),   -- owner verification answer
  contact       text,                                            -- visible only to the item reporter
  status        text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at    timestamptz default now(),
  unique (item_id, claimant_id)
);

create table notifications (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references profiles(id) on delete cascade,
  title      text not null,
  body       text default '',
  link       text,
  read       boolean default false,
  created_at timestamptz default now()
);

-- ---------- 2. INDEXES -------------------------------------------------------
create index resources_dept_sem  on resources (department_id, semester);
create index resources_subject   on resources (subject);
create index resources_uploader  on resources (uploader_id);
create index progress_resource   on progress (resource_id);
create index reviews_resource    on reviews (resource_id);
create index notices_created     on notices (created_at desc);
create index lost_found_status   on lost_found (kind, status, created_at desc);
create index claims_item         on lost_found_claims (item_id);
create index notif_user          on notifications (user_id, read, created_at desc);

-- ---------- 3. HELPER FUNCTIONS (security definer = they bypass RLS safely) --
create function app_role() returns text language sql stable security definer set search_path = public as
$$ select role from profiles where id = auth.uid() $$;

create function app_dept() returns uuid language sql stable security definer set search_path = public as
$$ select department_id from profiles where id = auth.uid() $$;

create function is_admin() returns boolean language sql stable security definer set search_path = public as
$$ select coalesce(app_role() = 'admin', false) $$;

create function can_publish() returns boolean language sql stable security definer set search_path = public as
$$ select coalesce(app_role() in ('teacher','admin','dept_admin'), false) $$;

-- ---------- 4. TRIGGERS ------------------------------------------------------
-- 4a. New auth user -> profile. The role is ALWAYS 'student' (metadata is never trusted).
create function handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
declare dept uuid; sem int;
begin
  begin dept := (new.raw_user_meta_data->>'department_id')::uuid; exception when others then dept := null; end;
  begin sem  := (new.raw_user_meta_data->>'semester')::int;       exception when others then sem := 1;    end;
  if sem is null or sem not between 1 and 8 then sem := 1; end if;
  if dept is not null and not exists (select 1 from departments where id = dept) then dept := null; end if;
  insert into profiles (id, name, role, department_id, semester)
  values (new.id, left(coalesce(nullif(new.raw_user_meta_data->>'name',''), 'Student'), 80), 'student', dept, sem);
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function handle_new_user();

-- 4b. Users can edit their profile but never their own role (or leave a dept if staff).
create function protect_profile() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if coalesce(current_setting('app.bypass', true), '') = '1' or is_admin() then return new; end if;
  if new.role is distinct from old.role then raise exception 'You cannot change your own role.'; end if;
  if new.department_id is distinct from old.department_id and old.role <> 'student' then
    raise exception 'Staff cannot change department.'; end if;
  return new;
end $$;
create trigger protect_profile_columns before update on profiles for each row execute function protect_profile();

-- 4c. Notifications for lost-and-found claims.
create function notify_claim() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    insert into notifications (user_id, title, body, link)
    select i.user_id, 'New claim on your item', new.claimant_name || ' says "' || i.title || '" belongs to them.', '#/lostfound/' || i.id
    from lost_found i where i.id = new.item_id;
  elsif new.status is distinct from old.status then
    insert into notifications (user_id, title, body, link)
    select new.claimant_id, 'Your claim was ' || new.status, 'Item: ' || i.title, '#/lostfound/' || i.id
    from lost_found i where i.id = new.item_id;
  end if;
  return new;
end $$;
create trigger on_claim_change after insert or update on lost_found_claims for each row execute function notify_claim();

-- ---------- 5. RPC FUNCTIONS -------------------------------------------------
create function increment_views(rid uuid) returns void language sql security definer set search_path = public as
$$ update resources set views = views + 1 where id = rid and auth.uid() is not null $$;

-- Approve / reject a teacher application (admin, or the dept admin of that department).
create function review_teacher_application(app uuid, approve boolean) returns void
language plpgsql security definer set search_path = public as $$
declare a teacher_applications;
begin
  select * into a from teacher_applications where id = app and status = 'pending';
  if not found then raise exception 'Application not found or already reviewed.'; end if;
  if not (is_admin() or (app_role() = 'dept_admin' and app_dept() = a.department_id)) then
    raise exception 'Not allowed.'; end if;
  perform set_config('app.bypass', '1', true);
  update teacher_applications
     set status = case when approve then 'approved' else 'rejected' end, reviewed_by = auth.uid(), reviewed_at = now()
   where id = app;
  if approve then
    update profiles set role = 'teacher', department_id = a.department_id where id = a.user_id and role = 'student';
  end if;
  insert into notifications (user_id, title, body, link)
  values (a.user_id, case when approve then 'Teacher access approved' else 'Teacher application rejected' end,
          case when approve then 'You can now upload resources. Reload the app.' else 'Contact your department office for details.' end, '#/profile');
end $$;

-- Admin: change anybody's role / department.
create function set_user_role(target uuid, new_role text, dept uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'Only administrators can change roles.'; end if;
  if new_role not in ('student','teacher','admin','dept_admin') then raise exception 'Invalid role.'; end if;
  if new_role = 'dept_admin' and dept is null then raise exception 'A department admin needs a department.'; end if;
  perform set_config('app.bypass', '1', true);
  update profiles set role = new_role, department_id = coalesce(dept, department_id) where id = target;
end $$;

-- ---------- 6. ROW LEVEL SECURITY --------------------------------------------
alter table departments          enable row level security;
alter table subjects             enable row level security;
alter table profiles             enable row level security;
alter table teacher_applications enable row level security;
alter table resources            enable row level security;
alter table progress             enable row level security;
alter table reviews              enable row level security;
alter table notices              enable row level security;
alter table lost_found           enable row level security;
alter table lost_found_claims    enable row level security;
alter table notifications        enable row level security;

-- departments & subjects: readable by everyone (needed on the sign-up page); admin writes
create policy dept_read  on departments for select to anon, authenticated using (true);
create policy dept_write on departments for all to authenticated using (is_admin()) with check (is_admin());
create policy subj_read  on subjects    for select to anon, authenticated using (true);
create policy subj_write on subjects    for all to authenticated using (is_admin()) with check (is_admin());

-- profiles
create policy prof_select on profiles for select to authenticated
  using (id = auth.uid() or is_admin() or (app_role() = 'dept_admin' and department_id = app_dept()));
create policy prof_update on profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- teacher applications (approval happens ONLY through review_teacher_application)
create policy app_select on teacher_applications for select to authenticated
  using (user_id = auth.uid() or is_admin() or (app_role() = 'dept_admin' and department_id = app_dept()));
create policy app_insert on teacher_applications for insert to authenticated
  with check (user_id = auth.uid() and app_role() = 'student');

-- resources
create policy res_select on resources for select to authenticated using (
  uploader_id = auth.uid() or is_admin()
  or visibility = 'university'
  or (visibility = 'department' and department_id = app_dept())
  or (app_role() = 'dept_admin' and department_id = app_dept()));
create policy res_insert on resources for insert to authenticated
  with check (uploader_id = auth.uid() and can_publish() and (is_admin() or department_id = app_dept()));
create policy res_update on resources for update to authenticated
  using (uploader_id = auth.uid() or is_admin() or (app_role() = 'dept_admin' and department_id = app_dept()))
  with check (is_admin() or (app_role() = 'dept_admin' and department_id = app_dept())
              or (uploader_id = auth.uid() and department_id = app_dept()));
create policy res_delete on resources for delete to authenticated
  using (uploader_id = auth.uid() or is_admin() or (app_role() = 'dept_admin' and department_id = app_dept()));

-- progress & reviews
create policy prog_own     on progress for all    to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy rev_select   on reviews  for select to authenticated using (true);
create policy rev_insert   on reviews  for insert to authenticated with check (user_id = auth.uid());
create policy rev_update   on reviews  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- notices: only admins (university-wide) or dept admins (own department) may publish
create policy notice_select on notices for select to authenticated
  using (department_id is null or department_id = app_dept() or is_admin());
create policy notice_insert on notices for insert to authenticated with check (
  author_id = auth.uid() and (is_admin() or (app_role() = 'dept_admin' and department_id = app_dept())));
create policy notice_delete on notices for delete to authenticated using (author_id = auth.uid() or is_admin());

-- lost & found
create policy lf_select on lost_found for select to authenticated using (true);
create policy lf_insert on lost_found for insert to authenticated with check (user_id = auth.uid());
create policy lf_update on lost_found for update to authenticated using (user_id = auth.uid() or is_admin());
create policy lf_delete on lost_found for delete to authenticated using (user_id = auth.uid() or is_admin());

create policy claim_select on lost_found_claims for select to authenticated using (
  claimant_id = auth.uid() or is_admin()
  or exists (select 1 from lost_found i where i.id = item_id and i.user_id = auth.uid()));
create policy claim_insert on lost_found_claims for insert to authenticated with check (
  claimant_id = auth.uid()
  and exists (select 1 from lost_found i where i.id = item_id and i.user_id <> auth.uid() and i.status = 'open'));
create policy claim_update on lost_found_claims for update to authenticated using (
  is_admin() or exists (select 1 from lost_found i where i.id = item_id and i.user_id = auth.uid()));
revoke update on lost_found_claims from authenticated;
grant  update (status) on lost_found_claims to authenticated;          -- the reporter can only change the status

-- notifications (rows are created by triggers/functions, never by the browser)
create policy notif_select on notifications for select to authenticated using (user_id = auth.uid());
create policy notif_update on notifications for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
revoke update on notifications from authenticated;
grant  update (read) on notifications to authenticated;

-- ---------- 7. STORAGE BUCKETS (private) --------------------------------------
-- 52428800 bytes = 50 MB, the maximum on the Supabase free plan. Raise it on a paid plan.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
 ('resources', 'resources', false, 52428800, array[
   'application/pdf','application/vnd.ms-powerpoint',
   'application/vnd.openxmlformats-officedocument.presentationml.presentation',
   'application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document',
   'image/jpeg','image/png','image/webp','video/mp4','video/webm']),
 ('lostfound', 'lostfound', false, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- Files live in a folder named after the uploader's user id: <uid>/<file>
create policy res_files_read on storage.objects for select to authenticated
  using (bucket_id = 'resources' and exists (select 1 from public.resources r where r.file_path = name));   -- reuses resources RLS
create policy res_files_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'resources' and (storage.foldername(name))[1] = auth.uid()::text and public.can_publish());
create policy res_files_delete on storage.objects for delete to authenticated using (
  bucket_id = 'resources' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()
    or (public.app_role() = 'dept_admin' and exists (select 1 from public.resources r where r.file_path = name and r.department_id = public.app_dept()))));

create policy lf_files_read   on storage.objects for select to authenticated using (bucket_id = 'lostfound');
create policy lf_files_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'lostfound' and (storage.foldername(name))[1] = auth.uid()::text);
create policy lf_files_delete on storage.objects for delete to authenticated
  using (bucket_id = 'lostfound' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));

-- ---------- 8. SAMPLE DEPARTMENTS & SUBJECTS (edit freely) --------------------
insert into departments (code, name) values
 ('CSE','Computer Science & Engineering'), ('ECE','Electronics & Communication'),
 ('ME','Mechanical Engineering'),          ('CE','Civil Engineering'), ('MBA','Management');

insert into subjects (department_id, semester, name)
select d.id, s.sem, s.name from departments d
join (values ('CSE',1,'Orientation to Computing'), ('CSE',1,'Engineering Mathematics'), ('CSE',1,'Engineering Physics'),
             ('CSE',2,'Programming in C'), ('CSE',3,'Data Structures'), ('CSE',4,'Database Systems'),
             ('ECE',1,'Engineering Mathematics'), ('ME',1,'Engineering Mechanics')) as s(code, sem, name)
  on s.code = d.code;
