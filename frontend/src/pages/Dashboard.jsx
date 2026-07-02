import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Upload, Clock, TrendingUp, ArrowUpRight, Sparkles, Zap } from "lucide-react";

function planLabel(u) {
  if (u.plan === "free") return "Free Trial";
  if (u.plan === "pro") return "Pro";
  if (u.plan === "studio") return "Studio";
  return "No plan";
}

function trialInfo(u) {
  if (u.plan !== "free") return null;
  const started = u.trial_started_at ? new Date(u.trial_started_at) : null;
  const daysUsed = started ? Math.floor((Date.now() - started.getTime()) / (1000*3600*24)) : 0;
  const daysLeft = Math.max(0, 14 - daysUsed);
  const uploadsLeft = Math.max(0, 3 - (u.uploads_used || 0));
  return { daysLeft, uploadsLeft };
}

export default function Dashboard() {
  const { user } = useAuth();
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);
  const info = trialInfo(user);

  useEffect(() => {
    api.get("/analyses").then(({data}) => setAnalyses(data)).catch(()=>{}).finally(()=>setLoading(false));
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-6 md:px-10 py-14">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <div className="text-xs uppercase tracking-[0.28em] text-cc-accent mb-2">Dashboard</div>
          <h1 className="font-serif text-4xl md:text-5xl">Welcome back, <span className="italic">{user.name}</span></h1>
        </div>
        <Link to="/upload" className="btn-amber inline-flex items-center gap-2" data-testid="dash-new-analysis">
          <Upload className="w-4 h-4" /> New analysis
        </Link>
      </div>

      {/* Stats */}
      <div className="mt-10 grid md:grid-cols-3 gap-4">
        <div className="cc-card p-6" data-testid="stat-plan">
          <div className="text-xs uppercase tracking-widest text-cc-muted mb-2">Current plan</div>
          <div className="flex items-baseline justify-between">
            <div className="font-serif text-3xl">{planLabel(user)}</div>
            {user.plan !== "studio" && <Link to="/pricing" className="text-cc-accent text-sm hover:underline flex items-center gap-1">Upgrade <ArrowUpRight className="w-3 h-3" /></Link>}
          </div>
        </div>
        <div className="cc-card p-6" data-testid="stat-trial">
          <div className="text-xs uppercase tracking-widest text-cc-muted mb-2">Trial status</div>
          {info ? (
            <div>
              <div className="font-serif text-3xl">{info.uploadsLeft}/3 uploads left</div>
              <div className="text-sm text-cc-muted mt-1">{info.daysLeft} days remaining</div>
            </div>
          ) : (
            <div className="font-serif text-3xl">{user.plan === "none" ? "—" : "Unlimited"}</div>
          )}
        </div>
        <div className="cc-card p-6" data-testid="stat-analyses">
          <div className="text-xs uppercase tracking-widest text-cc-muted mb-2">Total analyses</div>
          <div className="font-serif text-3xl">{analyses.length}</div>
        </div>
      </div>

      {/* Quick actions */}
      <div className="mt-8 grid md:grid-cols-3 gap-4">
        <QuickCard icon={Sparkles} title="Analyze a new cut" desc="Get expert feedback in minutes." to="/upload" testId="qa-upload" />
        <QuickCard icon={Zap} title="Learn how it works" desc="See what CutCritic reviews." to="/how-it-works" testId="qa-how" />
        <QuickCard icon={TrendingUp} title="Compare plans" desc="Unlock unlimited analyses." to="/pricing" testId="qa-pricing" />
      </div>

      {/* Recent */}
      <div className="mt-14">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-serif text-2xl">Recent analyses</h2>
        </div>
        {loading ? <div className="text-cc-muted">Loading…</div> : analyses.length === 0 ? (
          <div className="cc-card p-10 text-center">
            <Clock className="w-6 h-6 text-cc-muted mx-auto mb-3" />
            <p className="text-cc-muted">No analyses yet. Upload your first cut to get started.</p>
            <Link to="/upload" className="btn-amber inline-block mt-6" data-testid="empty-cta">Upload video</Link>
          </div>
        ) : (
          <div className="grid gap-3">
            {analyses.map((a) => (
              <Link key={a.analysis_id} to={`/report/${a.analysis_id}`} className="cc-card p-5 hover-lift flex items-center justify-between" data-testid={`analysis-row-${a.analysis_id}`}>
                <div className="min-w-0">
                  <div className="font-serif text-lg truncate">{a.video_filename}</div>
                  <div className="text-xs text-cc-muted mt-1">
                    {a.style} · {a.tone} · {new Date(a.created_at).toLocaleDateString()}
                  </div>
                </div>
                <div className="text-right shrink-0 ml-4">
                  <div className="font-serif text-3xl text-cc-accent">{Number(a.score).toFixed(1)}</div>
                  <div className="text-xs text-cc-muted">/10</div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function QuickCard({ icon: Icon, title, desc, to, testId }) {
  return (
    <Link to={to} className="cc-card p-6 hover-lift block" data-testid={testId}>
      <Icon className="w-5 h-5 text-cc-accent mb-3" />
      <div className="font-serif text-xl">{title}</div>
      <div className="text-sm text-cc-muted mt-1">{desc}</div>
    </Link>
  );
}
