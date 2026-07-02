import { useEffect, useState, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { api, formatError } from "@/lib/api";
import { toast } from "sonner";
import { AlertCircle } from "lucide-react";

const STAGES = [
  { pct: 12, msg: "Analyzing edit structure…" },
  { pct: 24, msg: "Evaluating pacing and rhythm…" },
  { pct: 36, msg: "Checking transition logic…" },
  { pct: 48, msg: "Reviewing audio synchronization…" },
  { pct: 60, msg: "Measuring opening hook strength…" },
  { pct: 72, msg: "Assessing color grade consistency…" },
  { pct: 84, msg: "Judging retention potential…" },
  { pct: 95, msg: "Building your feedback report…" },
];

export default function Analyzing() {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state;
  const [pct, setPct] = useState(0);
  const [stageIdx, setStageIdx] = useState(0);
  const [error, setError] = useState(null);
  const [done, setDone] = useState(false);
  const started = useRef(false);
  const doneRef = useRef(false);

  useEffect(() => {
    if (!state?.video_id) { navigate("/upload", { replace: true }); return; }

    // Realistic progress: reach 95% over ~35s, then wait for backend
    // Ease-out curve, slower near the end
    const startedAt = Date.now();
    const TARGET_MS = 35000; // 35s to hit 95%
    const tick = setInterval(() => {
      if (doneRef.current) return;
      const t = Math.min(1, (Date.now() - startedAt) / TARGET_MS);
      const eased = 1 - Math.pow(1 - t, 2); // ease-out quadratic
      const next = Math.min(95, Math.round(eased * 95));
      setPct(next);
      const idx = STAGES.findIndex((s) => next < s.pct);
      setStageIdx(idx === -1 ? STAGES.length - 1 : Math.max(0, idx));
    }, 180);

    if (!started.current) {
      started.current = true;
      (async () => {
        try {
          const { data } = await api.post("/analyses", {
            video_id: state.video_id,
            style: state.style,
            focus_areas: state.focus_areas,
            tone: state.tone,
            context: state.context || "",
          }, { timeout: 120000 });
          // Smoothly fill from current pct → 100
          doneRef.current = true;
          const startPct = pct;
          const startAt = Date.now();
          const fillMs = 700;
          const fill = setInterval(() => {
            const t = Math.min(1, (Date.now() - startAt) / fillMs);
            const v = Math.round(startPct + (100 - startPct) * t);
            setPct(v);
            setStageIdx(STAGES.length - 1);
            if (t >= 1) {
              clearInterval(fill);
              setDone(true);
              setTimeout(() => navigate(`/report/${data.analysis_id}`, { replace: true }), 400);
            }
          }, 30);
        } catch (err) {
          doneRef.current = true;
          const detail = formatError(err.response?.data?.detail) || err.message;
          setError(detail);
          toast.error(detail);
        }
      })();
    }
    return () => clearInterval(tick);
    // eslint-disable-next-line
  }, []);

  if (!state) return null;

  const currentMsg = done ? "Report ready. Loading…" : STAGES[stageIdx].msg;

  return (
    <div className="min-h-screen bg-[#0E0D0C] flex items-center justify-center px-6" data-testid="analyzing-screen">
      <div className="max-w-2xl w-full text-center">
        <div className="text-xs uppercase tracking-[0.28em] text-cc-accent mb-6">Senior editor reviewing your cut</div>
        <h1 className="font-serif text-4xl md:text-5xl mb-10">One moment.</h1>

        {state.previewUrl && (
          <div className="cc-card p-3 inline-block mb-8">
            <video src={state.previewUrl} className="w-64 h-40 object-cover rounded-md" autoPlay muted loop playsInline />
          </div>
        )}

        <div className="flex flex-wrap justify-center gap-2 mb-4">
          <span className="badge-pro" data-testid="analyzing-style">{state.style}</span>
        </div>
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {(state.focus_areas || []).map((f) => (
            <span key={f} className="chip active text-xs" data-testid={`analyzing-focus-${f.toLowerCase().replace(/[^a-z]+/g,"-")}`}>{f}</span>
          ))}
        </div>

        {!error ? (
          <>
            {/* PERCENTAGE + BAR */}
            <div className="flex items-baseline justify-between mb-3">
              <div className="text-xs uppercase tracking-widest text-cc-muted">Progress</div>
              <div className="font-serif text-3xl text-cc-accent tabular-nums" data-testid="progress-percent">
                {pct}<span className="text-cc-muted text-lg">%</span>
              </div>
            </div>
            <div className="progress-bar mb-5" data-testid="progress-bar">
              <div style={{ width: `${pct}%` }} />
            </div>
            <div className="h-6 text-cc-muted text-sm transition-opacity duration-500" key={stageIdx} data-testid="analyzing-message">
              {currentMsg}
            </div>
            <div className="text-xs text-cc-muted mt-6">Do not close this tab.</div>
          </>
        ) : (
          <div className="cc-card p-6 border-cc-critical/40" data-testid="analyzing-error">
            <AlertCircle className="w-8 h-8 text-cc-critical mx-auto mb-4" />
            <div className="font-serif text-2xl mb-2">Analysis failed</div>
            <div className="text-sm text-cc-muted mb-6">{error}</div>
            <div className="flex gap-3 justify-center">
              <button onClick={() => navigate("/upload", { replace: true })} className="btn-ghost">Back to upload</button>
              <button onClick={() => window.location.reload()} className="btn-amber" data-testid="retry-btn">Try again</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
