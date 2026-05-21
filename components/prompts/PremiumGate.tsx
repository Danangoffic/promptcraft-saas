import Link from "next/link";
import type { AccessLevel } from "@/generated/prisma/client/client";

interface PremiumGateProps {
  requiredLevel: AccessLevel;
  promptTitle: string;
  excerpt?: string | null;
}

const tierLabel: Record<AccessLevel, string> = {
  free: "Free",
  premium: "Premium",
  enthusiast: "Enthusiast"
};

const tierColor: Record<AccessLevel, string> = {
  free: "text-slate-300 bg-slate-300/10 border-slate-300/20",
  premium: "text-cyan-300 bg-cyan-300/10 border-cyan-300/20",
  enthusiast: "text-violet-300 bg-violet-300/10 border-violet-300/20"
};

const tierCta: Record<AccessLevel, string> = {
  free: "Daftar Gratis",
  premium: "Upgrade ke Premium",
  enthusiast: "Upgrade ke Enthusiast"
};

export default function PremiumGate({ requiredLevel, promptTitle, excerpt }: PremiumGateProps) {
  return (
    <div className="relative mt-8 overflow-hidden rounded-3xl border border-white/10 bg-white/5">
      {/* Preview blur — konten dummy, bukan data asli */}
      {excerpt && (
        <div className="select-none px-8 pt-8 pb-4">
          <p className="line-clamp-2 text-sm leading-7 text-slate-400 blur-sm">{excerpt}</p>
          <p className="mt-2 text-sm leading-7 text-slate-400 blur-sm">
            Lorem ipsum dolor sit amet consectetur adipisicing elit. Quisquam, quos. Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium.
          </p>
        </div>
      )}

      {/* Overlay gate */}
      <div className="flex flex-col items-center justify-center gap-6 px-8 py-14 text-center">
        {/* Ikon kunci */}
        <div className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold ${tierColor[requiredLevel]}`}>
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
            <path
              fillRule="evenodd"
              d="M10 1a4.5 4.5 0 0 0-4.5 4.5V9H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-.5V5.5A4.5 4.5 0 0 0 10 1Zm3 8V5.5a3 3 0 1 0-6 0V9h6Z"
              clipRule="evenodd"
            />
          </svg>
          Konten {tierLabel[requiredLevel]}
        </div>

        <div>
          <h2 className="text-2xl font-black">{promptTitle}</h2>
          <p className="mt-3 max-w-md text-sm leading-6 text-slate-400">
            Konten ini eksklusif untuk member{" "}
            <span className="font-semibold text-white">{tierLabel[requiredLevel]}</span>.
            Upgrade sekarang untuk mengakses prompt lengkap, negative prompt, awareness lesson, dan variasi prompt.
          </p>
        </div>

        <Link
          href="/pricing"
          className="rounded-full bg-cyan-300 px-6 py-3 font-bold text-slate-950 transition hover:bg-cyan-200"
        >
          {tierCta[requiredLevel]}
        </Link>

        <Link href="/prompts" className="text-sm text-slate-500 hover:text-slate-300">
          ← Kembali ke Prompt Library
        </Link>
      </div>
    </div>
  );
}
