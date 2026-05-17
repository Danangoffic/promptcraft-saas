# Admin Review Queue

Admin Review Queue is the moderation workflow for AI-generated prompts before they are published to the prompt library.

Generated prompts with status `needs_review` must be reviewed by an admin. Admins can edit the generated output, approve and publish it, or reject it with a required reason.

---

## Features

- Admin-only review queue
- Advanced filtering and pagination
- Review detail page
- Edit before publish
- Approve and publish
- Duplicate publish protection
- Reject with required reason
- Audit timeline
- RLS-protected review data
- Validation and helper tests with Vitest

---

## Routes

### Review Queue

```txt
/admin/review-queue
```

### Review Detail

```txt
/admin/review-queue/[jobId]
```

### Unauthorized Page

```txt
/unauthorized
```

---

## Admin Access

Admin routes use `requireAdmin()`.

The helper checks:

1. User must be logged in
2. User must have a profile
3. Profile role must be `admin`

Assign admin role manually:

```sql
update profiles
set role = 'admin'
where email = 'your-email@example.com';
```

---

## Review Queue Filters

The review queue supports these query parameters:

| Param | Description | Example |
|---|---|---|
| `status` | Filter generated job status | `needs_review` |
| `q` | Search prompt title/content | `pricing` |
| `accessLevel` | Filter by access level | `premium` |
| `minEvaluationScore` | Minimum evaluation score | `70` |
| `maxSafetyScore` | Maximum safety score | `30` |
| `fromDate` | Created after date | `2026-05-01` |
| `toDate` | Created before date | `2026-05-17` |
| `page` | Pagination page | `2` |

Supported statuses:

```txt
needs_review
published
rejected
failed
processing
```

Supported access levels:

```txt
all
free
premium
enthusiast
```

Example:

```txt
/admin/review-queue?status=needs_review&q=pricing&accessLevel=premium&page=2
```

Invalid query params safely fall back to defaults:

```txt
status=needs_review
page=1
```

---

## Review Detail

The detail page shows:

- prompt title
- prompt content
- admin notes
- status
- evaluation score
- safety score
- failure modes
- activity timeline

---

## Edit Before Publish

Admins can edit generated prompt data before publishing.

Editable fields:

- title
- content
- admin notes

Edits are recorded in `admin_review_events` with action:

```txt
edited
```

---

## Approve & Publish Flow

Approve publishes the generated prompt into the prompt library.

Flow:

```txt
needs_review
    ↓
processing
    ↓
insert into prompts
    ↓
published
```

The generated job is updated with:

- `status = published`
- `published_prompt_id`
- `reviewed_by`
- `reviewed_at`

Audit event action:

```txt
published
```

---

## Duplicate Publish Protection

Approve is protected against duplicate publish attempts.

Protection behavior:

- only `needs_review` jobs can be published
- jobs with `published_prompt_id` are not inserted again
- approve first locks the job with `status = processing`
- conditional update requires `status = needs_review` and `published_prompt_id is null`
- if prompt insert fails, job rolls back to `needs_review`

This protects against:

- double-click approve
- repeated form submission
- concurrent approval by multiple admins

---

## Reject Flow

Reject requires a reason.

The reason is stored in:

- `generated_prompt_jobs.rejection_reason`
- `admin_review_events.notes`

Reject updates:

- `status = rejected`
- `reviewed_by`
- `reviewed_at`

Audit event action:

```txt
rejected
```

---

## Audit Timeline

Audit events are stored in:

```txt
admin_review_events
```

Displayed in the review detail page as `Activity Timeline`.

Fields:

| Field | Description |
|---|---|
| `job_id` | Generated prompt job ID |
| `admin_user_id` | Admin user who performed the action |
| `action` | Review action |
| `notes` | Optional notes/rejection reason |
| `created_at` | Event timestamp |

Current action values:

```txt
edited
published
rejected
```

---

## Database Migration

Migration file:

```txt
supabase/migrations/20260517_admin_review_queue.sql
```

Adds fields to `generated_prompt_jobs`:

- `reviewed_by`
- `reviewed_at`
- `rejection_reason`
- `admin_notes`
- `published_prompt_id`

Adds indexes:

- `generated_prompt_jobs.status`
- `generated_prompt_jobs.created_at desc`

Creates table:

```txt
admin_review_events
```

---

## RLS Behavior

RLS is enabled for:

- `generated_prompt_jobs`
- `admin_review_events`

Behavior:

- admins can read/update generated prompt jobs
- admins can read/insert audit events
- normal authenticated users cannot access review queue data
- service role still bypasses RLS for cron/server-side automation

Server-side `requireAdmin()` is still required even with RLS enabled.

---

## Testing

Vitest is configured with:

```bash
npm run test
```

Tests cover:

- approve payload UUID validation
- reject reason validation
- update title/content validation
- safe fallback for invalid filters
- parsing valid filters
- preserving filters in pagination hrefs
- active filter detection

CI runs:

```txt
npm ci
npm run typecheck
npm run lint
npm run test
npm run build
```

---

## Known Limitations

- Audit timeline displays admin user ID, not admin display name/email.
- Approve flow is guarded with conditional updates but not wrapped in a single Postgres transaction/RPC.
- Regenerate flow is not included in this MVP.
- Bulk approve/reject is not included in this MVP.
- Toast/loading states are not included yet.
