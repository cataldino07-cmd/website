import { useEffect, useState, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { api, formatError } from "@/lib/api";
import { toast } from "sonner";

const MESSAGES = [
  "Analyzing edit structure…",
  "Evaluating pacing and rhythm…",
  "Checking transition logic…",
  "Reviewing audio synchronization…",
  "Measuring opening hook strength…",
  "Assessing color grade consistency…",
  "Evaluating storytelling arc…",
  "Judging retention potential…",
  "Building your feedback report…",
];

export default function Analyzing() {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state;
  const [idx, setIdx] = useState(0);
  const [pct, setPct] = useState(6);
  const started = useRef(false);

  useEffect(() => {
    if (!state?.video_id) { navigate("/upload", { replace: true }); return; }
    // Message cycle
    const msgTimer = setInterval(() => setIdx((i) => (i + 1) % MESSAGES.length), 1900);
    // Progress simulation up to ~92%
    const pctTimer = setInterval(() => setPct((p) => (p < 92 ? p + Math.random() * 3 : p)), 700);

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
          });
          setPct(100);
          setTimeout(() => navigate(`/report/${data.analysis_id}`, { replace: true }), 500);
        } catch (err) {
          toast.error(formatError(err.response?.data?.detail) || err.message);
          navigate("/upload", { replace: true });
        }
      })();
    }
    return () => { clearInterval(msgTimer); clearInterval(pctTimer); };
    // eslint-disable-next-line
  }, []);

  if (!state) return null;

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

        <div className="progress-bar mb-4" data-testid="progress-bar">
          <div style={{ width: `${Math.min(100, pct)}%` }} />
        </div>
        <div className="h-6 text-cc-muted text-sm transition-opacity duration-500" key={idx} data-testid="analyzing-message">
          {MESSAGES[idx]}
        </div>
        <div className="text-xs text-cc-muted mt-6">Do not close this tab.</div>
      </div>
    </div>
  );
}
