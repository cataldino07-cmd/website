import { Link } from "react-router-dom";
import { Upload, Wand2, FileText, ArrowRight } from "lucide-react";

const STEPS = [
  { icon: Upload, title: "Upload your cut", body: "Drag and drop a mp4, mov or webm up to 500MB. Everything stays private to your account." },
  { icon: Wand2, title: "Tell us the context", body: "Pick the edit style, the focus areas you care about, and the tone of feedback: Gentle, Balanced or Brutal." },
  { icon: FileText, title: "Get a senior editor's report", body: "In under a minute, receive a scored feedback report with what's working, what to improve, quick fixes and detailed breakdowns." },
];

export default function HowItWorks() {
  return (
    <div className="max-w-5xl mx-auto px-6 md:px-10 py-16 md:py-24">
      <div className="text-xs uppercase tracking-[0.28em] text-cc-accent mb-4">How it works</div>
      <h1 className="font-serif text-5xl md:text-6xl">Three steps.<br/>A cut that lands.</h1>
      <p className="mt-6 text-cc-muted max-w-2xl">
        CutCritic works like a professional review session with a senior editor — except it takes minutes, not days.
      </p>

      <div className="mt-14 grid md:grid-cols-3 gap-6">
        {STEPS.map((s, i) => (
          <div key={i} className="cc-card p-8 hover-lift" data-testid={`step-${i+1}`}>
            <div className="w-11 h-11 rounded-lg bg-cc-accent/15 border border-cc-accent/40 flex items-center justify-center mb-6">
              <s.icon className="w-5 h-5 text-cc-accent" />
            </div>
            <div className="text-xs uppercase tracking-widest text-cc-muted mb-2">Step {i+1}</div>
            <div className="font-serif text-2xl">{s.title}</div>
            <p className="text-sm text-cc-muted mt-3 leading-relaxed">{s.body}</p>
          </div>
        ))}
      </div>

      <div className="mt-16 cc-card p-10 grid md:grid-cols-2 gap-10 items-center">
        <div>
          <h2 className="font-serif text-4xl">What we review.</h2>
          <p className="mt-4 text-cc-muted">Every layer that makes a cut feel professional.</p>
        </div>
        <ul className="grid grid-cols-2 gap-2 text-sm">
          {["Pacing & rhythm","Cut timing","Transitions","Audio sync","Color grade","Storytelling","Opening hook","Speed ramps","Text & graphics","Retention"].map((x)=>(
            <li key={x} className="chip">{x}</li>
          ))}
        </ul>
      </div>

      <div className="mt-16 text-center">
        <Link to="/signup" className="btn-amber inline-flex items-center gap-2" data-testid="how-cta">Try it free <ArrowRight className="w-4 h-4" /></Link>
      </div>
    </div>
  );
}
