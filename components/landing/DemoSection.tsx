"use client";

import { useState } from "react";

const demos = [
  {
    id: 1,
    title: "Cinematic Product Photography",
    category: "Image Generation",
    prompt: "Create a cinematic product photo with dramatic softbox lighting, premium material detail, clean composition, and high-end advertising mood.",
    breakdown: {
      subject: "Product (unspecified, user defines)",
      lighting: "Dramatic softbox lighting",
      style: "Cinematic, high-end advertising",
      composition: "Clean, premium detail",
      awareness: "Stabil - menyebut lighting, style, composition, dan material detail"
    }
  },
  {
    id: 2,
    title: "Social Media Caption - Engagement Hook",
    category: "Content Creation",
    prompt: "Write a short, punchy Instagram caption (max 150 chars) that hooks viewers in first 3 words, uses power words, and includes 1-2 relevant hashtags.",
    breakdown: {
      subject: "Instagram caption",
      style: "Punchy, engaging, hook-based",
      length: "Max 150 characters",
      elements: "Power words + hashtags",
      awareness: "Stabil - clear constraints dan output format"
    }
  },
  {
    id: 3,
    title: "AI Video Script - Product Demo",
    category: "Video Production",
    prompt: "Create a 30-second product demo script with: hook (3s), problem (5s), solution (15s), CTA (7s). Use conversational tone, include [VISUAL] cues.",
    breakdown: {
      subject: "Product demo script",
      timing: "30 seconds with breakdown",
      tone: "Conversational",
      format: "[VISUAL] cues included",
      awareness: "Stabil - specific timing, format, dan tone"
    }
  }
];

export default function DemoSection() {
  const [selected, setSelected] = useState(0);
  const demo = demos[selected];

  return (
    <section className="mt-20">
      <div className="mb-10">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-300">Demo Interaktif</p>
        <h2 className="mt-3 text-3xl font-black">Lihat Prompt dalam Aksi</h2>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr]">
        {/* Tabs */}
        <div className="space-y-3">
          {demos.map((d, idx) => (
            <button
              key={d.id}
              onClick={() => setSelected(idx)}
              className={`w-full rounded-2xl border p-4 text-left transition-all ${
                selected === idx
                  ? "border-cyan-300 bg-cyan-300/10"
                  : "border-white/10 bg-white/5 hover:bg-white/10"
              }`}
            >
              <p className="text-xs font-semibold text-cyan-300">{d.category}</p>
              <p className="mt-1 font-bold text-white">{d.title}</p>
            </button>
          ))}
        </div>

        {/* Detail */}
        <div className="rounded-3xl border border-white/10 bg-white/5 p-8">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-300">Prompt</p>
          <p className="mt-4 text-white">{demo.prompt}</p>

          <div className="mt-8 space-y-3">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-300">Breakdown</p>
            {Object.entries(demo.breakdown).map(([key, value]) => (
              <div key={key} className="rounded-lg border border-white/10 bg-white/5 p-3">
                <p className="text-xs font-semibold text-slate-400 uppercase">{key}</p>
                <p className="mt-1 text-sm text-slate-200">{value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
