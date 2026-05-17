# Admin Review Queue

## Features

- Review generated prompts
- Approve & publish prompts
- Reject prompts with reason
- Edit generated prompts before publishing
- Audit trail logging
- Pagination and filtering

## Routes

### Review Queue

```txt
/admin/review-queue
```

### Review Detail

```txt
/admin/review-queue/[jobId]
```

## Required Tables

### generated_prompt_jobs

Required fields:

- status
- title
- content
- evaluation_score
- safety_score
- reviewed_by
- reviewed_at
- rejection_reason
- published_prompt_id

### admin_review_events

Stores admin audit history.

## Admin Access

Assign admin role manually:

```sql
update profiles
set role = 'admin'
where email = 'your-email@example.com';
```

## Review Flow

1. AI cron generates prompt
2. Prompt status becomes `needs_review`
3. Admin reviews generated output
4. Admin can:
   - edit
   - approve & publish
   - reject
5. Audit trail is stored in `admin_review_events`
