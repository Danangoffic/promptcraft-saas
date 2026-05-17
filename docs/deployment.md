# Deployment Guide

## Deployment Stack

This project uses:

- GitHub Actions = quality gate
- Vercel Git Integration = preview & production deployment
- Supabase migration = manual approval
- Dependabot = dependency maintenance
- `/api/health` = smoke check endpoint

---

# CI/CD Flow

```txt
Developer Push
    ↓
Pull Request
    ↓
GitHub Actions CI
- npm ci
- typecheck
- lint
- build
    ↓
Review & Merge
    ↓
Vercel Production Deployment
    ↓
Smoke Check (/api/health)
```

---

# GitHub Actions

Workflow file:

```txt
.github/workflows/ci.yml
```

CI runs on:

- pull_request to main
- push to main

CI checks:

- dependency installation
- TypeScript typecheck
- lint
- Next.js build

---

# Required GitHub Secrets

Add these secrets in:

```txt
GitHub Repository → Settings → Secrets and variables → Actions
```

Required secrets:

```txt
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
SUPABASE_SERVICE_ROLE_KEY
XAI_API_KEY
GROK_MODEL
GROK_EVAL_MODEL
MIDTRANS_SERVER_KEY
MIDTRANS_CLIENT_KEY
CRON_SECRET
```

---

# Required Vercel Environment Variables

Add the same environment variables inside:

```txt
Vercel → Project Settings → Environment Variables
```

Recommended environments:

- Preview
- Production

---

# Vercel Git Integration

Recommended setup:

```txt
main branch → Production deployment
Pull Requests → Preview deployment
```

---

# Cron Job

Cron configuration:

```txt
vercel.json
```

Cron endpoint:

```txt
/api/cron/generate-prompts
```

Current schedule:

```txt
0 * * * *
```

Runs every hour.

---

# Health Check Endpoint

Health check endpoint:

```txt
/api/health
```

Example response:

```json
{
  "ok": true,
  "service": "promptcraft-saas"
}
```

Smoke test example:

```bash
curl -f https://your-domain.com/api/health
```

---

# Supabase Migration Strategy

Migrations are manually approved.

Recommended flow:

```txt
1. Review migration SQL
2. Backup production database
3. Run migration manually
4. Verify schema
5. Deploy application
```

Recommended command:

```bash
supabase db push
```

Do NOT auto-run production migrations from CI.

---

# Rollback Strategy

## Application Rollback

Rollback application deployment from Vercel dashboard:

```txt
Vercel → Deployments → Promote Previous Deployment
```

## Database Rollback

Recommended:

- restore from backup
- apply reverse migration manually

Never rollback production database automatically.

---

# Production Deployment Checklist

Before merging to main:

- [ ] CI passing
- [ ] typecheck passing
- [ ] lint passing
- [ ] build passing
- [ ] migration reviewed
- [ ] required env variables configured
- [ ] smoke test verified
- [ ] admin review queue tested
- [ ] cron endpoint verified

---

# Recommended GitHub Settings

Enable branch protection for `main`:

- Require pull request before merge
- Require CI status checks
- Restrict force push
- Require conversation resolution
