import "dotenv/config";
import { PrismaClient } from "../generated/prisma/client/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🌱 Starting seed...\n");

  // ─── 1. Seed Prompt Categories ───────────────────────────────────────
  const categories = [
    {
      name: "Coding & Development",
      slug: "coding-development",
      description: "Prompt untuk programming, software engineering, dan development tools",
    },
    {
      name: "Writing & Content",
      slug: "writing-content",
      description: "Prompt untuk copywriting, content creation, dan penulisan kreatif",
    },
    {
      name: "Image Generation",
      slug: "image-generation",
      description: "Prompt untuk AI image generation (Midjourney, DALL-E, Stable Diffusion)",
    },
    {
      name: "Business & Marketing",
      slug: "business-marketing",
      description: "Prompt untuk strategi bisnis, marketing, dan growth",
    },
    {
      name: "Education & Learning",
      slug: "education-learning",
      description: "Prompt untuk pembelajaran, tutoring, dan pengembangan skill",
    },
    {
      name: "Creative & Art",
      slug: "creative-art",
      description: "Prompt untuk kreativitas, seni, dan eksperimen prompt engineering",
    },
  ];

  console.log("📂 Seeding prompt categories...");
  for (const cat of categories) {
    await prisma.promptCategory.upsert({
      where: { slug: cat.slug },
      create: cat,
      update: { name: cat.name, description: cat.description },
    });
  }
  console.log(`   ✅ ${categories.length} categories seeded\n`);

  // ─── 2. Seed Plans ───────────────────────────────────────────────────
  const plans = [
    {
      name: "Free",
      slug: "free",
      price: 0,
      interval: "monthly" as const,
      description: "Mulai belajar prompt engineering gratis",
      features: JSON.stringify([
        "Akses prompt level free",
        "Max 5 bookmarks",
        "Prompt challenges dasar",
        "Community access",
      ]),
    },
    {
      name: "Premium",
      slug: "premium",
      price: 49000,
      interval: "monthly" as const,
      description: "Akses penuh ke semua prompt advanced",
      features: JSON.stringify([
        "Semua prompt (free + premium)",
        "Unlimited bookmarks",
        "Prompt variations",
        "Priority support",
        "Advanced prompt breakdown",
        "Testing checklist & failure modes",
      ]),
    },
    {
      name: "Enthusiast",
      slug: "enthusiast",
      price: 99000,
      interval: "monthly" as const,
      description: "Untuk prompt engineer serius & eksperimen mendalam",
      features: JSON.stringify([
        "Semua fitur Premium",
        "System prompts & meta-prompts",
        "Eksperimen prompt mendalam",
        "Early access fitur baru",
        "Exclusive prompt challenges",
        "AI evaluation insights",
      ]),
    },
  ];

  console.log("💳 Seeding plans...");
  for (const plan of plans) {
    await prisma.plan.upsert({
      where: { slug: plan.slug },
      create: plan,
      update: {
        name: plan.name,
        price: plan.price,
        description: plan.description,
        features: plan.features,
      },
    });
  }
  console.log(`   ✅ ${plans.length} plans seeded\n`);

  // ─── 3. Seed Generation Schedules ────────────────────────────────────
  const codingCategory = await prisma.promptCategory.findUnique({
    where: { slug: "coding-development" },
  });
  const writingCategory = await prisma.promptCategory.findUnique({
    where: { slug: "writing-content" },
  });
  const imageCategory = await prisma.promptCategory.findUnique({
    where: { slug: "image-generation" },
  });
  const creativeCategory = await prisma.promptCategory.findUnique({
    where: { slug: "creative-art" },
  });

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(6, 0, 0, 0);

  const nextWeek = new Date();
  nextWeek.setDate(nextWeek.getDate() + 7);
  nextWeek.setHours(6, 0, 0, 0);

  const schedules = [
    {
      name: "Daily Free Coding Prompts",
      accessLevel: "free" as const,
      categoryId: codingCategory?.id || null,
      frequency: "daily" as const,
      topic: "Basic programming patterns, beginner-friendly coding prompts, debugging techniques",
      modelTarget: "grok-3-mini",
      nextRunAt: tomorrow,
    },
    {
      name: "Daily Premium Coding",
      accessLevel: "premium" as const,
      categoryId: codingCategory?.id || null,
      frequency: "daily" as const,
      topic: "Advanced architecture patterns, system design prompts, performance optimization",
      modelTarget: "grok-3",
      nextRunAt: tomorrow,
    },
    {
      name: "Weekly Enthusiast System Prompts",
      accessLevel: "enthusiast" as const,
      categoryId: codingCategory?.id || null,
      frequency: "weekly" as const,
      topic: "System prompt engineering, meta-prompts, multi-step reasoning chains",
      modelTarget: "grok-3",
      nextRunAt: nextWeek,
    },
    {
      name: "Daily Free Writing Prompts",
      accessLevel: "free" as const,
      categoryId: writingCategory?.id || null,
      frequency: "daily" as const,
      topic: "Basic copywriting techniques, blog writing, social media content",
      modelTarget: "grok-3-mini",
      nextRunAt: tomorrow,
    },
    {
      name: "Daily Premium Image Prompts",
      accessLevel: "premium" as const,
      categoryId: imageCategory?.id || null,
      frequency: "daily" as const,
      topic: "Advanced image prompt patterns, style transfer, composition techniques",
      modelTarget: "grok-3",
      nextRunAt: tomorrow,
    },
    {
      name: "Weekly Creative Challenges",
      accessLevel: "free" as const,
      categoryId: creativeCategory?.id || null,
      frequency: "weekly" as const,
      topic: "Creative prompt experiments, unconventional use cases, prompt art",
      modelTarget: "grok-3-mini",
      nextRunAt: nextWeek,
    },
  ];

  console.log("📅 Seeding generation schedules...");
  for (const schedule of schedules) {
    // Use name as unique identifier for upsert-like behavior
    const existing = await prisma.generationSchedule.findFirst({
      where: { name: schedule.name },
    });

    if (existing) {
      await prisma.generationSchedule.update({
        where: { id: existing.id },
        data: {
          accessLevel: schedule.accessLevel,
          categoryId: schedule.categoryId,
          frequency: schedule.frequency,
          topic: schedule.topic,
          modelTarget: schedule.modelTarget,
          nextRunAt: schedule.nextRunAt,
          updatedAt: new Date(),
        },
      });
    } else {
      await prisma.generationSchedule.create({
        data: {
          name: schedule.name,
          accessLevel: schedule.accessLevel,
          categoryId: schedule.categoryId,
          frequency: schedule.frequency,
          topic: schedule.topic,
          modelTarget: schedule.modelTarget,
          isActive: true,
          nextRunAt: schedule.nextRunAt,
        },
      });
    }
  }
  console.log(`   ✅ ${schedules.length} generation schedules seeded\n`);

  // ─── 4. Seed Admin User Profile ──────────────────────────────────────
  const adminUserId = process.env.ADMIN_USER_ID;

  if (adminUserId) {
    console.log("👤 Seeding admin profile...");
    await prisma.profile.upsert({
      where: { id: adminUserId },
      create: {
        id: adminUserId,
        fullName: "Admin PromptCraft",
        role: "admin",
      },
      update: {
        role: "admin",
      },
    });
    console.log(`   ✅ Admin profile created/updated (ID: ${adminUserId})\n`);
  } else {
    console.log("⚠️  ADMIN_USER_ID not set in .env — skipping admin profile seed");
    console.log("   Set ADMIN_USER_ID to the Supabase Auth user UUID to create admin\n");
  }

  // ─── Summary ─────────────────────────────────────────────────────────
  const counts = {
    categories: await prisma.promptCategory.count(),
    plans: await prisma.plan.count(),
    schedules: await prisma.generationSchedule.count(),
    profiles: await prisma.profile.count({ where: { role: "admin" } }),
  };

  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("🎉 Seed completed!");
  console.log(`   Categories: ${counts.categories}`);
  console.log(`   Plans: ${counts.plans}`);
  console.log(`   Schedules: ${counts.schedules}`);
  console.log(`   Admin profiles: ${counts.profiles}`);
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
