alter table generated_prompt_jobs
add column if not exists reviewed_by uuid references auth.users(id),
add column if not exists reviewed_at timestamptz,
add column if not exists rejection_reason text,
add column if not exists published_prompt_id uuid references prompts(id);

create table if not exists admin_review_events (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references generated_prompt_jobs(id) on delete cascade,
  admin_user_id uuid references auth.users(id),
  action text not null,
  notes text,
  created_at timestamptz default now()
);
