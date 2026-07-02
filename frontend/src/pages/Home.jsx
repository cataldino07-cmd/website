import { Link } from "react-router-dom";
import { ArrowRight, Play, Check, Scissors, Sparkles, Timer, Waves, Zap } from "lucide-react";
import FAQ from "./FAQ";

const analyzes = [
  { icon: Timer, label: "Pacing & rhythm" },
  { icon: Waves, label: "Audio sync" },
  { icon: Sparkles, label: "Color grade" },
  { icon: Zap, label: "Opening hook" },
  { icon: Play, label: "Transitions" },
  { icon: Scissors, label: "Cut timing" },
];

export default function Home() {
  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 opacity-30 mix-blend-luminosity">
          <img src="https://images.pexels.com/photos/1188751/pexels-photo-1188751.jpeg" alt="" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0E0D0C]/70 via-[#0E0D0C]/85 to-[#0E0D0C]" />
        </div>
        <div className="relative max-w-6xl mx-auto px-6 md:px-10 py-24 md:py-36">
          <div className="text-xs uppercase tracking-[0.28em] text-cc-accent mb-6 animate-fade-in-up" data-testid="hero-tag">A senior editor, on demand</div>
          <h1 className="font-serif text-5xl sm:text-6xl md:text-7xl leading-[1.02] tracking-tight max-w-4xl animate-fade-in-up" data-testid="hero-title">
            Get expert feedback<br/>on your <em className="italic text-cc-accent">edit</em> — before you publish.
          </h1>
          <p className="mt-8 text-lg md:text-xl text-cc-muted max-w-2xl leading-relaxed animate-fade-in-up" style={{animationDelay:"120ms"}}>
            CutCritic is an AI trained to review your video like a senior editor. Upload a cut, pick what you want feedback on, and get a detailed report on pacing, sound, color, hook strength and more — in minutes.
          </p>
          <div className="mt-10 flex flex-wrap gap-4 animate-fade-in-up" style={{animationDelay:"200ms"}}>
            <Link to="/signup" className="btn-amber inline-flex items-center gap-2" data-testid="hero-cta-signup">
              Start free trial <ArrowRight className="w-4 h-4" />
            </Link>
            <Link to="/how-it-works" className="btn-ghost" data-testid="hero-cta-how">See how it works</Link>
          </div>
          <div className="mt-14 flex flex-wrap items-center gap-6 text-sm text-cc-muted">
            <div className="flex items-center gap-2"><Check className="w-4 h-4 text-cc-positive" /> 14-day free trial</div>
            <div className="flex items-center gap-2"><Check className="w-4 h-4 text-cc-positive" /> No credit card</div>
            <div className="flex items-center gap-2"><Check className="w-4 h-4 text-cc-positive" /> Cancel anytime</div>
          </div>
        </div>
      </section>

      {/* WHAT AI ANALYZES */}
      <section className="max-w-6xl mx-auto px-6 md:px-10 py-20">
        <div className="grid md:grid-cols-2 gap-16 items-start">
          <div>
            <div className="text-xs uppercase tracking-[0.28em] text-cc-accent mb-4">What we analyze</div>
            <h2 className="font-serif text-4xl md:text-5xl leading-tight">
              Nine layers of an edit,<br/>reviewed like a pro.
            </h2>
            <p className="mt-6 text-cc-muted leading-relaxed max-w-md">
              From the first three seconds of your hook to the emotional arc of your story, CutCritic reviews every layer that makes a cut feel professional — and tells you exactly what to change.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {analyzes.map((a, i) => (
              <div key={i} className="cc-card p-5 hover-lift" data-testid={`analyze-${i}`}>
                <a.icon className="w-5 h-5 text-cc-accent mb-3" />
                <div className="text-sm">{a.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING PREVIEW */}
      <section className="max-w-6xl mx-auto px-6 md:px-10 py-20">
        <div className="text-center mb-14">
          <div className="text-xs uppercase tracking-[0.28em] text-cc-accent mb-4">Pricing</div>
          <h2 className="font-serif text-4xl md:text-5xl">Plans that scale with your work.</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { name: "Free Trial", price: "€0", note: "14 days · 3 uploads", features: ["Basic feedback", "Watermarked report"] },
            { name: "Pro", price: "€25", suffix:"/mo", featured: true, note: "For freelance editors", features: ["Unlimited analyses", "PDF export", "Tone customization", "30-day history"] },
            { name: "Studio", price: "€50", suffix:"/mo", note: "For teams & agencies", features: ["Everything in Pro", "Batch analysis", "Version comparison", "API access"] },
          ].map((p) => (
            <div key={p.name} className={`cc-card p-8 relative ${p.featured ? "border-cc-accent/60 shadow-[0_20px_60px_rgba(232,131,15,0.15)]" : ""}`} data-testid={`price-preview-${p.name.toLowerCase().replace(" ","-")}`}>
              {p.featured && <div className="badge-pro absolute -top-3 left-8">Most Popular</div>}
              <div className="font-serif text-2xl">{p.name}</div>
              <div className="mt-3 flex items-baseline gap-1">
                <span className="font-serif text-5xl">{p.price}</span>
                {p.suffix && <span className="text-cc-muted">{p.suffix}</span>}
              </div>
              <div className="text-sm text-cc-muted mt-1">{p.note}</div>
              <ul className="mt-6 space-y-3 text-sm">
                {p.features.map((f) => <li key={f} className="flex gap-2"><Check className="w-4 h-4 text-cc-accent mt-0.5 shrink-0" /> {f}</li>)}
              </ul>
            </div>
          ))}
        </div>
        <div className="text-center mt-10">
          <Link to="/pricing" className="btn-ghost" data-testid="see-full-pricing">See full pricing</Link>
        </div>
      </section>

      {/* FAQ */}
      <FAQ />

      {/* FINAL CTA */}
      <section className="max-w-4xl mx-auto px-6 md:px-10 py-24 text-center">
        <h2 className="font-serif text-4xl md:text-6xl leading-tight">
          Stop guessing.<br/>Ship a better cut.
        </h2>
        <p className="mt-6 text-cc-muted">Try CutCritic free for 14 days. No card required.</p>
        <Link to="/signup" className="btn-amber inline-flex items-center gap-2 mt-8" data-testid="cta-bottom-signup">
          Create your account <ArrowRight className="w-4 h-4" />
        </Link>
      </section>
    </div>
  );
}
