"use client";

import { useState } from "react";

interface JsonEditorProps {
  name: string;
  label: string;
  defaultValue?: unknown[];
  placeholder?: string;
}

export default function JsonEditor({ name, label, defaultValue = [], placeholder }: JsonEditorProps) {
  const [value, setValue] = useState(JSON.stringify(defaultValue, null, 2));
  const [error, setError] = useState<string | null>(null);

  function handleChange(text: string) {
    setValue(text);
    try {
      JSON.parse(text);
      setError(null);
    } catch {
      setError("JSON tidak valid");
    }
  }

  return (
    <div>
      <label className="text-sm font-bold text-slate-300">{label}</label>
      <textarea
        name={name}
        value={value}
        onChange={(e) => handleChange(e.target.value)}
        rows={6}
        placeholder={placeholder || '[\n  { "key": "value" }\n]'}
        className={`mt-1 w-full rounded-xl border bg-white/5 px-4 py-3 font-mono text-xs text-white outline-none ${
          error ? "border-red-500/50" : "border-white/20 focus:border-cyan-300"
        }`}
      />
      {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
    </div>
  );
}
