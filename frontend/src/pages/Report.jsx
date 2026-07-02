import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "@/lib/api";
import { CheckCircle2, AlertTriangle, Copy, RefreshCw, ChevronDown, Sparkles, Download, Lock, Share2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";

function scoreColor(s) {
  if (s >= 8) return "text-cc-positive";
  if (s >= 6) return "text-cc-accent";
  return "text-cc-critical";
}

export default function Report() {
  const { id } = useParams();
  const { user } = useAuth();
  const [a, setA] = useState(null);
  const [open, setOpen] = useState({});
  const isPaid = user && (user.plan === "pro" || user.plan === "studio");

  useEffect(() => {
    api.get(`/analyses/${id}`).then(({data}) => setA(data)).catch(()=>{});
  }, [id]);

  if (!a) return <div className="min-h-[60vh] flex items-center justify-center text-cc-muted">Loading report…</div>;

  const r = a.report || {};
  const score = Number(r.score || a.score || 0);

  const copy = async () => {
    const text = [
      `CutCritic Feedback — ${a.video_filename}`,
      `Style: ${a.style} · Tone: ${a.tone}`,
      `Score: ${score.toFixed(1)}/10`,
      ``,
      `Summary: ${r.summary || ""}`,
      ``,
      `What's working:`, ...(r.whats_working || []).map(x=>`- ${x}`),
      ``,
      `What to improve:`, ...(r.improvements || []).map(x=>`- ${x}`),
      ``,
      `Quick fixes:`, ...(r.quick_fixes || []).map((x,i)=>`${i+1}. ${x}`),
      ``,
      `Detailed breakdown:`, ...(r.detailed_breakdown || []).map(d=>`- ${d.area}: ${d.notes}`),
      ``,
      `Style-specific tips:`, ...(r.style_tips || []).map(x=>`- ${x}`),
    ].join("\n");
    await navigator.clipboard.writeText(text);
    toast.success("Report copied to clipboard");
  };

  const downloadPdf = () => {
    if (!isPaid) {
      toast.error("PDF export is a Pro feature. Upgrade to unlock.");
      return;
    }
    setOpen(Object.fromEntries((r.detailed_breakdown||[]).map((_,i)=>[i,true])));
    setTimeout(() => window.print(), 250);
  };

  const shareLink = async () => {
    const url = `${window.location.origin}/share/${id}`;
    await navigator.clipboard.writeText(url);
    toast.success("Share link copied — send it to your client");
  };

  return (
    <div className="max-w-4xl mx-auto px-8 md:px-12 py-12">
      <div className="flex items-center justify-between mb-4">
        <div className="text-xs uppercase tracking-[0.28em] text-cc-accent">Feedback report</div>
        <div className="text-xs text-cc-muted">{new Date(a.created_at).toLocaleString()}</div>
      </div>
      <h1 className="font-serif text-4xl md:text-5xl leading-tight" data-testid="report-title">{a.video_filename}</h1>
      <div className="mt-3 flex flex-wrap gap-2 text-sm text-cc-muted">
        <span>{a.style}</span><span>·</span><span>{a.tone}</span><span>·</span>
        {(a.focus_areas||[]).slice(0,4).map((f,i)=><span key={i}>{f}{i<Math.min(a.focus_areas.length,4)-1?",":""}</span>)}
      </div>

      {/* SCORE */}
      <div className="mt-8 cc-card p-8" data-testid="score-card">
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

      {/* WORKING / IMPROVE */}
      <div className="mt-8 grid md:grid-cols-2 gap-4">
        <div className="cc-card p-6" data-testid="working-card">
          <div className="flex items-center gap-2 mb-4"><CheckCircle2 className="w-5 h-5 text-cc-positive" /><h2 className="font-serif text-2xl">What's working</h2></div>
          <ul className="space-y-3 text-sm">
            {(r.whats_working||[]).map((x,i)=><li key={i} className="flex gap-2"><CheckCircle2 className="w-4 h-4 text-cc-positive mt-0.5 shrink-0"/> <span>{x}</span></li>)}
          </ul>
        </div>
        <div className="cc-card p-6" data-testid="improve-card">
          <div className="flex items-center gap-2 mb-4"><AlertTriangle className="w-5 h-5 text-cc-accent" /><h2 className="font-serif text-2xl">What to improve</h2></div>
          <ul className="space-y-3 text-sm">
            {(r.improvements||[]).map((x,i)=><li key={i} className="flex gap-2"><AlertTriangle className="w-4 h-4 text-cc-accent mt-0.5 shrink-0"/> <span>{x}</span></li>)}
          </ul>
        </div>
      </div>

      {/* QUICK FIXES */}
      <div className="mt-8 cc-card p-6" data-testid="fixes-card">
        <h2 className="font-serif text-2xl mb-4">Quick fixes</h2>
        <ol className="space-y-3 text-sm">
          {(r.quick_fixes||[]).map((x,i)=>(
            <li key={i} className="flex gap-3">
              <span className="w-6 h-6 rounded-md bg-cc-accent/15 border border-cc-accent/40 text-cc-accent text-xs flex items-center justify-center shrink-0">{i+1}</span>
              <span>{x}</span>
            </li>
          ))}
        </ol>
      </div>

      {/* DETAILED */}
      <div className="mt-8 cc-card p-6" data-testid="detailed-card">
        <h2 className="font-serif text-2xl mb-4">Detailed analysis</h2>
        <div className="space-y-2">
          {(r.detailed_breakdown||[]).map((d, i) => {
            const isOpen = open[i];
            return (
              <div key={i} className="border-b border-white/[0.06] last:border-0">
                <button onClick={()=>setOpen(o=>({...o, [i]: !o[i]}))} className="w-full flex items-center justify-between py-4 text-left" data-testid={`detail-${i}`}>
                  <span className="font-serif text-lg">{d.area}</span>
                  <ChevronDown className={`w-4 h-4 text-cc-muted transition-transform ${isOpen?"rotate-180":""}`} />
                </button>
                {isOpen && <div className="pb-5 text-sm text-cc-muted leading-relaxed">{d.notes}</div>}
              </div>
            );
          })}
        </div>
      </div>

      {/* STYLE TIPS */}
      <div className="mt-8 cc-card p-6" data-testid="tips-card">
        <div className="flex items-center gap-2 mb-4"><Sparkles className="w-5 h-5 text-cc-accent" /><h2 className="font-serif text-2xl">{a.style} tips</h2></div>
        <ul className="space-y-3 text-sm">
          {(r.style_tips||[]).map((x,i)=><li key={i} className="flex gap-2"><span className="text-cc-accent">•</span> <span>{x}</span></li>)}
        </ul>
      </div>

      <div className="mt-10 flex flex-wrap gap-3 print:hidden">
        <button onClick={copy} className="btn-ghost inline-flex items-center gap-2" data-testid="copy-btn"><Copy className="w-4 h-4" /> Copy report</button>
        <button onClick={shareLink} className="btn-ghost inline-flex items-center gap-2" data-testid="share-btn"><Share2 className="w-4 h-4" /> Share link</button>
        <button onClick={downloadPdf} className="btn-ghost inline-flex items-center gap-2" data-testid="pdf-btn">
          {isPaid ? <Download className="w-4 h-4" /> : <Lock className="w-4 h-4" />} Download PDF {!isPaid && <span className="text-xs text-cc-muted">(Pro)</span>}
        </button>
        <Link to="/upload" className="btn-amber inline-flex items-center gap-2" data-testid="new-analysis-btn"><RefreshCw className="w-4 h-4" /> Start new analysis</Link>
        <Link to="/dashboard" className="btn-ghost">Back to dashboard</Link>
      </div>
    </div>
  );
}
