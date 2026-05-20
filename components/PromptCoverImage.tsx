import Image from "next/image";

interface PromptCoverImageProps {
  src: string | null | undefined;
  alt: string;
  variant?: "card" | "hero";
}

export default function PromptCoverImage({ src, alt, variant = "card" }: PromptCoverImageProps) {
  if (!src) return null;

  if (variant === "hero") {
    return (
      <div className="relative mb-8 h-48 w-full overflow-hidden rounded-3xl sm:h-64">
        <Image
          src={src}
          alt={alt}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, 896px"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 to-transparent" />
      </div>
    );
  }

  // Card variant
  return (
    <div className="relative -mx-6 -mt-6 mb-4 aspect-video overflow-hidden rounded-t-3xl">
      <Image
        src={src}
        alt={alt}
        fill
        className="object-cover"
        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 to-transparent" />
    </div>
  );
}
