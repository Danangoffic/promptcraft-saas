"use client";

import { useState } from "react";

const faqs = [
  {
    q: "Apa perbedaan Free, Premium, dan Enthusiast?",
    a: "Free: akses prompt library dasar, max 5 bookmarks. Premium: unlimited bookmarks, Grok generation, advanced challenges. Enthusiast: semua fitur Premium + admin review queue, priority support, custom prompt requests."
  },
  {
    q: "Bisa upgrade/downgrade kapan saja?",
    a: "Ya, bisa kapan saja. Jika upgrade, biaya dihitung prorata. Jika downgrade, berlaku di periode berikutnya."
  },
  {
    q: "Apakah ada trial gratis?",
    a: "Ya, Free plan tersedia selamanya tanpa perlu kartu kredit. Coba fitur dasar dan lihat apakah cocok untuk kebutuhan Anda."
  },
  {
    q: "Bagaimana jika saya ingin membatalkan langganan?",
    a: "Bisa dibatalkan kapan saja dari halaman Account. Akses tetap aktif sampai periode berakhir. Tidak ada biaya pembatalan."
  },
  {
    q: "Apakah prompt library terus diperbarui?",
    a: "Ya, kami menambah prompt baru setiap minggu. Untuk Enthusiast, Anda juga bisa submit custom prompt requests yang akan ditinjau admin."
  },
  {
    q: "Bagaimana dengan data privacy?",
    a: "Data Anda aman dengan Supabase PostgreSQL yang terenkripsi. Kami tidak pernah membagikan data ke pihak ketiga tanpa izin."
  }
];

export default function FAQSection() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section className="mt-20">
      <div className="mb-10">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-300">FAQ</p>
        <h2 className="mt-3 text-3xl font-black">Pertanyaan Umum</h2>
      </div>

      <div className="space-y-3">
        {faqs.map((faq, idx) => (
          <div key={idx} className="rounded-2xl border border-white/10 bg-white/5">
            <button
              onClick={() => setOpen(open === idx ? null : idx)}
              className="w-full px-6 py-4 text-left font-bold text-white hover:bg-white/5 transition-colors flex items-center justify-between"
            >
              {faq.q}
              <span className={`text-cyan-300 transition-transform ${open === idx ? "rotate-180" : ""}`}>
                ▼
              </span>
            </button>
            {open === idx && (
              <div className="border-t border-white/10 px-6 py-4 text-slate-300">
                {faq.a}
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
