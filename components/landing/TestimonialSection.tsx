const testimonials = [
  {
    name: "Rina Wijaya",
    role: "Content Creator",
    quote: "PromptCraft menghemat waktu saya 3 jam per hari. Prompt library-nya sangat terstruktur dan mudah digunakan.",
    avatar: "RW"
  },
  {
    name: "Budi Santoso",
    role: "AI Enthusiast",
    quote: "Breakdown dan awareness score membantu saya memahami kenapa prompt tertentu lebih efektif. Sangat edukatif!",
    avatar: "BS"
  },
  {
    name: "Siti Nurhaliza",
    role: "Marketing Manager",
    quote: "Dengan Enthusiast plan, tim saya bisa collaborate dan submit custom prompt requests. Game changer untuk workflow kami.",
    avatar: "SN"
  },
  {
    name: "Ahmad Rizki",
    role: "Video Producer",
    quote: "Prompt untuk video production sangat detail. Hasilnya konsisten dan berkualitas tinggi setiap kali.",
    avatar: "AR"
  }
];

export default function TestimonialSection() {
  return (
    <section className="mt-20">
      <div className="mb-10">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-300">Testimonial</p>
        <h2 className="mt-3 text-3xl font-black">Dipercaya oleh Ribuan Kreator</h2>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {testimonials.map((testimonial) => (
          <div key={testimonial.name} className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <p className="text-slate-300">"{testimonial.quote}"</p>
            <div className="mt-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-cyan-300/20 text-sm font-bold text-cyan-300">
                {testimonial.avatar}
              </div>
              <div>
                <p className="font-bold text-white">{testimonial.name}</p>
                <p className="text-xs text-slate-400">{testimonial.role}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
