alter table generated_prompt_jobs
add column if not exists reviewed_by uuid references auth.users(id),
add column if not exists reviewed_at timestamptz,
add column if not exists rejection_reason text,
add column if not exists admin_notes text,
add column if not exists published_prompt_id uuid references prompts(id);

alter table generated_prompt_jobs
  drop constraint if exists generated_prompt_jobs_status_check;

alter table generated_prompt_jobs
  add constraint generated_prompt_jobs_status_check
  check (
    status in (
      'needs_review',
      'published',
      'rejected',
      'failed',
      'processing'
    )
  );

create index if not exists generated_prompt_jobs_status_idx
on generated_prompt_jobs(status);

create index if not exists generated_prompt_jobs_created_at_idx
on generated_prompt_jobs(created_at desc);

create table if not exists admin_review_events (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references generated_prompt_jobs(id) on delete cascade,
  admin_user_id uuid references auth.users(id),
  action text not null,
  notes text,
  created_at timestamptz default now()
);

alter table generated_prompt_jobs enable row level security;
alter table admin_review_events enable row level security;

create policy generated_prompt_jobs_admin_select
on generated_prompt_jobs
for select
using (
  exists (
    select 1
    from profiles
    where profiles.id = auth.uid()
    and profiles.role = 'admin'
  )
);

create policy generated_prompt_jobs_admin_update
on generated_prompt_jobs
for update
using (
  exists (
    select 1
    from profiles
    where profiles.id = auth.uid()
    and profiles.role = 'admin'
  )
);

create policy admin_review_events_admin_select
on admin_review_events
for select
using (
  exists (
    select 1
    from profiles
    where profiles.id = auth.uid()
    and profiles.role = 'admin'
  )
);

create policy admin_review_events_admin_insert
on admin_review_events
for insert
with check (
  exists (
    select 1
    from profiles
    where profiles.id = auth.uid()
    and profiles.role = 'admin'
  )
);
