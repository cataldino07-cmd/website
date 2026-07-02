import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "@/lib/api";
import { CheckCircle2, AlertTriangle, ChevronDown, Sparkles, Scissors, ArrowRight } from "lucide-react";

function scoreColor(s) {
  if (s >= 8) return "text-cc-positive";
  if (s >= 6) return "text-cc-accent";
  return "text-cc-critical";
}

export default function Share() {
  const { id } = useParams();
  const [a, setA] = useState(null);
  const [err, setErr] = useState(false);
  const [open, setOpen] = useState({});

  useEffect(() => {
    api.get(`/share/${id}`).then(({data}) => setA(data)).catch(() => setErr(true));
  }, [id]);

  if (err) return <div className="min-h-screen flex items-center justify-center text-cc-muted">Report not found.</div>;
  if (!a) return <div className="min-h-screen flex items-center justify-center text-cc-muted">Loading…</div>;

  const r = a.report || {};
  const score = Number(r.score || a.score || 0);

  return (
    <div className="min-h-screen">
      {/* Public header */}
      <header className="border-b border-white/[0.06] bg-[#0E0D0C]/70 backdrop-blur-md">
        <div className="max-w-4xl mx-auto px-6 md:px-10 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-md bg-cc-accent/15 border border-cc-accent/40 flex items-center justify-center">
              <Scissors className="w-4 h-4 text-cc-accent" />
            </div>
            <span className="font-serif text-2xl">CutCritic</span>
          </Link>
          <Link to="/signup" className="btn-amber text-sm" data-testid="share-cta-top">Try CutCritic free</Link>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-8 md:px-12 py-12">
        <div className="text-xs uppercase tracking-[0.28em] text-cc-accent mb-3">Shared feedback report</div>
        <h1 className="font-serif text-4xl md:text-5xl leading-tight">{a.video_filename}</h1>
        <div className="mt-3 flex flex-wrap gap-2 text-sm text-cc-muted">
          <span>{a.style}</span><span>·</span><span>{a.tone} tone</span><span>·</span>
          <span>{new Date(a.created_at).toLocaleDateString()}</span>
        </div>

        <div className="mt-8 cc-card p-8">
          <div className="flex items-end justify-between gap-6">
            <div>
              <div className="text-xs uppercase tracking-widest text-cc-muted mb-2">Overall score</div>
              <div className={`font-serif text-7xl md:text-8xl leading-none ${scoreColor(score)}`}>{score.toFixed(1)}<span className="text-cc-muted text-3xl">/10</span></div>
            </div>
            <div className="flex-1 max-w-md">
              <div className="progress-bar"><div style={{width:`${Math.min(100, score*10)}%`}} /></div>
              <div className="mt-4 text-cc-muted italic">{r.summary}</div>
            </div>
          </div>
        </div>

        <div className="mt-8 grid md:grid-cols-2 gap-4">
          <div className="cc-card p-6">
            <div className="flex items-center gap-2 mb-4"><CheckCircle2 className="w-5 h-5 text-cc-positive" /><h2 className="font-serif text-2xl">What's working</h2></div>
            <ul className="space-y-3 text-sm">{(r.whats_working||[]).map((x,i)=><li key={i} className="flex gap-2"><CheckCircle2 className="w-4 h-4 text-cc-positive mt-0.5 shrink-0"/> <span>{x}</span></li>)}</ul>
          </div>
          <div className="cc-card p-6">
            <div className="flex items-center gap-2 mb-4"><AlertTriangle className="w-5 h-5 text-cc-accent" /><h2 className="font-serif text-2xl">What to improve</h2></div>
            <ul className="space-y-3 text-sm">{(r.improvements||[]).map((x,i)=><li key={i} className="flex gap-2"><AlertTriangle className="w-4 h-4 text-cc-accent mt-0.5 shrink-0"/> <span>{x}</span></li>)}</ul>
          </div>
        </div>

        <div className="mt-8 cc-card p-6">
          <h2 className="font-serif text-2xl mb-4">Quick fixes</h2>
          <ol className="space-y-3 text-sm">{(r.quick_fixes||[]).map((x,i)=>(
            <li key={i} className="flex gap-3">
              <span className="w-6 h-6 rounded-md bg-cc-accent/15 border border-cc-accent/40 text-cc-accent text-xs flex items-center justify-center shrink-0">{i+1}</span>
              <span>{x}</span>
            </li>))}
          </ol>
        </div>

        <div className="mt-8 cc-card p-6">
          <h2 className="font-serif text-2xl mb-4">Detailed analysis</h2>
          <div className="space-y-2">
            {(r.detailed_breakdown||[]).map((d, i) => {
              const isOpen = open[i];
              return (
                <div key={i} className="border-b border-white/[0.06] last:border-0">
                  <button onClick={()=>setOpen(o=>({...o, [i]: !o[i]}))} className="w-full flex items-center justify-between py-4 text-left">
                    <span className="font-serif text-lg">{d.area}</span>
                    <ChevronDown className={`w-4 h-4 text-cc-muted transition-transform ${isOpen?"rotate-180":""}`} />
                  </button>
                  {isOpen && <div className="pb-5 text-sm text-cc-muted leading-relaxed">{d.notes}</div>}
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-8 cc-card p-6">
          <div className="flex items-center gap-2 mb-4"><Sparkles className="w-5 h-5 text-cc-accent" /><h2 className="font-serif text-2xl">{a.style} tips</h2></div>
          <ul className="space-y-3 text-sm">{(r.style_tips||[]).map((x,i)=><li key={i} className="flex gap-2"><span className="text-cc-accent">•</span> <span>{x}</span></li>)}</ul>
        </div>

        {/* Growth CTA */}
        <div className="mt-14 cc-card p-10 text-center border-cc-accent/40">
          <div className="text-xs uppercase tracking-[0.28em] text-cc-accent mb-4">Powered by CutCritic</div>
          <h2 className="font-serif text-4xl md:text-5xl">Get expert feedback<br/>on your own cuts.</h2>
          <p className="mt-4 text-cc-muted max-w-xl mx-auto">AI trained on senior editor knowledge. Detailed reports in under a minute. Free 14-day trial, no card required.</p>
          <Link to="/signup" className="btn-amber inline-flex items-center gap-2 mt-8" data-testid="share-cta-bottom">
            Try CutCritic free <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
