-- Migration: seed admin user profile
-- Run this AFTER creating the admin user in Supabase Auth
-- Replace 'YOUR_ADMIN_USER_UUID' with the actual UUID from Supabase Auth dashboard

-- Usage: UPDATE this file with the actual admin UUID, then run via Supabase SQL editor or psql

-- 1. Insert/update admin profile
-- INSERT INTO profiles (id, full_name, role, created_at, updated_at)
-- VALUES ('YOUR_ADMIN_USER_UUID', 'Admin PromptCraft', 'admin', NOW(), NOW())
-- ON CONFLICT (id) DO UPDATE SET role = 'admin', updated_at = NOW();

-- 2. Prompt Categories
INSERT INTO prompt_categories (id, name, slug, description, created_at, updated_at) VALUES
  (gen_random_uuid(), 'Coding & Development', 'coding-development', 'Prompt untuk programming, software engineering, dan development tools', NOW(), NOW()),
  (gen_random_uuid(), 'Writing & Content',    'writing-content',    'Prompt untuk copywriting, content creation, dan penulisan kreatif',         NOW(), NOW()),
  (gen_random_uuid(), 'Image Generation',     'image-generation',   'Prompt untuk AI image generation (Midjourney, DALL-E, Stable Diffusion)',   NOW(), NOW()),
  (gen_random_uuid(), 'Business & Marketing', 'business-marketing', 'Prompt untuk strategi bisnis, marketing, dan growth',                       NOW(), NOW()),
  (gen_random_uuid(), 'Education & Learning', 'education-learning', 'Prompt untuk pembelajaran, tutoring, dan pengembangan skill',                NOW(), NOW()),
  (gen_random_uuid(), 'Creative & Art',       'creative-art',       'Prompt untuk kreativitas, seni, dan eksperimen prompt engineering',          NOW(), NOW())
ON CONFLICT (slug) DO NOTHING;

-- 3. Plans
INSERT INTO plans (id, name, slug, price, interval, description, features, is_active, created_at, updated_at) VALUES
  (gen_random_uuid(), 'Free',       'free',       0,     'monthly', 'Mulai belajar prompt engineering gratis',               '["Akses prompt level free","Max 5 bookmarks","Prompt challenges dasar","Community access"]',                                                                                                          true, NOW(), NOW()),
  (gen_random_uuid(), 'Premium',    'premium',    49000, 'monthly', 'Akses penuh ke semua prompt advanced',                  '["Semua prompt (free + premium)","Unlimited bookmarks","Prompt variations","Priority support","Advanced prompt breakdown","Testing checklist & failure modes"]',                                true, NOW(), NOW()),
  (gen_random_uuid(), 'Enthusiast', 'enthusiast', 99000, 'monthly', 'Untuk prompt engineer serius & eksperimen mendalam',    '["Semua fitur Premium","System prompts & meta-prompts","Eksperimen prompt mendalam","Early access fitur baru","Exclusive prompt challenges","AI evaluation insights"]',    true, NOW(), NOW())
ON CONFLICT (slug) DO NOTHING;

-- 4. Sample Prompts (10 per category, 3 tiers: free/premium/enthusiast)
-- NOTE: Uses subqueries to get category IDs

-- ── Coding & Development ────────────────────────────────────────────
INSERT INTO prompts (id, category_id, title, slug, excerpt, content, access_level, difficulty, model_target, use_case, awareness_lesson, breakdown, variables, testing_checklist, failure_modes, is_published, created_at, updated_at)
SELECT gen_random_uuid(), c.id,
  'Code Review untuk Pemula', 'code-review-beginner',
  'Minta AI review kode kamu dengan penjelasan ramah pemula',
  E'Review kode berikut dan berikan feedback yang ramah untuk pemula. Jelaskan setiap masalah dengan bahasa sederhana, berikan contoh perbaikan, dan sertakan tips best practice.\n\n```\n{{kode}}\n```\n\nFokus pada: readability, naming convention, dan logic error.',
  'free', 'beginner', 'gpt-4, claude, grok', 'Code review',
  'Prompt review yang efektif harus menyebut target audience (pemula) dan aspek spesifik yang ingin direview.',
  '[]', '[]', '[]', '[]', true, NOW(), NOW()
FROM prompt_categories c WHERE c.slug = 'coding-development'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO prompts (id, category_id, title, slug, excerpt, content, access_level, difficulty, model_target, use_case, awareness_lesson, breakdown, variables, testing_checklist, failure_modes, is_published, created_at, updated_at)
SELECT gen_random_uuid(), c.id,
  'Debug Error Trace', 'debug-error-trace',
  'Analisis error message dan dapatkan solusi step-by-step',
  E'Analisis error trace berikut dan bantu saya debug masalahnya.\n\nError:\n```\n{{error_trace}}\n```\n\nKonteks kode:\n```\n{{relevant_code}}\n```\n\nBerikan: (1) root cause, (2) solusi step-by-step, (3) cara mencegah error serupa.',
  'free', 'beginner', 'gpt-4, claude', 'Debugging',
  'Sertakan error trace DAN kode konteks untuk hasil debugging yang lebih akurat.',
  '[]', '[]', '[]', '[]', true, NOW(), NOW()
FROM prompt_categories c WHERE c.slug = 'coding-development'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO prompts (id, category_id, title, slug, excerpt, content, access_level, difficulty, model_target, use_case, awareness_lesson, breakdown, variables, testing_checklist, failure_modes, is_published, created_at, updated_at)
SELECT gen_random_uuid(), c.id,
  'Generate Unit Tests', 'write-unit-tests',
  'Buat unit test lengkap dari fungsi yang ada',
  E'Buatkan unit test yang komprehensif untuk fungsi berikut menggunakan {{testing_framework}}.\n\nFungsi:\n```\n{{function_code}}\n```\n\nSertakan: happy path, edge cases, error cases, dan mock jika perlu.',
  'free', 'intermediate', 'gpt-4, claude, grok', 'Testing',
  'Sebutkan testing framework secara eksplisit untuk menghindari output yang generik.',
  '[]', '[]', '[]', '[]', true, NOW(), NOW()
FROM prompt_categories c WHERE c.slug = 'coding-development'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO prompts (id, category_id, title, slug, excerpt, content, access_level, difficulty, model_target, use_case, awareness_lesson, breakdown, variables, testing_checklist, failure_modes, is_published, created_at, updated_at)
SELECT gen_random_uuid(), c.id,
  'Refactor ke Clean Code', 'refactor-clean-code',
  'Refactor kode existing menjadi lebih clean dan maintainable',
  E'Refactor kode berikut mengikuti prinsip Clean Code:\n\n```\n{{code}}\n```\n\nPrioritas: Single Responsibility, DRY, Meaningful naming, Reduce complexity.',
  'premium', 'intermediate', 'gpt-4, claude', 'Code quality',
  'Referensi prinsip spesifik (SOLID, DRY) memberikan hasil refactor yang lebih terarah.',
  '[]', '[]', '[]', '[]', true, NOW(), NOW()
FROM prompt_categories c WHERE c.slug = 'coding-development'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO prompts (id, category_id, title, slug, excerpt, content, access_level, difficulty, model_target, use_case, awareness_lesson, breakdown, variables, testing_checklist, failure_modes, is_published, created_at, updated_at)
SELECT gen_random_uuid(), c.id,
  'Desain RESTful API', 'api-design-restful',
  'Rancang endpoint API yang clean dan mengikuti best practice',
  E'Rancang RESTful API untuk {{domain/resource}}.\n\nRequirements: {{requirements}}\n\nSertakan: endpoint structure, request/response examples, status codes, authentication approach, error format.',
  'premium', 'intermediate', 'gpt-4, claude, grok', 'API design',
  'API design prompt terbaik menyebut domain, requirements, dan output yang diharapkan secara spesifik.',
  '[]', '[]', '[]', '[]', true, NOW(), NOW()
FROM prompt_categories c WHERE c.slug = 'coding-development'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO prompts (id, category_id, title, slug, excerpt, content, access_level, difficulty, model_target, use_case, awareness_lesson, breakdown, variables, testing_checklist, failure_modes, is_published, created_at, updated_at)
SELECT gen_random_uuid(), c.id,
  'Optimasi SQL Query', 'sql-query-optimization',
  'Analisis dan optimalkan slow query database',
  E'Analisis SQL query berikut yang berjalan lambat:\n\n```sql\n{{query}}\n```\n\nSchema: ```sql\n{{schema}}\n```\n\nBerikan: analisis root cause, query optimized, index yang perlu dibuat.',
  'premium', 'advanced', 'gpt-4, claude', 'Database optimization',
  'Sertakan schema tabel agar AI bisa merekomendasikan index yang tepat.',
  '[]', '[]', '[]', '[]', true, NOW(), NOW()
FROM prompt_categories c WHERE c.slug = 'coding-development'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO prompts (id, category_id, title, slug, excerpt, content, access_level, difficulty, model_target, use_case, awareness_lesson, breakdown, variables, testing_checklist, failure_modes, is_published, created_at, updated_at)
SELECT gen_random_uuid(), c.id,
  'System Design Scalable', 'system-design-scalable',
  'Rancang arsitektur sistem yang scalable untuk traffic tinggi',
  E'Rancang arsitektur sistem untuk {{use_case}} dengan: traffic {{expected_traffic}}, data {{data_volume}}, latency {{latency_sla}}.\n\nCover: architecture diagram, komponen utama, database choice, caching, load balancing, failure handling.',
  'enthusiast', 'advanced', 'gpt-4, claude, grok', 'System design',
  'System design prompt membutuhkan constraints yang jelas: traffic, latency, dan data volume.',
  '[]', '[]', '[]', '[]', true, NOW(), NOW()
FROM prompt_categories c WHERE c.slug = 'coding-development'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO prompts (id, category_id, title, slug, excerpt, content, access_level, difficulty, model_target, use_case, awareness_lesson, breakdown, variables, testing_checklist, failure_modes, is_published, created_at, updated_at)
SELECT gen_random_uuid(), c.id,
  'Meta-Prompt Engineering', 'meta-prompt-engineering',
  'Buat prompt yang menghasilkan prompt lebih baik',
  E'Kamu adalah expert prompt engineer. Buat prompt optimal untuk:\n\nTask: {{task_description}}\nTarget AI: {{target_model}}\nOutput: {{desired_output}}\n\nBuat: prompt draft, breakdown tiap elemen, variasi A/B testing, anti-patterns.',
  'enthusiast', 'advanced', 'gpt-4, claude, grok', 'Prompt engineering',
  'Meta-prompt yang efektif mendefinisikan role AI, task, target, dan format output secara eksplisit.',
  '[]', '[]', '[]', '[]', true, NOW(), NOW()
FROM prompt_categories c WHERE c.slug = 'coding-development'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO prompts (id, category_id, title, slug, excerpt, content, access_level, difficulty, model_target, use_case, awareness_lesson, breakdown, variables, testing_checklist, failure_modes, is_published, created_at, updated_at)
SELECT gen_random_uuid(), c.id,
  'Architecture Review', 'code-architecture-review',
  'Review arsitektur codebase dan identifikasi technical debt',
  E'Lakukan architectural review untuk:\n\nStruktur: ```\n{{folder_structure}}\n```\n\nTech stack: {{tech_stack}}\n\nAnalisis: separation of concerns, dependencies, scalability, security, top 3 rekomendasi.',
  'enthusiast', 'advanced', 'gpt-4, claude', 'Code review',
  'Architecture review butuh konteks tech stack dan folder structure agar rekomendasi relevan.',
  '[]', '[]', '[]', '[]', true, NOW(), NOW()
FROM prompt_categories c WHERE c.slug = 'coding-development'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO prompts (id, category_id, title, slug, excerpt, content, access_level, difficulty, model_target, use_case, awareness_lesson, breakdown, variables, testing_checklist, failure_modes, is_published, created_at, updated_at)
SELECT gen_random_uuid(), c.id,
  'Setup CI/CD Pipeline', 'ci-cd-pipeline-setup',
  'Buat konfigurasi CI/CD yang lengkap untuk project',
  E'Buat CI/CD pipeline config:\n\nPlatform: {{ci_platform}}\nTech stack: {{tech_stack}}\nDeploy target: {{deploy_target}}\n\nSertakan: lint, test, build, deploy stages, environment-based deployment, rollback strategy.',
  'enthusiast', 'advanced', 'gpt-4, claude, grok', 'DevOps',
  'CI/CD prompt yang baik menyebut platform, tech stack, dan deployment target secara eksplisit.',
  '[]', '[]', '[]', '[]', true, NOW(), NOW()
FROM prompt_categories c WHERE c.slug = 'coding-development'
ON CONFLICT (slug) DO NOTHING;

-- ── Writing & Content ────────────────────────────────────────────────
INSERT INTO prompts (id, category_id, title, slug, excerpt, content, access_level, difficulty, model_target, use_case, awareness_lesson, breakdown, variables, testing_checklist, failure_modes, is_published, created_at, updated_at)
SELECT gen_random_uuid(), c.id, 'Outline Blog Post SEO', 'blog-post-outline', 'Buat outline blog post yang terstruktur dan SEO-friendly',
  E'Buat outline blog post untuk topik: {{topik}}\nTarget: {{target_audience}}\nKeyword: {{keyword}}\n\nSertakan: H1, H2, H3 per section, estimated word count, meta description.',
  'free', 'beginner', 'gpt-4, claude, grok', 'Content planning', 'Blog outline yang baik menyebut target audience dan keyword utama.',
  '[]', '[]', '[]', '[]', true, NOW(), NOW()
FROM prompt_categories c WHERE c.slug = 'writing-content' ON CONFLICT (slug) DO NOTHING;

INSERT INTO prompts (id, category_id, title, slug, excerpt, content, access_level, difficulty, model_target, use_case, awareness_lesson, breakdown, variables, testing_checklist, failure_modes, is_published, created_at, updated_at)
SELECT gen_random_uuid(), c.id, 'Instagram Caption Hook', 'instagram-caption-hook', 'Caption Instagram yang langsung hook pembaca',
  E'Tulis 5 variasi Instagram caption untuk: {{topik_atau_produk}}\nTone: {{tone}}\nCTA: {{cta}}\n\nSetiap caption: hook 3 kata pertama, max 150 karakter, 1-2 hashtag.',
  'free', 'beginner', 'gpt-4, claude, grok', 'Social media', 'Minta variasi (5 versi) untuk A/B test caption.',
  '[]', '[]', '[]', '[]', true, NOW(), NOW()
FROM prompt_categories c WHERE c.slug = 'writing-content' ON CONFLICT (slug) DO NOTHING;

INSERT INTO prompts (id, category_id, title, slug, excerpt, content, access_level, difficulty, model_target, use_case, awareness_lesson, breakdown, variables, testing_checklist, failure_modes, is_published, created_at, updated_at)
SELECT gen_random_uuid(), c.id, 'Cold Outreach Email', 'email-cold-outreach', 'Email cold outreach yang personal dan tidak terasa spam',
  E'Tulis cold email untuk {{tujuan}} kepada {{target}}.\n\nTentang mereka: {{tentang_mereka}}\nOffering: {{offering}}\nHook: {{personal_hook}}\n\nFormat: subject, opening personal, value prop, CTA, max 150 kata.',
  'free', 'beginner', 'gpt-4, claude', 'Email marketing', 'Cold email efektif membutuhkan personal hook yang menunjukkan riset.',
  '[]', '[]', '[]', '[]', true, NOW(), NOW()
FROM prompt_categories c WHERE c.slug = 'writing-content' ON CONFLICT (slug) DO NOTHING;

INSERT INTO prompts (id, category_id, title, slug, excerpt, content, access_level, difficulty, model_target, use_case, awareness_lesson, breakdown, variables, testing_checklist, failure_modes, is_published, created_at, updated_at)
SELECT gen_random_uuid(), c.id, 'Long-form SEO Article', 'long-form-article-seo', 'Artikel 2000+ kata teroptimasi untuk SEO',
  E'Tulis artikel long-form (min 2000 kata) tentang {{topik}} untuk {{audience}}.\nKeyword: {{main_keyword}}, {{secondary_keywords}}\n\nSertakan: intro engaging, H2/H3, data/statistik, FAQ, CTA.',
  'premium', 'intermediate', 'gpt-4, claude', 'Content marketing', 'Menyebut keyword sekunder menghasilkan artikel yang lebih teroptimasi.',
  '[]', '[]', '[]', '[]', true, NOW(), NOW()
FROM prompt_categories c WHERE c.slug = 'writing-content' ON CONFLICT (slug) DO NOTHING;

INSERT INTO prompts (id, category_id, title, slug, excerpt, content, access_level, difficulty, model_target, use_case, awareness_lesson, breakdown, variables, testing_checklist, failure_modes, is_published, created_at, updated_at)
SELECT gen_random_uuid(), c.id, 'YouTube Video Script', 'video-script-youtube', 'Script YouTube engaging dengan hook kuat 30 detik pertama',
  E'Buat video script untuk: {{topik}}\nDurasi: {{durasi}} menit\n\nStruktur: Hook (30s) → Intro (1m) → Main {{poin}} → Outro\nTambahkan [VISUAL] dan [B-ROLL] cues.',
  'premium', 'intermediate', 'gpt-4, claude, grok', 'Video production', 'Script YouTube efektif mendefinisikan durasi dan menyertakan visual cues.',
  '[]', '[]', '[]', '[]', true, NOW(), NOW()
FROM prompt_categories c WHERE c.slug = 'writing-content' ON CONFLICT (slug) DO NOTHING;

INSERT INTO prompts (id, category_id, title, slug, excerpt, content, access_level, difficulty, model_target, use_case, awareness_lesson, breakdown, variables, testing_checklist, failure_modes, is_published, created_at, updated_at)
SELECT gen_random_uuid(), c.id, 'Landing Page Copy', 'copywriting-landing-page', 'Copywriting landing page yang convert dengan AIDA framework',
  E'Tulis landing page copy untuk {{produk}} menggunakan AIDA.\n\nICP: {{ICP}}\nPain point: {{pain_point}}\nUSP: {{usp}}\nSocial proof: {{testimonials}}\n\nSertakan: hero, 3 benefits, objection handling, FAQ, CTA.',
  'premium', 'intermediate', 'gpt-4, claude', 'Conversion optimization', 'Landing page copy terbaik dimulai dari ICP dan pain point spesifik.',
  '[]', '[]', '[]', '[]', true, NOW(), NOW()
FROM prompt_categories c WHERE c.slug = 'writing-content' ON CONFLICT (slug) DO NOTHING;

INSERT INTO prompts (id, category_id, title, slug, excerpt, content, access_level, difficulty, model_target, use_case, awareness_lesson, breakdown, variables, testing_checklist, failure_modes, is_published, created_at, updated_at)
SELECT gen_random_uuid(), c.id, 'Brand Voice Guide', 'brand-voice-guide', 'Buat panduan brand voice yang konsisten untuk semua channel',
  E'Buat Brand Voice & Tone Guide untuk {{brand}} di industri {{industri}}.\n\nAudience: {{audience}}\nValues: {{values}}\nKompetitor: {{competitors}}\n\nOutput: voice karakteristik, tone per channel, dos/don''ts, contoh kalimat.',
  'enthusiast', 'advanced', 'gpt-4, claude', 'Brand strategy', 'Brand voice guide membutuhkan kompetitor sebagai benchmark diferensiasi.',
  '[]', '[]', '[]', '[]', true, NOW(), NOW()
FROM prompt_categories c WHERE c.slug = 'writing-content' ON CONFLICT (slug) DO NOTHING;

INSERT INTO prompts (id, category_id, title, slug, excerpt, content, access_level, difficulty, model_target, use_case, awareness_lesson, breakdown, variables, testing_checklist, failure_modes, is_published, created_at, updated_at)
SELECT gen_random_uuid(), c.id, 'Content Strategy 3 Bulan', 'content-strategy-3months', 'Roadmap konten 3 bulan aligned dengan business goal',
  E'Buat content strategy 3 bulan untuk {{brand}}, goal: {{goal}}.\n\nChannel: {{channels}}\nBudget: {{budget}}\nTeam: {{team}}\n\nOutput: content pillars, calendar framework, KPI per channel, distribution strategy.',
  'enthusiast', 'advanced', 'gpt-4, claude, grok', 'Content strategy', 'Strategy prompt membutuhkan constraints nyata (budget, team) agar output actionable.',
  '[]', '[]', '[]', '[]', true, NOW(), NOW()
FROM prompt_categories c WHERE c.slug = 'writing-content' ON CONFLICT (slug) DO NOTHING;

INSERT INTO prompts (id, category_id, title, slug, excerpt, content, access_level, difficulty, model_target, use_case, awareness_lesson, breakdown, variables, testing_checklist, failure_modes, is_published, created_at, updated_at)
SELECT gen_random_uuid(), c.id, 'LinkedIn Thought Leadership', 'ghostwriting-linkedin', 'Post LinkedIn thought leadership yang authentic dan high-engagement',
  E'Tulis LinkedIn post thought leadership untuk {{nama}} di {{expertise}}.\n\nAngle: {{sudut_pandang}}\nInsight: {{story_or_insight}}\n\nFormat: hook 1-2 baris, story, lesson, closing question. Max 1300 karakter.',
  'enthusiast', 'advanced', 'gpt-4, claude', 'Personal branding', 'Ghostwriting efektif membutuhkan sudut pandang unik agar terasa authentic.',
  '[]', '[]', '[]', '[]', true, NOW(), NOW()
FROM prompt_categories c WHERE c.slug = 'writing-content' ON CONFLICT (slug) DO NOTHING;

INSERT INTO prompts (id, category_id, title, slug, excerpt, content, access_level, difficulty, model_target, use_case, awareness_lesson, breakdown, variables, testing_checklist, failure_modes, is_published, created_at, updated_at)
SELECT gen_random_uuid(), c.id, 'Press Release Produk Baru', 'press-release-product', 'Press release yang menarik perhatian media dan jurnalis',
  E'Tulis press release untuk {{nama_produk}} dari {{perusahaan}}.\n\nApa: {{deskripsi}}\nKapan: {{tanggal}}\nKenapa penting: {{significance}}\nQuote: {{nama}} — {{jabatan}}\n\nFormat AP style, max 400 kata.',
  'premium', 'intermediate', 'gpt-4, claude', 'PR & Communications', 'Press release AP style: dateline, inverted pyramid, dan boilerplate.',
  '[]', '[]', '[]', '[]', true, NOW(), NOW()
FROM prompt_categories c WHERE c.slug = 'writing-content' ON CONFLICT (slug) DO NOTHING;

-- ── Image Generation ─────────────────────────────────────────────────
INSERT INTO prompts (id, category_id, title, slug, excerpt, content, access_level, difficulty, model_target, use_case, awareness_lesson, breakdown, variables, testing_checklist, failure_modes, is_published, created_at, updated_at)
SELECT gen_random_uuid(), c.id, 'Professional AI Headshot', 'portrait-professional-headshot', 'Foto headshot profesional untuk LinkedIn dan CV',
  'Professional corporate headshot, {{gender}} {{age}}s, confident smile, sharp business attire, studio lighting soft fill light, clean white background, shallow depth of field, Sony A7R 85mm portrait lens, high resolution.',
  'free', 'beginner', 'Midjourney, DALL-E 3', 'Professional photography', 'Headshot prompt kuat menyebut lighting type, background, lens, dan kamera.',
  '[]', '[]', '[]', '[]', true, NOW(), NOW()
FROM prompt_categories c WHERE c.slug = 'image-generation' ON CONFLICT (slug) DO NOTHING;

INSERT INTO prompts (id, category_id, title, slug, excerpt, content, access_level, difficulty, model_target, use_case, awareness_lesson, breakdown, variables, testing_checklist, failure_modes, is_published, created_at, updated_at)
SELECT gen_random_uuid(), c.id, 'Commercial Product Photography', 'product-photo-commercial', 'Foto produk komersial dengan lighting dramatis dan mood premium',
  'Commercial product photography of {{nama_produk}}, dramatic side lighting, premium material texture, clean minimalist white background, shallow depth of field bokeh, soft shadow, high-end advertising mood, shot on Hasselblad, 4K sharp detail.',
  'free', 'beginner', 'Midjourney, Stable Diffusion', 'E-commerce photography', 'Foto produk yang baik menyebut: lighting direction, background, texture, mood.',
  '[]', '[]', '[]', '[]', true, NOW(), NOW()
FROM prompt_categories c WHERE c.slug = 'image-generation' ON CONFLICT (slug) DO NOTHING;

INSERT INTO prompts (id, category_id, title, slug, excerpt, content, access_level, difficulty, model_target, use_case, awareness_lesson, breakdown, variables, testing_checklist, failure_modes, is_published, created_at, updated_at)
SELECT gen_random_uuid(), c.id, 'Cinematic Landscape', 'landscape-cinematic', 'Landscape sinematik dengan golden hour dan mood film',
  'Cinematic landscape photography, {{lokasi}}, golden hour soft light, dramatic clouds, wide angle composition, foreground interest, ray of god sunlight, Kodak film color grade, 8K ultra detailed, aerial drone perspective.',
  'free', 'beginner', 'Midjourney, DALL-E 3', 'Stock photography', 'Cinematic landscape lebih kuat dengan golden hour, foreground interest, camera spec.',
  '[]', '[]', '[]', '[]', true, NOW(), NOW()
FROM prompt_categories c WHERE c.slug = 'image-generation' ON CONFLICT (slug) DO NOTHING;

INSERT INTO prompts (id, category_id, title, slug, excerpt, content, access_level, difficulty, model_target, use_case, awareness_lesson, breakdown, variables, testing_checklist, failure_modes, is_published, created_at, updated_at)
SELECT gen_random_uuid(), c.id, 'Fantasy Character Design', 'character-design-fantasy', 'Desain karakter fantasy detail untuk game atau ilustrasi',
  'Fantasy character concept art, {{deskripsi_karakter}}, full body illustration, intricate armor detail, magical aura glow, dynamic pose, ArtStation quality game art style, soft rim lighting, detailed background environment.',
  'premium', 'intermediate', 'Midjourney, Stable Diffusion', 'Game art', 'Character design butuh: full body, pose, detail level, dan style reference.',
  '[]', '[]', '[]', '[]', true, NOW(), NOW()
FROM prompt_categories c WHERE c.slug = 'image-generation' ON CONFLICT (slug) DO NOTHING;

INSERT INTO prompts (id, category_id, title, slug, excerpt, content, access_level, difficulty, model_target, use_case, awareness_lesson, breakdown, variables, testing_checklist, failure_modes, is_published, created_at, updated_at)
SELECT gen_random_uuid(), c.id, 'Minimalist Logo Design', 'logo-minimalist-design', 'Logo minimalis yang bersih dan memorable',
  'Minimalist logo design for {{nama_brand}} in {{industri}}, clean vector style, geometric shapes, single color on white background, memorable and scalable, no gradients, Swiss design influence, flat icon + wordmark layout.',
  'premium', 'intermediate', 'Midjourney, DALL-E 3', 'Brand identity', 'Logo design prompt efektif menyebut: color constraint, style reference, scalability.',
  '[]', '[]', '[]', '[]', true, NOW(), NOW()
FROM prompt_categories c WHERE c.slug = 'image-generation' ON CONFLICT (slug) DO NOTHING;

INSERT INTO prompts (id, category_id, title, slug, excerpt, content, access_level, difficulty, model_target, use_case, awareness_lesson, breakdown, variables, testing_checklist, failure_modes, is_published, created_at, updated_at)
SELECT gen_random_uuid(), c.id, 'Aesthetic Food Photography', 'food-photography-aesthetic', 'Foto makanan yang aesthetic untuk restaurant atau food brand',
  'Gourmet food photography, {{nama_makanan}}, hero shot overhead angle, natural window light, rustic wood table, fresh garnish, shallow depth of field, warm muted Vogue Food style.',
  'premium', 'intermediate', 'Midjourney, DALL-E 3', 'Food & beverage marketing', 'Food photography kuat menyebut angle (overhead/45°), surface material, color palette.',
  '[]', '[]', '[]', '[]', true, NOW(), NOW()
FROM prompt_categories c WHERE c.slug = 'image-generation' ON CONFLICT (slug) DO NOTHING;

INSERT INTO prompts (id, category_id, title, slug, excerpt, content, access_level, difficulty, model_target, use_case, awareness_lesson, breakdown, variables, testing_checklist, failure_modes, is_published, created_at, updated_at)
SELECT gen_random_uuid(), c.id, 'UI/UX App Mockup', 'ui-ux-mockup-app', 'Mockup app UI yang modern dengan dark mode design',
  'Mobile app UI design for {{jenis_app}}, dark mode, glassmorphism elements, cyan accent color, clean typography, modern card components, subtle gradients, device frame perspective, Dribbble quality high-fidelity.',
  'enthusiast', 'advanced', 'Midjourney, DALL-E 3', 'UI/UX design', 'UI mockup prompt butuh: interface type, color scheme, design style reference.',
  '[]', '[]', '[]', '[]', true, NOW(), NOW()
FROM prompt_categories c WHERE c.slug = 'image-generation' ON CONFLICT (slug) DO NOTHING;

INSERT INTO prompts (id, category_id, title, slug, excerpt, content, access_level, difficulty, model_target, use_case, awareness_lesson, breakdown, variables, testing_checklist, failure_modes, is_published, created_at, updated_at)
SELECT gen_random_uuid(), c.id, 'Architectural Visualization', 'architectural-visualization', 'Render arsitektur 3D photorealistic untuk presentasi',
  'Photorealistic architectural visualization of {{bangunan}}, exterior view, golden hour lighting, lush landscape, people silhouettes for scale, V-Ray render quality, AIA award-winning style, 4K resolution.',
  'enthusiast', 'advanced', 'Midjourney, Stable Diffusion', 'Architecture & real estate', 'Architectural viz perlu: perspective, lighting time, dan render quality reference.',
  '[]', '[]', '[]', '[]', true, NOW(), NOW()
FROM prompt_categories c WHERE c.slug = 'image-generation' ON CONFLICT (slug) DO NOTHING;

INSERT INTO prompts (id, category_id, title, slug, excerpt, content, access_level, difficulty, model_target, use_case, awareness_lesson, breakdown, variables, testing_checklist, failure_modes, is_published, created_at, updated_at)
SELECT gen_random_uuid(), c.id, 'Data Infographic Design', 'infographic-data-visual', 'Infografis data yang clean dan mudah dipahami',
  'Professional infographic for {{topik_data}}, clean minimal style, bar charts and icons, blue-white palette, editorial quality, NYT data journalism aesthetic, square format for social media.',
  'enthusiast', 'advanced', 'DALL-E 3, Midjourney', 'Data visualization', 'Infografis yang baik menyebut format output (square/landscape) dan visualization type.',
  '[]', '[]', '[]', '[]', true, NOW(), NOW()
FROM prompt_categories c WHERE c.slug = 'image-generation' ON CONFLICT (slug) DO NOTHING;

INSERT INTO prompts (id, category_id, title, slug, excerpt, content, access_level, difficulty, model_target, use_case, awareness_lesson, breakdown, variables, testing_checklist, failure_modes, is_published, created_at, updated_at)
SELECT gen_random_uuid(), c.id, 'Social Media Banner Template', 'social-media-banner', 'Banner media sosial yang eye-catching dan on-brand',
  'Social media banner for {{platform}} ({{dimensi}}), promoting {{topik}}, bold typography headline, brand colors {{warna_utama}} and {{warna_sekunder}}, modern abstract background, high contrast for mobile visibility, professional layout.',
  'free', 'beginner', 'DALL-E 3, Midjourney', 'Social media marketing', 'Banner prompt harus menyebut platform, dimensi, dan warna brand.',
  '[]', '[]', '[]', '[]', true, NOW(), NOW()
FROM prompt_categories c WHERE c.slug = 'image-generation' ON CONFLICT (slug) DO NOTHING;

-- ── Business & Marketing ─────────────────────────────────────────────
INSERT INTO prompts (id, category_id, title, slug, excerpt, content, access_level, difficulty, model_target, use_case, awareness_lesson, breakdown, variables, testing_checklist, failure_modes, is_published, created_at, updated_at)
SELECT gen_random_uuid(), c.id, 'Pitch Deck Storyline', 'pitch-deck-storyline', 'Storyline pitch deck yang compelling untuk investor',
  E'Buat storyline pitch deck untuk {{startup}} raising {{funding}}.\n\nProblem: {{masalah}}\nSolution: {{solusi}}\nTraction: {{metrics}}\n\nStruktur: 12-15 slide dengan narrative arc dan key message per slide.',
  'free', 'beginner', 'gpt-4, claude, grok', 'Fundraising', 'Pitch deck yang kuat menggunakan narrative arc: Problem → Solution.',
  '[]', '[]', '[]', '[]', true, NOW(), NOW()
FROM prompt_categories c WHERE c.slug = 'business-marketing' ON CONFLICT (slug) DO NOTHING;

INSERT INTO prompts (id, category_id, title, slug, excerpt, content, access_level, difficulty, model_target, use_case, awareness_lesson, breakdown, variables, testing_checklist, failure_modes, is_published, created_at, updated_at)
SELECT gen_random_uuid(), c.id, 'Competitive Analysis Framework', 'competitive-analysis', 'Analisis kompetitor yang comprehensive dan actionable',
  E'Competitive analysis untuk {{produk}} vs {{kompetitor_1}}, {{kompetitor_2}}, {{kompetitor_3}}.\n\nAnalisis: feature comparison, pricing strategy, target segment, differentiators, positioning map, opportunity gaps.',
  'free', 'intermediate', 'gpt-4, claude, grok', 'Market research', 'Competitive analysis yang kuat berakhir dengan opportunity gaps, bukan sekedar comparison.',
  '[]', '[]', '[]', '[]', true, NOW(), NOW()
FROM prompt_categories c WHERE c.slug = 'business-marketing' ON CONFLICT (slug) DO NOTHING;

INSERT INTO prompts (id, category_id, title, slug, excerpt, content, access_level, difficulty, model_target, use_case, awareness_lesson, breakdown, variables, testing_checklist, failure_modes, is_published, created_at, updated_at)
SELECT gen_random_uuid(), c.id, 'Customer Persona & ICP', 'customer-persona-icp', 'Buat ICP dan persona customer yang detail dan data-driven',
  E'Buat ICP dan buyer persona untuk {{produk}}.\n\nBest customers: {{deskripsi}}\nIndustri: {{industri}}\nCompany size: {{ukuran}}\n\nOutput: firmographics, demographics, pain points, buying journey, messaging.',
  'free', 'intermediate', 'gpt-4, claude', 'Marketing strategy', 'ICP yang kuat dimulai dari best customers saat ini, bukan target ideal.',
  '[]', '[]', '[]', '[]', true, NOW(), NOW()
FROM prompt_categories c WHERE c.slug = 'business-marketing' ON CONFLICT (slug) DO NOTHING;

INSERT INTO prompts (id, category_id, title, slug, excerpt, content, access_level, difficulty, model_target, use_case, awareness_lesson, breakdown, variables, testing_checklist, failure_modes, is_published, created_at, updated_at)
SELECT gen_random_uuid(), c.id, 'Google Ads Copy', 'google-ads-copy', 'Copy Google Ads high CTR dengan responsive search ad format',
  E'Buat Google Ads RSA untuk {{produk}}.\nKeyword: {{keyword}}\nUSP: {{usp}}\n\nBuat: 15 headlines (max 30 char), 4 descriptions (max 90 char), 3 sitelink extensions.',
  'premium', 'intermediate', 'gpt-4, claude, grok', 'Paid advertising', 'Google Ads prompt harus menyebut character limits agar output langsung siap pakai.',
  '[]', '[]', '[]', '[]', true, NOW(), NOW()
FROM prompt_categories c WHERE c.slug = 'business-marketing' ON CONFLICT (slug) DO NOTHING;

INSERT INTO prompts (id, category_id, title, slug, excerpt, content, access_level, difficulty, model_target, use_case, awareness_lesson, breakdown, variables, testing_checklist, failure_modes, is_published, created_at, updated_at)
SELECT gen_random_uuid(), c.id, 'Market Sizing TAM/SAM/SOM', 'market-sizing-tam-sam', 'Kalkulasi TAM, SAM, SOM dengan metodologi kredibel',
  E'Market sizing untuk {{bisnis}} di {{region}}.\n\nTop-down: {{industri}}, {{segment}}\nBottom-up: {{harga}} × {{target_customers}}\n\nSertakan: TAM/SAM/SOM, asumsi jelas, sumber data, sensitivity analysis.',
  'premium', 'advanced', 'gpt-4, claude', 'Business planning', 'Market sizing kredibel menggunakan dua pendekatan: top-down dan bottom-up, lalu cross-validate.',
  '[]', '[]', '[]', '[]', true, NOW(), NOW()
FROM prompt_categories c WHERE c.slug = 'business-marketing' ON CONFLICT (slug) DO NOTHING;

INSERT INTO prompts (id, category_id, title, slug, excerpt, content, access_level, difficulty, model_target, use_case, awareness_lesson, breakdown, variables, testing_checklist, failure_modes, is_published, created_at, updated_at)
SELECT gen_random_uuid(), c.id, 'Growth Hacking Strategy', 'growth-hacking-strategy', 'Strategi growth hacking scalable untuk early-stage startup',
  E'Growth strategy untuk {{startup}} mencapai {{target}} dalam {{timeframe}}.\n\nMAU: {{mau}}, CVR: {{cvr}}, CAC: {{cac}}\n\nOutput: AARRR analysis, top 3 experiments, implementasi plan, success metrics.',
  'premium', 'advanced', 'gpt-4, claude, grok', 'Growth strategy', 'Growth strategy yang actionable dimulai dari AARRR metrics analysis.',
  '[]', '[]', '[]', '[]', true, NOW(), NOW()
FROM prompt_categories c WHERE c.slug = 'business-marketing' ON CONFLICT (slug) DO NOTHING;

INSERT INTO prompts (id, category_id, title, slug, excerpt, content, access_level, difficulty, model_target, use_case, awareness_lesson, breakdown, variables, testing_checklist, failure_modes, is_published, created_at, updated_at)
SELECT gen_random_uuid(), c.id, 'Product Positioning Statement', 'product-positioning-statement', 'Positioning statement yang sharp dan membedakan dari kompetitor',
  E'Buat positioning statement untuk {{produk}} menggunakan Geoffrey Moore''s template.\n\nFor {{customer}} who {{need}}, the {{product}} is a {{category}} that {{benefit}}, unlike {{alternative}}, {{differentiation}}.\n\nBuat 3 variasi + messaging house.',
  'enthusiast', 'advanced', 'gpt-4, claude', 'Product marketing', 'Positioning statement yang solid menggunakan Moore''s template dan divalidasi dengan kompetitor.',
  '[]', '[]', '[]', '[]', true, NOW(), NOW()
FROM prompt_categories c WHERE c.slug = 'business-marketing' ON CONFLICT (slug) DO NOTHING;

INSERT INTO prompts (id, category_id, title, slug, excerpt, content, access_level, difficulty, model_target, use_case, awareness_lesson, breakdown, variables, testing_checklist, failure_modes, is_published, created_at, updated_at)
SELECT gen_random_uuid(), c.id, 'Investor Memo One-Pager', 'investor-memo-one-pager', 'One-pager untuk investor yang compelling dan data-driven',
  E'Tulis investor memo one-pager untuk {{startup}} raising {{round}} di {{valuation}}.\n\nInclude: elevator pitch, problem/solution, market, business model, traction, team, use of funds, ask. Max 500 kata.',
  'enthusiast', 'advanced', 'gpt-4, claude, grok', 'Fundraising', 'Investor memo efektif mengutamakan traction dan team, bukan feature list.',
  '[]', '[]', '[]', '[]', true, NOW(), NOW()
FROM prompt_categories c WHERE c.slug = 'business-marketing' ON CONFLICT (slug) DO NOTHING;

INSERT INTO prompts (id, category_id, title, slug, excerpt, content, access_level, difficulty, model_target, use_case, awareness_lesson, breakdown, variables, testing_checklist, failure_modes, is_published, created_at, updated_at)
SELECT gen_random_uuid(), c.id, 'Pricing Strategy Analysis', 'pricing-strategy-analysis', 'Analisis dan rekomendasi pricing strategy yang optimal',
  E'Analisis pricing untuk {{produk}}.\n\nCOGS: {{cogs}}, Kompetitor: {{competitor_prices}}, Margin: {{margin}}, WTP: {{wtp}}\n\nEvaluasi: cost-plus, competitive, value-based. Rekomendasikan tier pricing jika relevan.',
  'enthusiast', 'advanced', 'gpt-4, claude', 'Pricing strategy', 'Pricing decision terbaik mempertimbangkan 3 sudut: cost, competition, customer value.',
  '[]', '[]', '[]', '[]', true, NOW(), NOW()
FROM prompt_categories c WHERE c.slug = 'business-marketing' ON CONFLICT (slug) DO NOTHING;

INSERT INTO prompts (id, category_id, title, slug, excerpt, content, access_level, difficulty, model_target, use_case, awareness_lesson, breakdown, variables, testing_checklist, failure_modes, is_published, created_at, updated_at)
SELECT gen_random_uuid(), c.id, 'Social Media Audit', 'social-media-audit', 'Audit performa social media dan rekomendasi improvement',
  E'Social media audit untuk {{brand}} di {{platform}}.\n\nFollowers: {{followers}}, Engagement: {{engagement}}, Top posts: {{konten}}, Frekuensi: {{frekuensi}}\n\nOutput: summary, gap analysis vs benchmark, 5 rekomendasi prioritas.',
  'free', 'beginner', 'gpt-4, claude, grok', 'Social media strategy', 'Audit yang actionable harus dibandingkan dengan benchmark industri.',
  '[]', '[]', '[]', '[]', true, NOW(), NOW()
FROM prompt_categories c WHERE c.slug = 'business-marketing' ON CONFLICT (slug) DO NOTHING;

-- ── Education & Learning ─────────────────────────────────────────────
INSERT INTO prompts (id, category_id, title, slug, excerpt, content, access_level, difficulty, model_target, use_case, awareness_lesson, breakdown, variables, testing_checklist, failure_modes, is_published, created_at, updated_at)
SELECT gen_random_uuid(), c.id, 'Explain Like I''m 5', 'explain-like-five', 'Jelaskan konsep kompleks dengan analogi sederhana',
  E'Jelaskan {{konsep}} kepada seseorang tanpa background di bidang ini.\n\nGunakan: analogi sehari-hari, contoh konkret, hindari jargon.\nStruktur: overview → komponen → cara kerja → kenapa penting.',
  'free', 'beginner', 'gpt-4, claude, grok', 'Learning & education', 'ELI5 yang efektif menggunakan analogi sehari-hari, bukan menyederhanakan istilah teknis.',
  '[]', '[]', '[]', '[]', true, NOW(), NOW()
FROM prompt_categories c WHERE c.slug = 'education-learning' ON CONFLICT (slug) DO NOTHING;

INSERT INTO prompts (id, category_id, title, slug, excerpt, content, access_level, difficulty, model_target, use_case, awareness_lesson, breakdown, variables, testing_checklist, failure_modes, is_published, created_at, updated_at)
SELECT gen_random_uuid(), c.id, 'Personalized Study Plan', 'study-plan-personalized', 'Buat study plan yang disesuaikan dengan level dan tujuan',
  E'Buat personalized study plan untuk {{subjek}} dalam {{durasi}} minggu.\n\nLevel: {{current_level}}\nTujuan: {{learning_goal}}\nWaktu: {{jam_per_hari}} jam/hari\nLearning style: {{style}}\n\nOutput: weekly breakdown, resources, milestones.',
  'free', 'beginner', 'gpt-4, claude, grok', 'Self-directed learning', 'Study plan efektif mempertimbangkan waktu tersedia dan learning style.',
  '[]', '[]', '[]', '[]', true, NOW(), NOW()
FROM prompt_categories c WHERE c.slug = 'education-learning' ON CONFLICT (slug) DO NOTHING;

INSERT INTO prompts (id, category_id, title, slug, excerpt, content, access_level, difficulty, model_target, use_case, awareness_lesson, breakdown, variables, testing_checklist, failure_modes, is_published, created_at, updated_at)
SELECT gen_random_uuid(), c.id, 'Quiz Generator', 'quiz-generator', 'Generate kuis dengan berbagai level kesulitan dari materi',
  E'Buat kuis 10 soal dari: {{materi}}\n\nDifficulty: {{easy/medium/hard}}\nFormat: multiple choice (4 pilihan) dan true/false\nTambahkan penjelasan jawaban dan answer key.',
  'free', 'beginner', 'gpt-4, claude, grok', 'Assessment', 'Quiz yang baik mengukur pemahaman dan aplikasi, bukan sekedar recall fakta.',
  '[]', '[]', '[]', '[]', true, NOW(), NOW()
FROM prompt_categories c WHERE c.slug = 'education-learning' ON CONFLICT (slug) DO NOTHING;

INSERT INTO prompts (id, category_id, title, slug, excerpt, content, access_level, difficulty, model_target, use_case, awareness_lesson, breakdown, variables, testing_checklist, failure_modes, is_published, created_at, updated_at)
SELECT gen_random_uuid(), c.id, 'Concept Map Builder', 'concept-map-builder', 'Buat concept map visual untuk memahami hubungan antar konsep',
  E'Buat concept map untuk {{topik}}.\n\nSertakan: central concept, 4-6 main branches, sub-concepts, connecting relationships, cross-links antar branch.\nFormat sebagai nested list dengan relationship labels.',
  'premium', 'intermediate', 'gpt-4, claude', 'Visual learning', 'Concept map yang baik menyertakan cross-links untuk hubungan non-linear antar konsep.',
  '[]', '[]', '[]', '[]', true, NOW(), NOW()
FROM prompt_categories c WHERE c.slug = 'education-learning' ON CONFLICT (slug) DO NOTHING;

INSERT INTO prompts (id, category_id, title, slug, excerpt, content, access_level, difficulty, model_target, use_case, awareness_lesson, breakdown, variables, testing_checklist, failure_modes, is_published, created_at, updated_at)
SELECT gen_random_uuid(), c.id, 'Feynman Technique', 'feynman-technique-explainer', 'Gunakan Feynman Technique untuk menguji pemahaman mendalam',
  E'Gunakan Feynman Technique untuk {{konsep}}.\n\nPendapat saya: {{current_position}}\n\nStep: (1) jelaskan bahasa SD, (2) identifikasi bagian sulit, (3) perkuat dengan analogi, (4) ringkasan 3 kalimat.',
  'premium', 'intermediate', 'gpt-4, claude, grok', 'Deep learning', 'Feynman technique yang kuat mengidentifikasi gap pemahaman secara eksplisit.',
  '[]', '[]', '[]', '[]', true, NOW(), NOW()
FROM prompt_categories c WHERE c.slug = 'education-learning' ON CONFLICT (slug) DO NOTHING;

INSERT INTO prompts (id, category_id, title, slug, excerpt, content, access_level, difficulty, model_target, use_case, awareness_lesson, breakdown, variables, testing_checklist, failure_modes, is_published, created_at, updated_at)
SELECT gen_random_uuid(), c.id, 'Case Study Analysis', 'case-study-analysis', 'Analisis case study dengan framework yang terstruktur',
  E'Analisis case study: {{deskripsi}}\n\nGunakan framework: {{SWOT/Porter''s/McKinsey}}\n\nOutput: situational analysis, root cause, 3 alternative solutions, rekomendasi dengan justifikasi, implementation roadmap.',
  'premium', 'advanced', 'gpt-4, claude', 'Business education', 'Case study yang kuat selalu menawarkan beberapa alternatif sebelum rekomendasi.',
  '[]', '[]', '[]', '[]', true, NOW(), NOW()
FROM prompt_categories c WHERE c.slug = 'education-learning' ON CONFLICT (slug) DO NOTHING;

INSERT INTO prompts (id, category_id, title, slug, excerpt, content, access_level, difficulty, model_target, use_case, awareness_lesson, breakdown, variables, testing_checklist, failure_modes, is_published, created_at, updated_at)
SELECT gen_random_uuid(), c.id, 'Research Paper Summary', 'research-paper-summary', 'Rangkum academic paper menjadi actionable insights',
  E'Rangkum paper berikut untuk non-academic audience:\n\n{{abstract}}\n\nOutput: TL;DR (2 kalimat), Problem, Method, Key findings, Implications, Limitations, What to do next.',
  'enthusiast', 'advanced', 'gpt-4, claude', 'Research', 'Paper summary harus menyertakan implications dan limitations, bukan hanya findings.',
  '[]', '[]', '[]', '[]', true, NOW(), NOW()
FROM prompt_categories c WHERE c.slug = 'education-learning' ON CONFLICT (slug) DO NOTHING;

INSERT INTO prompts (id, category_id, title, slug, excerpt, content, access_level, difficulty, model_target, use_case, awareness_lesson, breakdown, variables, testing_checklist, failure_modes, is_published, created_at, updated_at)
SELECT gen_random_uuid(), c.id, 'Socratic Questioning Method', 'socratic-questioning', 'Gunakan Socratic questioning untuk berpikir lebih kritis',
  E'Gunakan Socratic questioning untuk topik: {{topik}}\n\nPendapat saya: {{current_position}}\n\nTanyakan pertanyaan untuk: klarifikasi asumsi, test evidence, explore perspektif lain, identify logical fallacies. Bimbing dengan pertanyaan, jangan langsung jawab.',
  'enthusiast', 'advanced', 'gpt-4, claude, grok', 'Critical thinking', 'Socratic method efektif membimbing dengan pertanyaan, bukan langsung jawaban.',
  '[]', '[]', '[]', '[]', true, NOW(), NOW()
FROM prompt_categories c WHERE c.slug = 'education-learning' ON CONFLICT (slug) DO NOTHING;

INSERT INTO prompts (id, category_id, title, slug, excerpt, content, access_level, difficulty, model_target, use_case, awareness_lesson, breakdown, variables, testing_checklist, failure_modes, is_published, created_at, updated_at)
SELECT gen_random_uuid(), c.id, 'Learning Roadmap Skill Baru', 'learning-roadmap-skill', 'Roadmap belajar skill baru dari zero ke job-ready',
  E'Buat learning roadmap dari zero ke job-ready untuk: {{skill}}\n\nTimeline: {{timeline}}\nBackground: {{background}}\n\nOutput: Phase 1-3 dengan milestones, resources (free & paid), portfolio projects, skills untuk resume, community.',
  'enthusiast', 'advanced', 'gpt-4, claude, grok', 'Career development', 'Learning roadmap solid menyertakan portfolio projects dan community, bukan hanya resource list.',
  '[]', '[]', '[]', '[]', true, NOW(), NOW()
FROM prompt_categories c WHERE c.slug = 'education-learning' ON CONFLICT (slug) DO NOTHING;

INSERT INTO prompts (id, category_id, title, slug, excerpt, content, access_level, difficulty, model_target, use_case, awareness_lesson, breakdown, variables, testing_checklist, failure_modes, is_published, created_at, updated_at)
SELECT gen_random_uuid(), c.id, 'Flashcard Generator', 'flashcard-generator', 'Generate flashcard spaced repetition dari materi belajar',
  E'Buat 20 flashcard untuk: {{topik}}\n\nFormat: Front (term/question singkat) → Back (jawaban + contoh konkret)\n\nPrioritas: konsep fundamental, distinctions membingungkan, formulas/frameworks kunci.\nOptimalkan untuk spaced repetition (Anki-style).',
  'free', 'beginner', 'gpt-4, claude, grok', 'Memorization', 'Flashcard terbaik fokus pada distinctions yang membingungkan, bukan hanya definisi.',
  '[]', '[]', '[]', '[]', true, NOW(), NOW()
FROM prompt_categories c WHERE c.slug = 'education-learning' ON CONFLICT (slug) DO NOTHING;

-- ── Creative & Art ───────────────────────────────────────────────────
INSERT INTO prompts (id, category_id, title, slug, excerpt, content, access_level, difficulty, model_target, use_case, awareness_lesson, breakdown, variables, testing_checklist, failure_modes, is_published, created_at, updated_at)
SELECT gen_random_uuid(), c.id, 'Short Story Opening Hook', 'short-story-opening', 'Buka cerita pendek dengan in medias res yang menarik',
  E'Tulis 3 opening paragraph untuk cerita pendek:\n\nGenre: {{genre}}\nProtagonist: {{karakter}}\nKonflik: {{konflik}}\n\nTeknik: in medias res, dialogue hook, setting atmosphere. Max 150 kata per opening.',
  'free', 'beginner', 'gpt-4, claude, grok', 'Creative writing', 'Opening cerita yang kuat menggunakan in medias res, bukan backstory.',
  '[]', '[]', '[]', '[]', true, NOW(), NOW()
FROM prompt_categories c WHERE c.slug = 'creative-art' ON CONFLICT (slug) DO NOTHING;

INSERT INTO prompts (id, category_id, title, slug, excerpt, content, access_level, difficulty, model_target, use_case, awareness_lesson, breakdown, variables, testing_checklist, failure_modes, is_published, created_at, updated_at)
SELECT gen_random_uuid(), c.id, 'World Building Framework', 'worldbuilding-framework', 'Bangun dunia fiksi yang konsisten dan immersive',
  E'Bangun dunia untuk {{jenis_cerita}}: {{deskripsi_singkat}}\n\nDevelop: geography, political systems, economy, magic/technology rules, culture/religion, history.\nFokus pada: internal consistency dan 3 unique elements.',
  'free', 'intermediate', 'gpt-4, claude', 'Creative writing', 'World building kuat dimulai dari rules yang konsisten, bukan nama tempat dan karakter.',
  '[]', '[]', '[]', '[]', true, NOW(), NOW()
FROM prompt_categories c WHERE c.slug = 'creative-art' ON CONFLICT (slug) DO NOTHING;

INSERT INTO prompts (id, category_id, title, slug, excerpt, content, access_level, difficulty, model_target, use_case, awareness_lesson, breakdown, variables, testing_checklist, failure_modes, is_published, created_at, updated_at)
SELECT gen_random_uuid(), c.id, 'Puisi dalam Berbagai Gaya', 'poem-various-styles', 'Tulis puisi dengan berbagai gaya dan struktur berbeda',
  E'Tulis 4 versi puisi tentang {{tema}}:\n\n1. Haiku (5-7-5)\n2. Free verse dengan imagery kuat\n3. Soneta (14 baris, ABAB CDCD EFEF GG)\n4. Prose poetry\n\nSetiap versi: sensory language + 1 extended metaphor.',
  'free', 'beginner', 'gpt-4, claude, grok', 'Poetry', 'Menulis puisi dalam beberapa gaya sekaligus adalah cara terbaik memahami perbedaan teknik.',
  '[]', '[]', '[]', '[]', true, NOW(), NOW()
FROM prompt_categories c WHERE c.slug = 'creative-art' ON CONFLICT (slug) DO NOTHING;

INSERT INTO prompts (id, category_id, title, slug, excerpt, content, access_level, difficulty, model_target, use_case, awareness_lesson, breakdown, variables, testing_checklist, failure_modes, is_published, created_at, updated_at)
SELECT gen_random_uuid(), c.id, 'Game Mechanic Design', 'game-mechanic-design', 'Desain game mechanic yang engaging dan balanced',
  E'Desain core game mechanic untuk {{jenis_game}} tema {{tema}}.\n\nPlatform: {{platform}}\n\nOutput: core gameplay loop 30s, progression system, player motivation (Bartle''s taxonomy), difficulty scaling, fun moments, risks.',
  'premium', 'intermediate', 'gpt-4, claude, grok', 'Game design', 'Game mechanic yang baik mendefinisikan feedback loops dan motivation.',
  '[]', '[]', '[]', '[]', true, NOW(), NOW()
FROM prompt_categories c WHERE c.slug = 'creative-art' ON CONFLICT (slug) DO NOTHING;

INSERT INTO prompts (id, category_id, title, slug, excerpt, content, access_level, difficulty, model_target, use_case, awareness_lesson, breakdown, variables, testing_checklist, failure_modes, is_published, created_at, updated_at)
SELECT gen_random_uuid(), c.id, 'Screenplay Scene', 'screenplay-scene', 'Tulis scene screenplay dengan format industri yang proper',
  E'Tulis screenplay scene untuk {{deskripsi_scene}}.\n\nKarakter: {{karakter}}\nTujuan: {{scene_objective}}\nKonflik: {{konflik}}\n\nFormat industri standar: scene heading, action lines (present tense), character, dialogue, parenthetical. Max 2 halaman.',
  'premium', 'intermediate', 'gpt-4, claude', 'Screenwriting', 'Screenplay scene yang kuat memiliki clear scene objective.',
  '[]', '[]', '[]', '[]', true, NOW(), NOW()
FROM prompt_categories c WHERE c.slug = 'creative-art' ON CONFLICT (slug) DO NOTHING;

INSERT INTO prompts (id, category_id, title, slug, excerpt, content, access_level, difficulty, model_target, use_case, awareness_lesson, breakdown, variables, testing_checklist, failure_modes, is_published, created_at, updated_at)
SELECT gen_random_uuid(), c.id, 'Song Lyric Writing', 'music-lyric-writing', 'Tulis lirik lagu dengan verse-chorus yang kuat',
  E'Tulis lirik {{genre}} tentang {{tema}}.\n\nStruktur: V1 → Pre-chorus → Chorus → V2 → Pre-chorus → Chorus → Bridge → Final chorus\n\nReq: chorus earworm, rhyme scheme {{ABAB/AABB}}, title hook di chorus, metaphor konsisten.',
  'premium', 'intermediate', 'gpt-4, claude, grok', 'Music', 'Lirik yang kuat menggunakan satu extended metaphor yang konsisten dari verse hingga bridge.',
  '[]', '[]', '[]', '[]', true, NOW(), NOW()
FROM prompt_categories c WHERE c.slug = 'creative-art' ON CONFLICT (slug) DO NOTHING;

INSERT INTO prompts (id, category_id, title, slug, excerpt, content, access_level, difficulty, model_target, use_case, awareness_lesson, breakdown, variables, testing_checklist, failure_modes, is_published, created_at, updated_at)
SELECT gen_random_uuid(), c.id, 'Brand Story Narrative', 'brand-story-narrative', 'Bangun brand story yang authentic menggunakan StoryBrand',
  E'Buat brand story untuk {{brand}} menggunakan StoryBrand framework.\n\nFounder story: {{cerita}}\nCustomer hero: {{hero}}\nProblem: {{problem}}\nTransformation: {{transformation}}\n\nOutput: origin story (250 kata), hero journey, manifesto (100 kata), 5 tagline options.',
  'enthusiast', 'advanced', 'gpt-4, claude', 'Brand storytelling', 'StoryBrand menempatkan customer sebagai hero, bukan brand.',
  '[]', '[]', '[]', '[]', true, NOW(), NOW()
FROM prompt_categories c WHERE c.slug = 'creative-art' ON CONFLICT (slug) DO NOTHING;

INSERT INTO prompts (id, category_id, title, slug, excerpt, content, access_level, difficulty, model_target, use_case, awareness_lesson, breakdown, variables, testing_checklist, failure_modes, is_published, created_at, updated_at)
SELECT gen_random_uuid(), c.id, 'Interactive Narrative Design', 'interactive-narrative-design', 'Desain narrative branching untuk game atau interactive fiction',
  E'Desain interactive narrative untuk {{jenis_media}}.\n\nSetup: {{premis}}\n\nBuat: inciting incident, 3 decision points (2-3 pilihan tiap), konsekuensi meaningful, 2 endings.\nFlowchart format: A → B1/B2. Setiap pilihan punya moral trade-off.',
  'enthusiast', 'advanced', 'gpt-4, claude, grok', 'Game narrative', 'Interactive narrative yang kuat memiliki moral trade-offs, bukan pilihan jelas benar/salah.',
  '[]', '[]', '[]', '[]', true, NOW(), NOW()
FROM prompt_categories c WHERE c.slug = 'creative-art' ON CONFLICT (slug) DO NOTHING;

INSERT INTO prompts (id, category_id, title, slug, excerpt, content, access_level, difficulty, model_target, use_case, awareness_lesson, breakdown, variables, testing_checklist, failure_modes, is_published, created_at, updated_at)
SELECT gen_random_uuid(), c.id, 'Artistic Style Analysis', 'artistic-style-transfer', 'Analisis gaya seni seniman terkenal dan aplikasikan ke karya baru',
  E'Analisis gaya artistik {{seniman/movement}} dan buat prompt image generation dengan style ini untuk {{subject_baru}}.\n\nAnalisis: signature elements, color palette, composition, brushwork, themes.\nJelaskan kenapa setiap element prompt penting.',
  'enthusiast', 'advanced', 'gpt-4, claude, Midjourney', 'Art direction', 'Style transfer efektif membutuhkan pemahaman signature elements, bukan sekedar nama seniman.',
  '[]', '[]', '[]', '[]', true, NOW(), NOW()
FROM prompt_categories c WHERE c.slug = 'creative-art' ON CONFLICT (slug) DO NOTHING;

INSERT INTO prompts (id, category_id, title, slug, excerpt, content, access_level, difficulty, model_target, use_case, awareness_lesson, breakdown, variables, testing_checklist, failure_modes, is_published, created_at, updated_at)
SELECT gen_random_uuid(), c.id, 'Creative Brief Agency', 'creative-brief-agency', 'Buat creative brief yang comprehensive untuk tim kreatif',
  E'Buat creative brief untuk {{project}}.\n\nBrand: {{brand}}\nObjective: {{objective}}\nAudience: {{audience}}\nKey message: {{single_message}}\nDeliverables: {{list}}\nTimeline: {{deadline}}\nBudget: {{budget}}\n\nSertakan: mandatories, tone of voice, reference dos/don''ts, success metrics.',
  'enthusiast', 'advanced', 'gpt-4, claude', 'Creative production', 'Creative brief efektif memiliki single key message.',
  '[]', '[]', '[]', '[]', true, NOW(), NOW()
FROM prompt_categories c WHERE c.slug = 'creative-art' ON CONFLICT (slug) DO NOTHING;
