import { notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getSubscriptionStatus, canAccessPrompt, type AccessLevel } from "@/lib/subscription";
import PremiumGate from "@/components/prompts/PremiumGate";

interface PromptDetailPageProps {
  params: Promise<{ slug: string }>;
}

export default async function PromptDetailPage({ params }: PromptDetailPageProps) {
  const { slug } = await params;
  const supabase = await createClient();

  // ─── TAHAP 1: Fetch metadata saja — aman untuk semua user ───────────────────
  const { data: meta } = await supabase
    .from("prompts")
    .select("id,title,slug,excerpt,access_level,model_target,prompt_categories(name)")
    .eq("slug", slug)
    .eq("is_published", true)
    .single();

  if (!meta) notFound();

  // ─── TAHAP 2: Cek akses berdasarkan tier user ────────────────────────────────
  const { accessLevel } = await getSubscriptionStatus();
  const promptAccessLevel = meta.access_level as AccessLevel;
  const hasAccess = canAccessPrompt(accessLevel, promptAccessLevel);

  // ─── TAHAP 3: Jika tidak punya akses, tampilkan gate — data sensitif tidak di-fetch ──
  if (!hasAccess) {
    return (
      <main className="mx-auto max-w-4xl px-6 py-16">
        <Link href="/prompts" className="text-sm text-slate-500 hover:text-slate-300">
          ← Kembali ke Prompt Library
        </Link>
        <div className="mt-6">
          <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase text-slate-300">
            {meta.access_level}
          </span>
          {meta.model_target && (
            <span className="ml-3 text-xs text-slate-500">{meta.model_target}</span>
          )}
        </div>
        <h1 className="mt-5 text-4xl font-black">{meta.title}</h1>
        {meta.excerpt && (
          <p className="mt-3 text-slate-400">{meta.excerpt}</p>
        )}
        <PremiumGate
          requiredLevel={promptAccessLevel}
          promptTitle={meta.title}
          excerpt={meta.excerpt}
        />
      </main>
    );
  }

  // ─── TAHAP 4: Akses granted — fetch konten lengkap ──────────────────────────
  const { data: prompt } = await supabase
    .from("prompts")
    .select(
      "id,title,slug,excerpt,access_level,model_target,content,negative_prompt,awareness_lesson,breakdown,variables,testing_checklist,failure_modes,prompt_categories(name),prompt_variations(title,content,notes)"
    )
    .eq("slug", slug)
    .eq("is_published", true)
    .single();

  if (!prompt) notFound();

  const variations = prompt.prompt_variations as {
    title: string;
    content: string;
    notes?: string | null;
  }[] | null;

  return (
    <main className="mx-auto max-w-4xl px-6 py-16">
      <Link href="/prompts" className="text-sm text-slate-500 hover:text-slate-300">
        ← Kembali ke Prompt Library
      </Link>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase text-cyan-200">
          {prompt.access_level}
        </span>
        {prompt.model_target && (
          <span className="text-xs text-slate-500">{prompt.model_target}</span>
        )}
        {prompt.prompt_categories && (
          <span className="text-xs text-slate-500">
            {(prompt.prompt_categories as { name: string }).name}
          </span>
        )}
      </div>

      <h1 className="mt-5 text-4xl font-black">{prompt.title}</h1>
      {prompt.excerpt && (
        <p className="mt-3 text-lg text-slate-300">{prompt.excerpt}</p>
      )}

      {/* Prompt utama */}
      <section className="mt-10 rounded-3xl border border-white/10 bg-white/5 p-6">
        <h2 className="text-xl font-bold">Prompt</h2>
        <pre className="mt-4 whitespace-pre-wrap rounded-2xl bg-slate-950 p-5 text-sm leading-7 text-slate-200">
          {prompt.content}
        </pre>
      </section>

      {/* Negative Prompt */}
      {prompt.negative_prompt && (
        <section className="mt-6 rounded-3xl border border-white/10 bg-white/5 p-6">
          <h2 className="text-xl font-bold">Negative Prompt</h2>
          <pre className="mt-4 whitespace-pre-wrap rounded-2xl bg-slate-950 p-5 text-sm leading-7 text-slate-200">
            {prompt.negative_prompt}
          </pre>
        </section>
      )}

      {/* Prompt Awareness */}
      {prompt.awareness_lesson && (
        <section className="mt-6 rounded-3xl border border-cyan-300/20 bg-cyan-300/10 p-6">
          <h2 className="text-xl font-bold">Prompt Awareness</h2>
          <p className="mt-3 text-slate-200">{prompt.awareness_lesson}</p>
        </section>
      )}

      {/* Variasi Prompt */}
      {variations && variations.length > 0 && (
        <section className="mt-6 rounded-3xl border border-white/10 bg-white/5 p-6">
          <h2 className="text-xl font-bold">Variasi Prompt</h2>
          <div className="mt-4 space-y-5">
            {variations.map((v, i) => (
              <div key={i} className="rounded-2xl border border-white/10 bg-slate-950/60 p-5">
                <p className="font-semibold text-cyan-200">{v.title}</p>
                <pre className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-300">
                  {v.content}
                </pre>
                {v.notes && (
                  <p className="mt-3 text-xs text-slate-500">{v.notes}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
