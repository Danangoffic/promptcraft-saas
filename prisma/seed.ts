import "dotenv/config";
import { PrismaClient } from "../generated/prisma/client/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🌱 Starting seed...\n");

  // ─── 1. Seed Prompt Categories ───────────────────────────────────────
  const categories = [
    { name: "Coding & Development", slug: "coding-development", description: "Prompt untuk programming, software engineering, dan development tools" },
    { name: "Writing & Content", slug: "writing-content", description: "Prompt untuk copywriting, content creation, dan penulisan kreatif" },
    { name: "Image Generation", slug: "image-generation", description: "Prompt untuk AI image generation (Midjourney, DALL-E, Stable Diffusion)" },
    { name: "Business & Marketing", slug: "business-marketing", description: "Prompt untuk strategi bisnis, marketing, dan growth" },
    { name: "Education & Learning", slug: "education-learning", description: "Prompt untuk pembelajaran, tutoring, dan pengembangan skill" },
    { name: "Creative & Art", slug: "creative-art", description: "Prompt untuk kreativitas, seni, dan eksperimen prompt engineering" },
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
      features: JSON.stringify(["Akses prompt level free", "Max 5 bookmarks", "Prompt challenges dasar", "Community access"]),
    },
    {
      name: "Premium",
      slug: "premium",
      price: 49000,
      interval: "monthly" as const,
      description: "Akses penuh ke semua prompt advanced",
      features: JSON.stringify(["Semua prompt (free + premium)", "Unlimited bookmarks", "Prompt variations", "Priority support", "Advanced prompt breakdown", "Testing checklist & failure modes"]),
    },
    {
      name: "Enthusiast",
      slug: "enthusiast",
      price: 99000,
      interval: "monthly" as const,
      description: "Untuk prompt engineer serius & eksperimen mendalam",
      features: JSON.stringify(["Semua fitur Premium", "System prompts & meta-prompts", "Eksperimen prompt mendalam", "Early access fitur baru", "Exclusive prompt challenges", "AI evaluation insights"]),
    },
  ];

  console.log("💳 Seeding plans...");
  for (const plan of plans) {
    await prisma.plan.upsert({
      where: { slug: plan.slug },
      create: plan,
      update: { name: plan.name, price: plan.price, description: plan.description, features: plan.features },
    });
  }
  console.log(`   ✅ ${plans.length} plans seeded\n`);

  // ─── 3. Seed Generation Schedules ────────────────────────────────────
  const codingCategory = await prisma.promptCategory.findUnique({ where: { slug: "coding-development" } });
  const writingCategory = await prisma.promptCategory.findUnique({ where: { slug: "writing-content" } });
  const imageCategory = await prisma.promptCategory.findUnique({ where: { slug: "image-generation" } });
  const creativeCategory = await prisma.promptCategory.findUnique({ where: { slug: "creative-art" } });

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(6, 0, 0, 0);

  const nextWeek = new Date();
  nextWeek.setDate(nextWeek.getDate() + 7);
  nextWeek.setHours(6, 0, 0, 0);

  const schedules = [
    { name: "Daily Free Coding Prompts", accessLevel: "free" as const, categoryId: codingCategory?.id || null, frequency: "daily" as const, topic: "Basic programming patterns, beginner-friendly coding prompts, debugging techniques", modelTarget: "grok-3-mini", nextRunAt: tomorrow },
    { name: "Daily Premium Coding", accessLevel: "premium" as const, categoryId: codingCategory?.id || null, frequency: "daily" as const, topic: "Advanced architecture patterns, system design prompts, performance optimization", modelTarget: "grok-3", nextRunAt: tomorrow },
    { name: "Weekly Enthusiast System Prompts", accessLevel: "enthusiast" as const, categoryId: codingCategory?.id || null, frequency: "weekly" as const, topic: "System prompt engineering, meta-prompts, multi-step reasoning chains", modelTarget: "grok-3", nextRunAt: nextWeek },
    { name: "Daily Free Writing Prompts", accessLevel: "free" as const, categoryId: writingCategory?.id || null, frequency: "daily" as const, topic: "Basic copywriting techniques, blog writing, social media content", modelTarget: "grok-3-mini", nextRunAt: tomorrow },
    { name: "Daily Premium Image Prompts", accessLevel: "premium" as const, categoryId: imageCategory?.id || null, frequency: "daily" as const, topic: "Advanced image prompt patterns, style transfer, composition techniques", modelTarget: "grok-3", nextRunAt: tomorrow },
    { name: "Weekly Creative Challenges", accessLevel: "free" as const, categoryId: creativeCategory?.id || null, frequency: "weekly" as const, topic: "Creative prompt experiments, unconventional use cases, prompt art", modelTarget: "grok-3-mini", nextRunAt: nextWeek },
  ];

  console.log("📅 Seeding generation schedules...");
  for (const schedule of schedules) {
    const existing = await prisma.generationSchedule.findFirst({ where: { name: schedule.name } });
    if (existing) {
      await prisma.generationSchedule.update({ where: { id: existing.id }, data: { ...schedule, updatedAt: new Date() } });
    } else {
      await prisma.generationSchedule.create({ data: { ...schedule, isActive: true } });
    }
  }
  console.log(`   ✅ ${schedules.length} generation schedules seeded\n`);

  // ─── 4. Seed Admin User ──────────────────────────────────────────────
  console.log("👤 Seeding admin user...");
  const bcrypt = await import("bcryptjs");
  const adminEmail = "darifrahmanda@gmail.com";
  const adminPassword = await bcrypt.hash("kabeldata95", 10);

  await prisma.user.upsert({
    where: { email: adminEmail },
    create: { email: adminEmail, password: adminPassword, fullName: "Admin PromptCraft", role: "admin" },
    update: { role: "admin", password: adminPassword },
  });
  console.log(`   ✅ Admin user created (${adminEmail})\n`);

  // ─── 5. Seed Sample Prompts (10 per category, 3 tiers) ───────────────
  console.log("📝 Seeding sample prompts...");

  const allCategories = await prisma.promptCategory.findMany();
  const categoryMap = Object.fromEntries(allCategories.map((c) => [c.slug, c.id]));

  const samplePrompts = [
    // ── Coding & Development ─────────────────────────────────────────
    {
      slug: "code-review-beginner",
      title: "Code Review untuk Pemula",
      excerpt: "Minta AI review kode kamu dengan penjelasan ramah pemula",
      content: "Review kode berikut dan berikan feedback yang ramah untuk pemula. Jelaskan setiap masalah dengan bahasa sederhana, berikan contoh perbaikan, dan sertakan tips best practice.\n\n```\n{{kode}}\n```\n\nFokus pada: readability, naming convention, dan logic error.",
      accessLevel: "free" as const,
      difficulty: "beginner" as const,
      categorySlug: "coding-development",
      modelTarget: "gpt-4, claude, grok",
      useCase: "Code review",
      awarenessLesson: "Prompt review yang efektif harus menyebut target audience (pemula) dan aspek spesifik yang ingin direview.",
    },
    {
      slug: "debug-error-trace",
      title: "Debug Error Trace",
      excerpt: "Analisis error message dan dapatkan solusi step-by-step",
      content: "Analisis error trace berikut dan bantu saya debug masalahnya.\n\nError:\n```\n{{error_trace}}\n```\n\nKonteks kode:\n```\n{{relevant_code}}\n```\n\nBerikan: (1) root cause, (2) solusi step-by-step, (3) cara mencegah error serupa.",
      accessLevel: "free" as const,
      difficulty: "beginner" as const,
      categorySlug: "coding-development",
      modelTarget: "gpt-4, claude",
      useCase: "Debugging",
      awarenessLesson: "Sertakan error trace DAN kode konteks untuk hasil debugging yang lebih akurat.",
    },
    {
      slug: "write-unit-tests",
      title: "Generate Unit Tests",
      excerpt: "Buat unit test lengkap dari fungsi yang ada",
      content: "Buatkan unit test yang komprehensif untuk fungsi berikut menggunakan {{testing_framework}}.\n\nFungsi:\n```\n{{function_code}}\n```\n\nSertakan: happy path, edge cases, error cases, dan mock jika perlu. Gunakan naming convention yang deskriptif.",
      accessLevel: "free" as const,
      difficulty: "intermediate" as const,
      categorySlug: "coding-development",
      modelTarget: "gpt-4, claude, grok",
      useCase: "Testing",
      awarenessLesson: "Sebutkan testing framework secara eksplisit untuk menghindari output yang generik.",
    },
    {
      slug: "refactor-clean-code",
      title: "Refactor ke Clean Code",
      excerpt: "Refactor kode existing menjadi lebih clean dan maintainable",
      content: "Refactor kode berikut mengikuti prinsip Clean Code:\n\n```\n{{code}}\n```\n\nPrioritas:\n1. Single Responsibility Principle\n2. DRY (Don't Repeat Yourself)\n3. Meaningful naming\n4. Reduce complexity\n\nTampilkan kode sebelum vs sesudah dengan penjelasan perubahan.",
      accessLevel: "premium" as const,
      difficulty: "intermediate" as const,
      categorySlug: "coding-development",
      modelTarget: "gpt-4, claude",
      useCase: "Code quality",
      awarenessLesson: "Referensi prinsip spesifik (SOLID, DRY) memberikan hasil refactor yang lebih terarah.",
    },
    {
      slug: "api-design-restful",
      title: "Desain RESTful API",
      excerpt: "Rancang endpoint API yang clean dan mengikuti best practice",
      content: "Rancang RESTful API untuk {{domain/resource}} dengan spesifikasi berikut:\n\nRequirements:\n{{requirements}}\n\nSertakan:\n- Endpoint structure dengan HTTP methods\n- Request/response payload examples\n- Status codes yang tepat\n- Authentication approach\n- Error response format",
      accessLevel: "premium" as const,
      difficulty: "intermediate" as const,
      categorySlug: "coding-development",
      modelTarget: "gpt-4, claude, grok",
      useCase: "API design",
      awarenessLesson: "API design prompt terbaik menyebut domain, requirements, dan output yang diharapkan secara spesifik.",
    },
    {
      slug: "sql-query-optimization",
      title: "Optimasi SQL Query",
      excerpt: "Analisis dan optimalkan slow query database",
      content: "Analisis SQL query berikut yang berjalan lambat:\n\n```sql\n{{query}}\n```\n\nSchema tabel:\n```sql\n{{schema}}\n```\n\nBerikan:\n1. Analisis kenapa query lambat\n2. Query yang dioptimasi\n3. Index yang perlu dibuat\n4. Explain plan improvement yang diharapkan",
      accessLevel: "premium" as const,
      difficulty: "advanced" as const,
      categorySlug: "coding-development",
      modelTarget: "gpt-4, claude",
      useCase: "Database optimization",
      awarenessLesson: "Sertakan schema tabel agar AI bisa merekomendasikan index yang tepat.",
    },
    {
      slug: "system-design-scalable",
      title: "System Design Scalable",
      excerpt: "Rancang arsitektur sistem yang scalable untuk traffic tinggi",
      content: "Rancang arsitektur sistem untuk {{use_case}} dengan requirements:\n\n- Traffic: {{expected_traffic}}\n- Data: {{data_volume}}\n- Latency requirement: {{latency_sla}}\n\nCover: high-level architecture diagram (ASCII), komponen utama, database choice dan justifikasi, caching strategy, load balancing, dan failure handling.",
      accessLevel: "enthusiast" as const,
      difficulty: "advanced" as const,
      categorySlug: "coding-development",
      modelTarget: "gpt-4, claude, grok",
      useCase: "System design",
      awarenessLesson: "System design prompt membutuhkan constraints yang jelas: traffic, latency, dan data volume.",
    },
    {
      slug: "meta-prompt-engineering",
      title: "Meta-Prompt Engineering",
      excerpt: "Buat prompt yang menghasilkan prompt lebih baik",
      content: "Kamu adalah expert prompt engineer. Bantu saya membuat prompt yang optimal untuk task berikut:\n\nTask: {{task_description}}\nTarget AI: {{target_model}}\nOutput yang diinginkan: {{desired_output}}\n\nAnalisis dan buat: (1) prompt draft, (2) breakdown kenapa setiap elemen penting, (3) variasi prompt untuk A/B testing, (4) anti-patterns yang dihindari.",
      accessLevel: "enthusiast" as const,
      difficulty: "advanced" as const,
      categorySlug: "coding-development",
      modelTarget: "gpt-4, claude, grok",
      useCase: "Prompt engineering",
      awarenessLesson: "Meta-prompt yang efektif mendefinisikan role AI, task, target, dan format output secara eksplisit.",
    },
    {
      slug: "code-architecture-review",
      title: "Architecture Review",
      excerpt: "Review arsitektur codebase dan identifikasi technical debt",
      content: "Lakukan architectural review untuk codebase dengan struktur berikut:\n\n```\n{{folder_structure}}\n```\n\nBerdasarkan tech stack: {{tech_stack}}\n\nAnalisis: (1) separation of concerns, (2) dependency management, (3) scalability concerns, (4) security risks, (5) top 3 rekomendasi improvement dengan prioritas.",
      accessLevel: "enthusiast" as const,
      difficulty: "advanced" as const,
      categorySlug: "coding-development",
      modelTarget: "gpt-4, claude",
      useCase: "Code review",
      awarenessLesson: "Architecture review butuh konteks tech stack dan folder structure agar rekomendasi relevan.",
    },
    {
      slug: "ci-cd-pipeline-setup",
      title: "Setup CI/CD Pipeline",
      excerpt: "Buat konfigurasi CI/CD yang lengkap untuk project",
      content: "Buat konfigurasi CI/CD pipeline untuk project dengan spec berikut:\n\n- Platform: {{ci_platform}} (GitHub Actions/GitLab CI/etc)\n- Tech stack: {{tech_stack}}\n- Deploy target: {{deploy_target}}\n\nSertakan: lint, test, build, deploy stages. Tambahkan environment-based deployment (staging/production) dan rollback strategy.",
      accessLevel: "enthusiast" as const,
      difficulty: "advanced" as const,
      categorySlug: "coding-development",
      modelTarget: "gpt-4, claude, grok",
      useCase: "DevOps",
      awarenessLesson: "CI/CD prompt yang baik menyebut platform, tech stack, dan deployment target secara eksplisit.",
    },

    // ── Writing & Content ─────────────────────────────────────────────
    {
      slug: "blog-post-outline",
      title: "Outline Blog Post SEO",
      excerpt: "Buat outline blog post yang terstruktur dan SEO-friendly",
      content: "Buat outline blog post yang komprehensif untuk topik: {{topik}}\n\nTarget audience: {{target_audience}}\nMain keyword: {{keyword}}\n\nSertakan: H1, H2, H3 dengan brief description tiap section, estimated word count, internal linking opportunities, dan meta description suggestion.",
      accessLevel: "free" as const,
      difficulty: "beginner" as const,
      categorySlug: "writing-content",
      modelTarget: "gpt-4, claude, grok",
      useCase: "Content planning",
      awarenessLesson: "Blog outline yang baik menyebut target audience dan keyword utama untuk mengarahkan angle konten.",
    },
    {
      slug: "instagram-caption-hook",
      title: "Instagram Caption dengan Hook",
      excerpt: "Caption Instagram yang langsung hook pembaca di 3 kata pertama",
      content: "Tulis 5 variasi Instagram caption untuk post tentang {{topik_atau_produk}}.\n\nTone: {{tone}} (casual/professional/inspirational)\nCTA yang diinginkan: {{cta}}\n\nSetiap caption harus: hook di 3 kata pertama, max 150 karakter before 'more', 1-2 hashtag relevan, dan emoji yang tepat.",
      accessLevel: "free" as const,
      difficulty: "beginner" as const,
      categorySlug: "writing-content",
      modelTarget: "gpt-4, claude, grok",
      useCase: "Social media",
      awarenessLesson: "Minta variasi (5 versi) memberikan opsi untuk A/B test caption yang paling efektif.",
    },
    {
      slug: "email-cold-outreach",
      title: "Cold Outreach Email",
      excerpt: "Email cold outreach yang personal dan tidak terasa spam",
      content: "Tulis cold email untuk {{tujuan_outreach}} kepada {{target_penerima}}.\n\nKonteks:\n- Apa yang mereka lakukan: {{tentang_mereka}}\n- Apa yang kamu tawarkan: {{offering}}\n- Hook yang relevan: {{personal_hook}}\n\nFormat: subject line yang menarik, opening personal, value proposition singkat, clear CTA, max 150 kata total.",
      accessLevel: "free" as const,
      difficulty: "beginner" as const,
      categorySlug: "writing-content",
      modelTarget: "gpt-4, claude",
      useCase: "Email marketing",
      awarenessLesson: "Cold email efektif membutuhkan personal hook yang menunjukkan kamu riset tentang si penerima.",
    },
    {
      slug: "long-form-article-seo",
      title: "Long-form SEO Article",
      excerpt: "Artikel panjang 2000+ kata yang teroptimasi untuk SEO",
      content: "Tulis artikel long-form (min 2000 kata) tentang {{topik}} untuk {{target_audience}}.\n\nKeyword utama: {{main_keyword}}\nKeyword sekunder: {{secondary_keywords}}\n\nSertakan: intro yang engaging, H2 dan H3 terstruktur, data/statistik relevan (mention sumber), FAQ section, dan strong conclusion dengan CTA. Gunakan active voice, kalimat 20 kata max.",
      accessLevel: "premium" as const,
      difficulty: "intermediate" as const,
      categorySlug: "writing-content",
      modelTarget: "gpt-4, claude",
      useCase: "Content marketing",
      awarenessLesson: "Menyebut keyword sekunder dan target word count menghasilkan artikel yang lebih teroptimasi.",
    },
    {
      slug: "video-script-youtube",
      title: "YouTube Video Script",
      excerpt: "Script YouTube yang engaging dengan hook kuat di 30 detik pertama",
      content: "Buat video script YouTube untuk topik: {{topik}}\nDurasi target: {{durasi}} menit\n\nStruktur:\n- Hook (30 detik): pertanyaan/statement yang memancing rasa ingin tahu\n- Intro (1 menit): setup masalah dan preview solusi\n- Main content: {{jumlah_poin}} poin utama dengan transisi\n- Outro: recap + CTA + subscribe reminder\n\nTambahkan [VISUAL] dan [B-ROLL] cues.",
      accessLevel: "premium" as const,
      difficulty: "intermediate" as const,
      categorySlug: "writing-content",
      modelTarget: "gpt-4, claude, grok",
      useCase: "Video production",
      awarenessLesson: "Script YouTube efektif mendefinisikan durasi dan menyertakan visual cues untuk editor.",
    },
    {
      slug: "copywriting-landing-page",
      title: "Landing Page Copy",
      excerpt: "Copywriting landing page yang convert dengan AIDA framework",
      content: "Tulis landing page copy untuk {{produk/layanan}} menggunakan framework AIDA.\n\nInfo produk:\n- Target customer: {{ICP}}\n- Main pain point: {{pain_point}}\n- Key differentiator: {{USP}}\n- Social proof: {{testimonials_or_metrics}}\n\nSertakan: hero headline + subheadline, 3 benefit sections, objection handling, FAQ, dan CTA copy.",
      accessLevel: "premium" as const,
      difficulty: "intermediate" as const,
      categorySlug: "writing-content",
      modelTarget: "gpt-4, claude",
      useCase: "Conversion optimization",
      awarenessLesson: "Landing page copy terbaik dimulai dari ICP (Ideal Customer Profile) dan pain point spesifik.",
    },
    {
      slug: "brand-voice-guide",
      title: "Brand Voice & Tone Guide",
      excerpt: "Buat panduan brand voice yang konsisten untuk semua channel",
      content: "Buat Brand Voice & Tone Guide untuk {{nama_brand}} di industri {{industri}}.\n\nInfo brand:\n- Target audience: {{audience}}\n- Brand values: {{values}}\n- Kompetitor: {{competitors}}\n\nOutput: (1) voice karakteristik (3-5 adjektif + penjelasan), (2) tone guide per channel (social, email, web), (3) do's and don'ts, (4) contoh kalimat before vs after.",
      accessLevel: "enthusiast" as const,
      difficulty: "advanced" as const,
      categorySlug: "writing-content",
      modelTarget: "gpt-4, claude",
      useCase: "Brand strategy",
      awarenessLesson: "Brand voice guide membutuhkan kompetitor sebagai benchmark untuk diferensiasi.",
    },
    {
      slug: "content-strategy-3months",
      title: "Content Strategy 3 Bulan",
      excerpt: "Roadmap konten 3 bulan yang aligned dengan business goal",
      content: "Buat content strategy 3 bulan untuk {{brand}} dengan goal: {{business_goal}}.\n\nKonteks:\n- Current channel: {{channels}}\n- Monthly budget: {{budget}}\n- Team size: {{team}}\n\nDeliverables: content pillars, content calendar framework, KPI per channel, distribution strategy, dan content repurposing plan.",
      accessLevel: "enthusiast" as const,
      difficulty: "advanced" as const,
      categorySlug: "writing-content",
      modelTarget: "gpt-4, claude, grok",
      useCase: "Content strategy",
      awarenessLesson: "Strategy prompt membutuhkan constraints nyata (budget, team) agar output actionable.",
    },
    {
      slug: "ghostwriting-linkedin",
      title: "Ghostwriting LinkedIn Thought Leadership",
      excerpt: "Post LinkedIn thought leadership yang authentic dan high-engagement",
      content: "Tulis LinkedIn post thought leadership untuk {{nama}} di bidang {{expertise}}.\n\nAngle: {{sudut_pandang_unik}}\nPengalaman yang ingin dibagikan: {{story_or_insight}}\n\nFormat:\n- Opening hook (1-2 baris powerful)\n- Story/insight dengan struktur yang mengalir\n- Lesson learned yang spesifik\n- Closing question untuk engagement\nMax 1300 karakter, tanpa hashtag berlebihan.",
      accessLevel: "enthusiast" as const,
      difficulty: "advanced" as const,
      categorySlug: "writing-content",
      modelTarget: "gpt-4, claude",
      useCase: "Personal branding",
      awarenessLesson: "Ghostwriting efektif membutuhkan sudut pandang unik penulis agar terasa authentic, bukan generik.",
    },
    {
      slug: "press-release-product",
      title: "Press Release Produk Baru",
      excerpt: "Press release yang menarik perhatian media dan jurnalis",
      content: "Tulis press release untuk {{nama_produk/event}} dari {{nama_perusahaan}}.\n\nFakta kunci:\n- Apa: {{deskripsi_singkat}}\n- Kapan: {{tanggal}}\n- Kenapa penting: {{significance}}\n- Quote eksekutif: {{nama}} — {{jabatan}}\n\nFormat AP style: dateline, inverted pyramid, boilerplate di akhir. Max 400 kata.",
      accessLevel: "premium" as const,
      difficulty: "intermediate" as const,
      categorySlug: "writing-content",
      modelTarget: "gpt-4, claude",
      useCase: "PR & Communications",
      awarenessLesson: "Press release AP style memiliki struktur ketat: dateline, inverted pyramid, dan boilerplate.",
    },

    // ── Image Generation ──────────────────────────────────────────────
    {
      slug: "portrait-professional-headshot",
      title: "Professional AI Headshot",
      excerpt: "Foto headshot profesional yang cocok untuk LinkedIn dan CV",
      content: "Professional corporate headshot, {{jenis_kelamin}} {{usia}}s, confident smile, sharp business attire, studio lighting with soft fill light, clean white or neutral gray background, shallow depth of field, Sony A7R shot, 85mm portrait lens, high resolution.",
      accessLevel: "free" as const,
      difficulty: "beginner" as const,
      categorySlug: "image-generation",
      modelTarget: "Midjourney, DALL-E 3",
      useCase: "Professional photography",
      awarenessLesson: "Headshot prompt yang kuat menyebut lighting type, background, lens length, dan kamera untuk konsistensi.",
    },
    {
      slug: "product-photo-commercial",
      title: "Commercial Product Photography",
      excerpt: "Foto produk komersial dengan lighting dramatis dan mood premium",
      content: "Commercial product photography of {{nama_produk}}, dramatic side lighting, premium material texture, clean minimalist composition, white cyclorama background, shallow depth of field bokeh, soft shadow, high-end advertising mood, shot on Hasselblad, 4K sharp detail.",
      accessLevel: "free" as const,
      difficulty: "beginner" as const,
      categorySlug: "image-generation",
      modelTarget: "Midjourney, Stable Diffusion",
      useCase: "E-commerce photography",
      awarenessLesson: "Foto produk yang baik menyebut: lighting direction, background, texture, dan brand mood.",
    },
    {
      slug: "landscape-cinematic",
      title: "Cinematic Landscape",
      excerpt: "Landscape sinematik dengan golden hour dan mood film",
      content: "Cinematic landscape photography, {{lokasi}}, golden hour soft light, dramatic clouds, wide angle composition, foreground interest, Ray of god sunlight, color graded Kodak film look, 8K ultra detailed, aerial drone perspective, Sony FX3 cinematic.",
      accessLevel: "free" as const,
      difficulty: "beginner" as const,
      categorySlug: "image-generation",
      modelTarget: "Midjourney, DALL-E 3",
      useCase: "Stock photography",
      awarenessLesson: "Cinematic landscape selalu lebih kuat dengan golden hour, foreground interest, dan camera spec.",
    },
    {
      slug: "character-design-fantasy",
      title: "Fantasy Character Design",
      excerpt: "Desain karakter fantasy yang detail untuk game atau ilustrasi",
      content: "Fantasy character concept art, {{deskripsi_karakter}}, full body illustration, intricate armor detail, magical aura glow effects, dynamic pose, professional game art style, ArtStation quality, trending character design, soft rim lighting, detailed background environment.",
      accessLevel: "premium" as const,
      difficulty: "intermediate" as const,
      categorySlug: "image-generation",
      modelTarget: "Midjourney, Stable Diffusion",
      useCase: "Game art",
      awarenessLesson: "Character design butuh: full body, pose, detail level, dan style reference (ArtStation, etc).",
    },
    {
      slug: "logo-minimalist-design",
      title: "Minimalist Logo Design",
      excerpt: "Logo minimalis yang bersih dan memorable",
      content: "Minimalist logo design for {{nama_brand}} in {{industri}}, clean vector style, geometric shapes, single color, white background, memorable and scalable, professional branding, no gradients, Swiss design influence, flat icon + wordmark layout.",
      accessLevel: "premium" as const,
      difficulty: "intermediate" as const,
      categorySlug: "image-generation",
      modelTarget: "Midjourney, DALL-E 3",
      useCase: "Brand identity",
      awarenessLesson: "Logo design prompt yang efektif menyebut: color constraint, style reference, dan scalability.",
    },
    {
      slug: "food-photography-aesthetic",
      title: "Aesthetic Food Photography",
      excerpt: "Foto makanan yang aesthetic untuk restaurant atau food brand",
      content: "Gourmet food photography, {{nama_makanan}}, hero shot overhead angle, natural window light, rustic wood table surface, fresh ingredient garnish, shallow depth of field, warm color palette, film-inspired muted tones, Vogue Food style, detailed texture.",
      accessLevel: "premium" as const,
      difficulty: "intermediate" as const,
      categorySlug: "image-generation",
      modelTarget: "Midjourney, DALL-E 3",
      useCase: "Food & beverage marketing",
      awarenessLesson: "Food photography yang kuat menyebut angle (overhead/45°), surface material, dan color palette.",
    },
    {
      slug: "ui-ux-mockup-app",
      title: "UI/UX App Mockup",
      excerpt: "Mockup app UI yang modern dengan dark mode design",
      content: "Mobile app UI design mockup for {{jenis_app}}, dark mode interface, glassmorphism elements, cyan accent color, clean typography, intuitive layout, modern card components, subtle gradient backgrounds, device frame perspective, high-fidelity prototype look, Dribbble quality.",
      accessLevel: "enthusiast" as const,
      difficulty: "advanced" as const,
      categorySlug: "image-generation",
      modelTarget: "Midjourney, DALL-E 3",
      useCase: "UI/UX design",
      awarenessLesson: "UI mockup prompt butuh: interface type, color scheme, dan design style reference.",
    },
    {
      slug: "architectural-visualization",
      title: "Architectural 3D Visualization",
      excerpt: "Render arsitektur 3D yang photorealistic untuk presentasi",
      content: "Photorealistic architectural visualization of {{deskripsi_bangunan}}, exterior view, golden hour lighting, lush landscape surroundings, people silhouettes for scale, V-Ray render quality, AIA award-winning architecture style, ultra detailed materials, 4K resolution.",
      accessLevel: "enthusiast" as const,
      difficulty: "advanced" as const,
      categorySlug: "image-generation",
      modelTarget: "Midjourney, Stable Diffusion",
      useCase: "Architecture & real estate",
      awarenessLesson: "Architectural viz prompt perlu: perspective (exterior/interior), lighting time, dan render quality reference.",
    },
    {
      slug: "infographic-data-visual",
      title: "Data Infographic Design",
      excerpt: "Infografis data yang clean dan mudah dipahami",
      content: "Professional infographic design for {{topik_data}}, clean minimal style, data visualization with bar charts and icons, consistent blue and white color palette, editorial quality, NYT data journalism aesthetic, clear hierarchy typography, square format for social media.",
      accessLevel: "enthusiast" as const,
      difficulty: "advanced" as const,
      categorySlug: "image-generation",
      modelTarget: "DALL-E 3, Midjourney",
      useCase: "Data visualization",
      awarenessLesson: "Infografis yang baik menyebut format output (square/landscape) dan data visualization type.",
    },
    {
      slug: "social-media-banner",
      title: "Social Media Banner Template",
      excerpt: "Banner media sosial yang eye-catching dan on-brand",
      content: "Social media banner for {{platform}} ({{dimensi}}), promoting {{topik}}, bold typography headline, brand colors {{warna_utama}} and {{warna_sekunder}}, modern abstract background, high contrast for mobile visibility, professional clean layout, CTA visible.",
      accessLevel: "free" as const,
      difficulty: "beginner" as const,
      categorySlug: "image-generation",
      modelTarget: "DALL-E 3, Midjourney",
      useCase: "Social media marketing",
      awarenessLesson: "Banner prompt harus menyebut platform, dimensi, dan warna brand untuk konsistensi visual.",
    },

    // ── Business & Marketing ──────────────────────────────────────────
    {
      slug: "pitch-deck-storyline",
      title: "Pitch Deck Storyline",
      excerpt: "Storyline pitch deck yang compelling untuk investor",
      content: "Buat storyline pitch deck untuk {{nama_startup}} yang raising {{jumlah_funding}}.\n\nInfo:\n- Problem: {{masalah_yang_diselesaikan}}\n- Solution: {{solusi}}\n- Traction: {{metrics}}\n\nBuat 12-15 slide structure dengan narrative arc yang compelling: Problem → Solution → Market → Traction → Team → Ask. Sertakan key message per slide.",
      accessLevel: "free" as const,
      difficulty: "beginner" as const,
      categorySlug: "business-marketing",
      modelTarget: "gpt-4, claude, grok",
      useCase: "Fundraising",
      awarenessLesson: "Pitch deck yang kuat menggunakan narrative arc: Problem → Solution, bukan fitur → manfaat.",
    },
    {
      slug: "competitive-analysis",
      title: "Competitive Analysis Framework",
      excerpt: "Analisis kompetitor yang comprehensive dan actionable",
      content: "Lakukan competitive analysis untuk {{produk_kita}} vs kompetitor: {{kompetitor_1}}, {{kompetitor_2}}, {{kompetitor_3}}.\n\nAnalisis:\n1. Feature comparison matrix\n2. Pricing strategy\n3. Target customer segment\n4. Key differentiators\n5. Positioning map (2x2 matrix)\n6. Opportunity gaps yang bisa kita ambil",
      accessLevel: "free" as const,
      difficulty: "intermediate" as const,
      categorySlug: "business-marketing",
      modelTarget: "gpt-4, claude, grok",
      useCase: "Market research",
      awarenessLesson: "Competitive analysis yang kuat selalu berakhir dengan opportunity gaps, bukan sekedar comparison.",
    },
    {
      slug: "customer-persona-icp",
      title: "Customer Persona & ICP",
      excerpt: "Buat ICP dan persona customer yang detail dan data-driven",
      content: "Buat Ideal Customer Profile (ICP) dan buyer persona untuk {{produk/layanan}}.\n\nBerdasarkan data:\n- Current best customers: {{deskripsi}}\n- Industry: {{industri}}\n- Company size: {{ukuran}}\n\nOutput: (1) ICP firmographics, (2) persona demographics & psychographics, (3) pain points & motivations, (4) buying journey & triggers, (5) messaging yang resonan.",
      accessLevel: "free" as const,
      difficulty: "intermediate" as const,
      categorySlug: "business-marketing",
      modelTarget: "gpt-4, claude",
      useCase: "Marketing strategy",
      awarenessLesson: "ICP yang kuat dimulai dari best customers saat ini, bukan target ideal yang belum terbukti.",
    },
    {
      slug: "google-ads-copy",
      title: "Google Ads Copy",
      excerpt: "Copy Google Ads yang high CTR dengan responsive search ad format",
      content: "Buat Google Ads copy untuk {{produk/layanan}} dalam format Responsive Search Ad.\n\nKeyword utama: {{keyword}}\nLanding page USP: {{usp}}\n\nBuat:\n- 15 headlines (max 30 karakter) dengan keyword insertion\n- 4 descriptions (max 90 karakter)\n- 3 sitelink extensions\n\nFokus pada: pain point, benefit, dan urgency/CTA.",
      accessLevel: "premium" as const,
      difficulty: "intermediate" as const,
      categorySlug: "business-marketing",
      modelTarget: "gpt-4, claude, grok",
      useCase: "Paid advertising",
      awarenessLesson: "Google Ads prompt harus menyebut character limits (30/90) agar output langsung siap pakai.",
    },
    {
      slug: "market-sizing-tam-sam",
      title: "Market Sizing TAM/SAM/SOM",
      excerpt: "Kalkulasi TAM, SAM, SOM dengan metodologi yang kredibel",
      content: "Bantu saya kalkulasi market sizing untuk {{bisnis}} di {{region/market}}.\n\nPendekatan top-down:\n- Industry: {{industri}}\n- Target segment: {{segment}}\n\nDan bottom-up:\n- Unit economics: {{harga}} × {{target_customers}}\n\nSertakan: TAM, SAM, SOM dengan asumsi yang jelas, sumber data yang bisa digunakan, dan sensitivity analysis.",
      accessLevel: "premium" as const,
      difficulty: "advanced" as const,
      categorySlug: "business-marketing",
      modelTarget: "gpt-4, claude",
      useCase: "Business planning",
      awarenessLesson: "Market sizing yang kredibel menggunakan dua pendekatan: top-down dan bottom-up, lalu cross-validate.",
    },
    {
      slug: "growth-hacking-strategy",
      title: "Growth Hacking Strategy",
      excerpt: "Strategi growth hacking yang scalable untuk early-stage startup",
      content: "Buat growth hacking strategy untuk {{startup}} yang ingin mencapai {{target_growth}} dalam {{timeframe}}.\n\nCurrent state:\n- MAU: {{current_mau}}\n- Conversion rate: {{cvr}}\n- CAC: {{cac}}\n\nOutput: (1) pirate metrics (AARRR) analysis, (2) top 3 growth experiments prioritas, (3) implementasi plan, (4) success metrics per experiment.",
      accessLevel: "premium" as const,
      difficulty: "advanced" as const,
      categorySlug: "business-marketing",
      modelTarget: "gpt-4, claude, grok",
      useCase: "Growth strategy",
      awarenessLesson: "Growth strategy yang actionable dimulai dari AARRR metrics analysis, bukan taktik random.",
    },
    {
      slug: "product-positioning-statement",
      title: "Product Positioning Statement",
      excerpt: "Positioning statement yang sharp dan membedakan dari kompetitor",
      content: "Buat positioning statement untuk {{produk}} menggunakan Geoffrey Moore's template.\n\nInput:\n- For {{target_customer}}\n- Who {{statement_of_need}}\n- The {{product_name}} is a {{product_category}}\n- That {{key_benefit}}\n- Unlike {{primary_alternative}}\n- Our product {{primary_differentiation}}\n\nBuat 3 variasi dengan angle berbeda, plus messaging house yang turunan dari positioning ini.",
      accessLevel: "enthusiast" as const,
      difficulty: "advanced" as const,
      categorySlug: "business-marketing",
      modelTarget: "gpt-4, claude",
      useCase: "Product marketing",
      awarenessLesson: "Positioning statement yang solid menggunakan Moore's template dan divalidasi dengan kompetitor.",
    },
    {
      slug: "investor-memo-one-pager",
      title: "Investor Memo One-Pager",
      excerpt: "One-pager untuk investor yang compelling dan data-driven",
      content: "Tulis investor memo one-pager untuk {{startup}} yang raising {{round}} di {{valuation}}.\n\nInclude: elevator pitch (2 kalimat), problem/solution, market size, business model, traction highlights, team, use of funds, dan ask.\n\nGunakan bullet points, max 500 kata, tone confident tapi tidak overclaiming.",
      accessLevel: "enthusiast" as const,
      difficulty: "advanced" as const,
      categorySlug: "business-marketing",
      modelTarget: "gpt-4, claude, grok",
      useCase: "Fundraising",
      awarenessLesson: "Investor memo yang efektif mengutamakan traction dan team, bukan feature list produk.",
    },
    {
      slug: "pricing-strategy-analysis",
      title: "Pricing Strategy Analysis",
      excerpt: "Analisis dan rekomendasi pricing strategy yang optimal",
      content: "Analisis pricing strategy untuk {{produk/layanan}}.\n\nKonteks:\n- COGS: {{cogs}}\n- Kompetitor pricing: {{competitor_prices}}\n- Target margin: {{target_margin}}\n- Customer WTP (willingness to pay): {{wtp_estimate}}\n\nEvaluasi: cost-plus, competitive, value-based pricing. Rekomendasikan tier pricing jika relevan, dengan justifikasi psikologi harga.",
      accessLevel: "enthusiast" as const,
      difficulty: "advanced" as const,
      categorySlug: "business-marketing",
      modelTarget: "gpt-4, claude",
      useCase: "Pricing strategy",
      awarenessLesson: "Pricing decision terbaik mempertimbangkan 3 sudut: cost, competition, dan customer value.",
    },
    {
      slug: "social-media-audit",
      title: "Social Media Audit",
      excerpt: "Audit performa social media dan rekomendasi improvement",
      content: "Lakukan social media audit untuk {{brand}} di platform {{platform}}.\n\nData yang tersedia:\n- Follower count: {{followers}}\n- Avg engagement rate: {{engagement}}\n- Top 3 posts: {{deskripsi_konten}}\n- Posting frequency: {{frekuensi}}\n\nOutput: (1) audit summary, (2) gap analysis vs benchmark industri, (3) 5 rekomendasi spesifik dengan prioritas.",
      accessLevel: "free" as const,
      difficulty: "beginner" as const,
      categorySlug: "business-marketing",
      modelTarget: "gpt-4, claude, grok",
      useCase: "Social media strategy",
      awarenessLesson: "Audit yang actionable harus dibandingkan dengan benchmark industri, bukan hanya self-assessment.",
    },

    // ── Education & Learning ──────────────────────────────────────────
    {
      slug: "explain-like-five",
      title: "Explain Like I'm 5",
      excerpt: "Jelaskan konsep kompleks dengan analogi sederhana",
      content: "Jelaskan {{konsep_kompleks}} kepada seseorang yang sama sekali tidak memiliki background di bidang ini.\n\nGunakan:\n- Analogi dari kehidupan sehari-hari\n- Contoh konkret yang relate\n- Hindari jargon teknis, atau jika harus dipakai, langsung jelaskan\n- Struktur: overview → komponen → bagaimana cara kerjanya → kenapa penting",
      accessLevel: "free" as const,
      difficulty: "beginner" as const,
      categorySlug: "education-learning",
      modelTarget: "gpt-4, claude, grok",
      useCase: "Learning & education",
      awarenessLesson: "ELI5 yang efektif menggunakan analogi sehari-hari, bukan menyederhanakan istilah teknis saja.",
    },
    {
      slug: "study-plan-personalized",
      title: "Personalized Study Plan",
      excerpt: "Buat study plan yang disesuaikan dengan level dan tujuan belajar",
      content: "Buat personalized study plan untuk mempelajari {{subjek/skill}} dalam {{durasi}} minggu.\n\nKonteks:\n- Level saat ini: {{current_level}}\n- Tujuan akhir: {{learning_goal}}\n- Waktu tersedia: {{jam_per_hari}} jam/hari\n- Learning style: {{visual/auditory/kinesthetic}}\n\nOutput: weekly breakdown, resource recommendations, milestones, dan cara mengukur progress.",
      accessLevel: "free" as const,
      difficulty: "beginner" as const,
      categorySlug: "education-learning",
      modelTarget: "gpt-4, claude, grok",
      useCase: "Self-directed learning",
      awarenessLesson: "Study plan yang efektif mempertimbangkan waktu tersedia dan learning style, bukan hanya topik.",
    },
    {
      slug: "quiz-generator",
      title: "Quiz Generator",
      excerpt: "Generate kuis dengan berbagai level kesulitan dari materi tertentu",
      content: "Buat kuis 10 soal dari materi berikut:\n\n{{materi_atau_topik}}\n\nSpec:\n- Difficulty: {{easy/medium/hard}}\n- Format: multiple choice (4 pilihan) dan true/false\n- Tambahkan penjelasan jawaban untuk setiap soal\n- Sertakan answer key di akhir\n\nPastikan soal mengukur pemahaman, bukan hanya hafalan.",
      accessLevel: "free" as const,
      difficulty: "beginner" as const,
      categorySlug: "education-learning",
      modelTarget: "gpt-4, claude, grok",
      useCase: "Assessment",
      awarenessLesson: "Quiz yang baik mengukur pemahaman dan aplikasi, bukan sekedar recall fakta.",
    },
    {
      slug: "concept-map-builder",
      title: "Concept Map Builder",
      excerpt: "Buat concept map yang visual untuk memahami hubungan antar konsep",
      content: "Buat concept map untuk {{topik}} dalam format teks yang bisa divisualisasikan.\n\nSertakan:\n- Central concept\n- Main branches (4-6 kategori)\n- Sub-concepts tiap branch\n- Connecting relationships (action words)\n- Cross-links antar branch yang relevan\n\nFormat sebagai nested list dengan relationship labels.",
      accessLevel: "premium" as const,
      difficulty: "intermediate" as const,
      categorySlug: "education-learning",
      modelTarget: "gpt-4, claude",
      useCase: "Visual learning",
      awarenessLesson: "Concept map yang baik menyertakan cross-links untuk menunjukkan hubungan non-linear antar konsep.",
    },
    {
      slug: "feynman-technique-explainer",
      title: "Feynman Technique Explainer",
      excerpt: "Gunakan Feynman Technique untuk menguji pemahaman mendalam",
      content: "Gunakan Feynman Technique untuk menjelaskan {{konsep}} dan identifikasi gap pemahaman saya.\n\nStep:\n1. Jelaskan konsep dalam bahasa sederhana seperti mengajar anak SD\n2. Identifikasi bagian yang terasa rumit atau sulit dijelaskan\n3. Perkuat bagian yang lemah dengan analogi lebih baik\n4. Buat ringkasan 3 kalimat yang menangkap esensi\n\nPertanyaan untuk gap analysis: {{pertanyaan_spesifik}}",
      accessLevel: "premium" as const,
      difficulty: "intermediate" as const,
      categorySlug: "education-learning",
      modelTarget: "gpt-4, claude, grok",
      useCase: "Deep learning",
      awarenessLesson: "Feynman technique yang kuat mengidentifikasi gap pemahaman secara eksplisit, bukan hanya simplifikasi.",
    },
    {
      slug: "case-study-analysis",
      title: "Case Study Analysis",
      excerpt: "Analisis case study dengan framework yang terstruktur",
      content: "Analisis case study berikut menggunakan framework yang tepat:\n\n{{deskripsi_case_study}}\n\nGunakan framework: {{SWOT/Porter's Five Forces/McKinsey 7S/etc}}\n\nOutput:\n1. Situational analysis\n2. Root cause identification\n3. Alternative solutions (min 3)\n4. Recommended solution dengan justifikasi\n5. Implementation roadmap",
      accessLevel: "premium" as const,
      difficulty: "advanced" as const,
      categorySlug: "education-learning",
      modelTarget: "gpt-4, claude",
      useCase: "Business education",
      awarenessLesson: "Case study analysis yang kuat selalu menawarkan beberapa alternatif sebelum memberikan rekomendasi.",
    },
    {
      slug: "research-paper-summary",
      title: "Research Paper Summary",
      excerpt: "Rangkum academic paper menjadi actionable insights",
      content: "Rangkum research paper berikut untuk non-academic audience:\n\n{{abstract_atau_paper}}\n\nOutput dalam format:\n1. **TL;DR** (2 kalimat)\n2. **Problem** yang diteliti\n3. **Method** yang digunakan (simplified)\n4. **Key findings** (bullet points)\n5. **Implications** untuk praktisi\n6. **Limitations** penelitian\n7. **What to do next** berdasarkan findings",
      accessLevel: "enthusiast" as const,
      difficulty: "advanced" as const,
      categorySlug: "education-learning",
      modelTarget: "gpt-4, claude",
      useCase: "Research",
      awarenessLesson: "Paper summary untuk non-akademis harus menyertakan implications dan limitations, bukan hanya findings.",
    },
    {
      slug: "socratic-questioning",
      title: "Socratic Questioning Method",
      excerpt: "Gunakan Socratic questioning untuk berpikir lebih kritis",
      content: "Gunakan Socratic questioning untuk membantu saya berpikir lebih kritis tentang: {{topik_atau_argumen}}\n\nKonteks pendapat saya: {{current_position}}\n\nTanyakan pertanyaan Socratic untuk:\n1. Mengklarifikasi asumsi saya\n2. Menguji evidence yang saya gunakan\n3. Explore perspektif alternatif\n4. Identify logical fallacies jika ada\n\nJangan langsung jawab, tapi bimbing dengan pertanyaan.",
      accessLevel: "enthusiast" as const,
      difficulty: "advanced" as const,
      categorySlug: "education-learning",
      modelTarget: "gpt-4, claude, grok",
      useCase: "Critical thinking",
      awarenessLesson: "Socratic method yang efektif membimbing dengan pertanyaan, bukan langsung memberikan jawaban.",
    },
    {
      slug: "learning-roadmap-skill",
      title: "Learning Roadmap Skill Baru",
      excerpt: "Roadmap belajar skill baru dari zero ke job-ready",
      content: "Buat learning roadmap dari zero hingga job-ready untuk skill: {{skill}}\n\nTarget timeline: {{timeline}}\nBackground saat ini: {{background}}\n\nOutput:\n- Phase 1-3 dengan milestone yang clear\n- Resources terbaik per phase (free & paid)\n- Projects untuk portfolio\n- Skills yang bisa dicantumkan di resume setelah selesai\n- Community atau mentor yang bisa dicari",
      accessLevel: "enthusiast" as const,
      difficulty: "advanced" as const,
      categorySlug: "education-learning",
      modelTarget: "gpt-4, claude, grok",
      useCase: "Career development",
      awarenessLesson: "Learning roadmap yang solid menyertakan portfolio projects dan community, bukan hanya resource list.",
    },
    {
      slug: "flashcard-generator",
      title: "Flashcard Generator",
      excerpt: "Generate flashcard spaced repetition dari materi belajar",
      content: "Buat 20 flashcard untuk materi: {{topik}}\n\nFormat setiap card:\n- Front: pertanyaan atau term yang simple\n- Back: jawaban singkat + contoh konkret\n\nPrioritas:\n1. Konsep fundamental yang sering muncul\n2. Distinctions yang sering membingungkan\n3. Formulas atau frameworks kunci\n\nOptimalkan untuk spaced repetition (Anki-style).",
      accessLevel: "free" as const,
      difficulty: "beginner" as const,
      categorySlug: "education-learning",
      modelTarget: "gpt-4, claude, grok",
      useCase: "Memorization",
      awarenessLesson: "Flashcard terbaik fokus pada distinctions yang membingungkan, bukan hanya definisi.",
    },

    // ── Creative & Art ────────────────────────────────────────────────
    {
      slug: "short-story-opening",
      title: "Short Story Opening Hook",
      excerpt: "Buka cerita pendek dengan in medias res yang langsung menarik",
      content: "Tulis 3 opening paragraph berbeda untuk cerita pendek dengan:\n\nGenre: {{genre}}\nProtagonist: {{karakter}}\nKonflik utama: {{konflik}}\n\nTeknik:\n- In medias res (mulai di tengah aksi)\n- Dialogue hook\n- Setting atmosphere\n\nSetiap opening max 150 kata dan harus membuat pembaca ingin tahu apa yang terjadi selanjutnya.",
      accessLevel: "free" as const,
      difficulty: "beginner" as const,
      categorySlug: "creative-art",
      modelTarget: "gpt-4, claude, grok",
      useCase: "Creative writing",
      awarenessLesson: "Opening cerita yang kuat menggunakan in medias res, bukan backstory atau deskripsi panjang.",
    },
    {
      slug: "worldbuilding-framework",
      title: "World Building Framework",
      excerpt: "Bangun dunia fiksi yang konsisten dan immersive",
      content: "Bantu saya membangun dunia untuk {{jenis_cerita}} dengan setting: {{deskripsi_singkat}}\n\nDevelop:\n1. Geography & climate\n2. Political systems & power structures\n3. Economic system & trade\n4. Magic/technology system (jika ada) dengan rules yang konsisten\n5. Culture, religion, dan beliefs\n6. History & mythology\n\nFokus pada internal consistency dan 3 unique elements yang membedakan dari world lain.",
      accessLevel: "free" as const,
      difficulty: "intermediate" as const,
      categorySlug: "creative-art",
      modelTarget: "gpt-4, claude",
      useCase: "Creative writing",
      awarenessLesson: "World building yang kuat dimulai dari rules yang konsisten, bukan dari nama tempat dan karakter.",
    },
    {
      slug: "poem-various-styles",
      title: "Puisi dalam Berbagai Gaya",
      excerpt: "Tulis puisi dengan berbagai gaya dan struktur berbeda",
      content: "Tulis 4 versi puisi tentang {{tema}} dalam gaya berbeda:\n\n1. Haiku (5-7-5 silabel)\n2. Free verse dengan imagery kuat\n3. Soneta (14 baris, rima ABAB CDCD EFEF GG)\n4. Prose poetry (prosa berirama tanpa line breaks kaku)\n\nSetiap versi harus menggunakan sensory language dan minimal 1 extended metaphor.",
      accessLevel: "free" as const,
      difficulty: "beginner" as const,
      categorySlug: "creative-art",
      modelTarget: "gpt-4, claude, grok",
      useCase: "Poetry",
      awarenessLesson: "Menulis puisi dalam beberapa gaya sekaligus adalah cara terbaik untuk memahami perbedaan teknik.",
    },
    {
      slug: "game-mechanic-design",
      title: "Game Mechanic Design",
      excerpt: "Desain game mechanic yang engaging dan balanced",
      content: "Desain core game mechanic untuk {{jenis_game}} dengan tema {{tema}}.\n\nSpec:\n- Platform target: {{platform}}\n- Core gameplay loop (30 detik)\n- Progression system\n- Player motivation (Bartle's taxonomy)\n\nOutput: (1) mechanic description, (2) feedback loops, (3) difficulty scaling, (4) potential fun moments, (5) risks dan mitigations.",
      accessLevel: "premium" as const,
      difficulty: "intermediate" as const,
      categorySlug: "creative-art",
      modelTarget: "gpt-4, claude, grok",
      useCase: "Game design",
      awarenessLesson: "Game mechanic yang baik mendefinisikan feedback loops dan motivation, bukan hanya rules.",
    },
    {
      slug: "screenplay-scene",
      title: "Screenplay Scene",
      excerpt: "Tulis scene screenplay dengan format industri yang proper",
      content: "Tulis screenplay scene untuk {{deskripsi_scene}} menggunakan format industri standar.\n\nKarakter: {{karakter_terlibat}}\nTujuan scene: {{scene_objective}}\nKonflik: {{konflik}}\n\nFormat:\n- Scene heading (INT./EXT. — LOCATION — TIME)\n- Action lines (present tense, active voice)\n- Character name centered\n- Dialogue\n- Parenthetical jika perlu\n\nMax 2 halaman.",
      accessLevel: "premium" as const,
      difficulty: "intermediate" as const,
      categorySlug: "creative-art",
      modelTarget: "gpt-4, claude",
      useCase: "Screenwriting",
      awarenessLesson: "Screenplay scene yang kuat memiliki clear scene objective — setiap scene harus mengubah situasi.",
    },
    {
      slug: "music-lyric-writing",
      title: "Song Lyric Writing",
      excerpt: "Tulis lirik lagu dengan structure verse-chorus yang kuat",
      content: "Tulis lirik lagu untuk {{genre_musik}} tentang tema: {{tema}}\n\nStruktur: Verse 1 → Pre-chorus → Chorus → Verse 2 → Pre-chorus → Chorus → Bridge → Final chorus\n\nRequirements:\n- Chorus yang earworm (repetition, singable melody hint)\n- Rhyme scheme: {{ABAB/AABB/ABCB}}\n- Title hook di chorus\n- Metaphor yang konsisten sepanjang lagu",
      accessLevel: "premium" as const,
      difficulty: "intermediate" as const,
      categorySlug: "creative-art",
      modelTarget: "gpt-4, claude, grok",
      useCase: "Music",
      awarenessLesson: "Lirik yang kuat menggunakan satu extended metaphor yang konsisten dari verse hingga bridge.",
    },
    {
      slug: "brand-story-narrative",
      title: "Brand Story Narrative",
      excerpt: "Bangun brand story yang authentic dan emotional menggunakan StoryBrand",
      content: "Buat brand story untuk {{nama_brand}} menggunakan Donald Miller's StoryBrand framework.\n\nInput:\n- Founder origin story: {{cerita}}\n- Customer hero: {{siapa_hero_nya}}\n- Problem yang diselesaikan: {{problem}}\n- Transformation yang dijanjikan: {{transformation}}\n\nOutput: (1) origin story (250 kata), (2) customer hero journey, (3) brand manifesto (100 kata), (4) tagline options (5 versi).",
      accessLevel: "enthusiast" as const,
      difficulty: "advanced" as const,
      categorySlug: "creative-art",
      modelTarget: "gpt-4, claude",
      useCase: "Brand storytelling",
      awarenessLesson: "StoryBrand menempatkan customer sebagai hero, bukan brand. Brand adalah guide/mentor.",
    },
    {
      slug: "interactive-narrative-design",
      title: "Interactive Narrative Design",
      excerpt: "Desain narrative branching untuk game atau interactive fiction",
      content: "Desain interactive narrative untuk {{jenis_media}} dengan:\n\nSetup: {{premis_cerita}}\n\nBuat branching structure:\n- Inciting incident\n- 3 decision points utama dengan 2-3 pilihan tiap poin\n- Konsekuensi yang meaningfull per pilihan\n- 2 possible endings\n\nGunakan flowchart format (A → B1/B2 → C1/C2/C3). Setiap pilihan harus memiliki moral trade-off.",
      accessLevel: "enthusiast" as const,
      difficulty: "advanced" as const,
      categorySlug: "creative-art",
      modelTarget: "gpt-4, claude, grok",
      useCase: "Game narrative",
      awarenessLesson: "Interactive narrative yang kuat memiliki moral trade-offs, bukan pilihan yang jelas benar/salah.",
    },
    {
      slug: "artistic-style-transfer",
      title: "Artistic Style Analysis",
      excerpt: "Analisis gaya seni seniman terkenal dan aplikasikan ke karya baru",
      content: "Analisis gaya artistik {{seniman/movement}} dan bantu saya menciptakan karya dengan style tersebut.\n\nAnalisis:\n1. Signature visual elements\n2. Color palette & contrast\n3. Composition principles\n4. Brushwork/technique\n5. Thematic preoccupations\n\nKemudian tulis prompt image generation yang menangkap style ini untuk subject: {{subject_baru}}. Jelaskan kenapa setiap element prompt penting.",
      accessLevel: "enthusiast" as const,
      difficulty: "advanced" as const,
      categorySlug: "creative-art",
      modelTarget: "gpt-4, claude, Midjourney",
      useCase: "Art direction",
      awarenessLesson: "Style transfer yang efektif membutuhkan pemahaman signature elements, bukan sekedar nama seniman.",
    },
    {
      slug: "creative-brief-agency",
      title: "Creative Brief Agency",
      excerpt: "Buat creative brief yang comprehensive untuk tim kreatif",
      content: "Buat creative brief untuk {{project}} untuk tim {{agency/internal}}.\n\nProject info:\n- Client/brand: {{brand}}\n- Objective: {{campaign_objective}}\n- Target audience: {{audience}}\n- Key message: {{single_message}}\n- Deliverables: {{list_deliverables}}\n- Timeline: {{deadline}}\n- Budget range: {{budget}}\n\nSertakan: mandatories, tone of voice, reference (dos/don'ts), dan success metrics.",
      accessLevel: "enthusiast" as const,
      difficulty: "advanced" as const,
      categorySlug: "creative-art",
      modelTarget: "gpt-4, claude",
      useCase: "Creative production",
      awarenessLesson: "Creative brief yang efektif memiliki single key message — jika lebih dari satu, fokus hilang.",
    },
  ];

  let promptCount = 0;
  for (const promptData of samplePrompts) {
    const { categorySlug, ...data } = promptData;
    const catId = categoryMap[categorySlug];
    if (!catId) continue;

    await prisma.prompt.upsert({
      where: { slug: data.slug },
      create: {
        ...data,
        categoryId: catId,
        isPublished: true,
        breakdown: JSON.stringify([]),
        variables: JSON.stringify([{ name: Object.keys(data).find(k => k.includes("{{")) || "input", description: "User input", example: "contoh" }]),
        testingChecklist: JSON.stringify([]),
        failureModes: JSON.stringify([]),
      },
      update: {
        title: data.title,
        content: data.content,
        accessLevel: data.accessLevel,
        excerpt: data.excerpt,
        awarenessLesson: data.awarenessLesson,
        isPublished: true,
        updatedAt: new Date(),
      },
    });
    promptCount++;
  }
  console.log(`   ✅ ${promptCount} sample prompts seeded\n`);

  // ─── Summary ─────────────────────────────────────────────────────────
  const counts = {
    categories: await prisma.promptCategory.count(),
    plans: await prisma.plan.count(),
    schedules: await prisma.generationSchedule.count(),
    prompts: await prisma.prompt.count({ where: { isPublished: true } }),
    admins: await prisma.user.count({ where: { role: "admin" } }),
  };

  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("🎉 Seed completed!");
  console.log(`   Categories: ${counts.categories}`);
  console.log(`   Plans: ${counts.plans}`);
  console.log(`   Schedules: ${counts.schedules}`);
  console.log(`   Published Prompts: ${counts.prompts}`);
  console.log(`   Admin profiles: ${counts.admins}`);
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