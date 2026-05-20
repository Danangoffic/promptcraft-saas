interface DifficultyBadgeProps {
  difficulty: string | null | undefined;
}

const config: Record<string, { label: string; color: string }> = {
  beginner: { label: "Beginner", color: "bg-green-500/20 text-green-300" },
  intermediate: { label: "Intermediate", color: "bg-yellow-500/20 text-yellow-300" },
  advanced: { label: "Advanced", color: "bg-red-500/20 text-red-300" },
};

export default function DifficultyBadge({ difficulty }: DifficultyBadgeProps) {
  if (!difficulty) return null;

  const { label, color } = config[difficulty] || config.intermediate;

  return (
    <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold uppercase ${color}`}>
      {label}
    </span>
  );
}
