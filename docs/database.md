# Database Layer

Project ini memakai dua lapisan database:

1. Supabase client untuk Auth, session-aware query, dan client/browser needs.
2. Prisma untuk server-side database processing yang lebih nyaman dan type-safe.

## Setup Prisma

Isi environment variables berikut:

```env
DATABASE_URL="postgresql://postgres.<PROJECT_REF>:[PASSWORD]@<POOLER_HOST>:6543/postgres?pgbouncer=true&connection_limit=1"
DIRECT_URL="postgresql://postgres.<PROJECT_REF>:[PASSWORD]@<POOLER_HOST>:5432/postgres"
```

Lalu jalankan:

```bash
npm install
npm run prisma:generate
```

Untuk membuka Prisma Studio:

```bash
npm run prisma:studio
```

## Prisma client singleton

Gunakan singleton dari:

```ts
import { prisma } from "@/lib/prisma";
```

Contoh langsung:

```ts
const prompts = await prisma.prompt.findMany({
  where: { isPublished: true },
  orderBy: { createdAt: "desc" }
});
```

## Repository helpers

Repository helpers tersedia agar pemanggilan database lebih pendek dan konsisten.

### Prompts

```ts
import { promptRepository } from "@/lib/db/prompts";

const prompts = await promptRepository.findPublished();
const prompt = await promptRepository.findBySlug("cinematic-product-photo");
await promptRepository.publish(promptId);
```

### Plans

```ts
import { planRepository } from "@/lib/db/plans";

const plans = await planRepository.findActive();
const plan = await planRepository.findActiveById(planId);
```

### Orders

```ts
import { orderRepository } from "@/lib/db/orders";

const order = await orderRepository.createPending({
  userId,
  planId,
  midtransOrderId,
  amount
});
```

### Subscriptions

```ts
import { subscriptionRepository } from "@/lib/db/subscriptions";

const isPremium = await subscriptionRepository.hasActiveSubscription(userId);
const subscription = await subscriptionRepository.findActiveByUserId(userId);
```

### Generation Engine

```ts
import { generationRepository } from "@/lib/db/generation";

const schedules = await generationRepository.findDueSchedules();
const job = await generationRepository.createJob({
  scheduleId,
  accessLevel: "free",
  categoryId,
  grokModel: "grok-4",
  inputPrompt: topic
});
```

## Important security note

Prisma memakai koneksi database server-side dan tidak otomatis menerapkan Supabase Row Level Security seperti Supabase client dengan user JWT. Karena itu:

- Jangan pakai Prisma di Client Component.
- Jangan expose hasil query private tanpa cek user/session.
- Untuk route user-facing, validasi user dulu dengan `supabase.auth.getUser()`.
- Gunakan Prisma terutama di server actions, route handlers, cron jobs, admin tools, dan webhook.
