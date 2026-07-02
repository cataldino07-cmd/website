import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { api, formatError } from "@/lib/api";
import { UploadCloud, Film, X } from "lucide-react";
import { toast } from "sonner";

const STYLES = ["Automotive", "Cinematic Short", "Short-form Social", "Music Video", "Commercial", "Documentary", "Wedding", "Travel Vlog", "Product / Tech Review"];
const FOCUS = ["Pacing & rhythm", "Cut timing", "Transitions", "Audio & music sync", "Color grading", "Storytelling arc", "Opening hook", "Speed ramps / slow-mo", "Text & motion graphics", "Retention potential"];
const TONES = [
  { key: "gentle", label: "Gentle", desc: "Constructive & encouraging" },
  { key: "balanced", label: "Balanced", desc: "Fair & honest" },
  { key: "brutal", label: "Brutal", desc: "Uncompromising & direct" },
];

export default function Upload() {
  const navigate = useNavigate();
  const inputRef = useRef();
  const [file, setFile] = useState(null);
  const [videoUrl, setVideoUrl] = useState(null);
  const [style, setStyle] = useState("");
  const [focus, setFocus] = useState([]);
  const [tone, setTone] = useState("balanced");
  const [context, setContext] = useState("");
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const pick = (f) => {
    if (!f) return;
    if (!f.type.startsWith("video/") && !/\.(mp4|mov|webm|m4v|avi|mkv)$/i.test(f.name)) {
      toast.error("Please choose a video file");
      return;
    }
    if (f.size > 500 * 1024 * 1024) { toast.error("Max 500MB"); return; }
    setFile(f);
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    setVideoUrl(URL.createObjectURL(f));
  };

  const toggleFocus = (f) => setFocus((cur) => cur.includes(f) ? cur.filter(x=>x!==f) : [...cur, f]);

  const submit = async () => {
    if (!file) return toast.error("Choose a video first");
    if (!style) return toast.error("Pick an edit style");
    if (focus.length === 0) return toast.error("Pick at least one focus area");
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const { data: up } = await api.post("/videos/upload", fd, { headers: { "Content-Type": "multipart/form-data" } });
      navigate("/analyzing", {
        state: {
          video_id: up.video_id,
          filename: file.name,
          style,
          focus_areas: focus,
          tone,
          context,
          previewUrl: videoUrl,
        },
      });
    } catch (err) {
      toast.error(formatError(err.response?.data?.detail) || err.message);
      setUploading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-6 md:px-10 py-14">
      <div className="text-xs uppercase tracking-[0.28em] text-cc-accent mb-3">New analysis</div>
      <h1 className="font-serif text-4xl md:text-5xl">Upload your cut</h1>
      <p className="mt-3 text-cc-muted">The AI will review it like a senior editor. Give it as much context as you can.</p>

      {/* Upload zone */}
      <div className="mt-10">
        <div
          onDragOver={(e)=>{e.preventDefault(); setDragOver(true);}}
          onDragLeave={()=>setDragOver(false)}
          onDrop={(e)=>{e.preventDefault(); setDragOver(false); pick(e.dataTransfer.files?.[0]);}}
          className={`cc-card border-dashed p-10 text-center cursor-pointer transition-colors ${dragOver ? "border-cc-accent" : ""}`}
          style={{borderStyle:"dashed"}}
          onClick={()=>inputRef.current?.click()}
          data-testid="upload-zone"
        >
          <input ref={inputRef} type="file" accept="video/*" onChange={(e)=>pick(e.target.files?.[0])} className="hidden" data-testid="file-input" />
          {file ? (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4 min-w-0">
                {videoUrl && <video src={videoUrl} className="w-32 h-20 object-cover rounded-md border border-white/[0.08]" muted />}
                <div className="min-w-0 text-left">
                  <div className="font-serif text-xl truncate">{file.name}</div>
                  <div className="text-xs text-cc-muted mt-1">{(file.size/1024/1024).toFixed(1)} MB</div>
                </div>
              </div>
              <button onClick={(e)=>{e.stopPropagation(); setFile(null); if(videoUrl) URL.revokeObjectURL(videoUrl); setVideoUrl(null);}} className="btn-ghost text-sm" data-testid="remove-file"><X className="w-4 h-4" /></button>
            </div>
          ) : (
            <div className="flex flex-col items-center">
              <div className="w-14 h-14 rounded-full bg-cc-accent/10 border border-cc-accent/30 flex items-center justify-center mb-4">
                <UploadCloud className="w-6 h-6 text-cc-accent" />
              </div>
              <div className="font-serif text-2xl">Drag & drop your video</div>
              <div className="text-sm text-cc-muted mt-1">or click to browse · mp4, mov, webm · up to 500MB</div>
            </div>
          )}
        </div>
      </div>

      {/* Style selector */}
      <div className="mt-10">
        <div className="text-xs uppercase tracking-widest text-cc-muted mb-3">Edit style</div>
        <div className="flex flex-wrap gap-2">
          {STYLES.map((s) => (
            <button key={s} onClick={()=>setStyle(s)} className={`chip ${style===s?"active":""}`} data-testid={`style-${s.toLowerCase().replace(/[^a-z]+/g,"-")}`}>{s}</button>
          ))}
        </div>
      </div>

      {/* Focus areas */}
      <div className="mt-8">
        <div className="text-xs uppercase tracking-widest text-cc-muted mb-3">Focus areas</div>
        <div className="flex flex-wrap gap-2">
          {FOCUS.map((f) => (
            <button key={f} onClick={()=>toggleFocus(f)} className={`chip ${focus.includes(f)?"active":""}`} data-testid={`focus-${f.toLowerCase().replace(/[^a-z]+/g,"-")}`}>{f}</button>
          ))}
        </div>
      </div>

      {/* Tone */}
      <div className="mt-8">
        <div className="text-xs uppercase tracking-widest text-cc-muted mb-3">Feedback tone</div>
        <div className="grid sm:grid-cols-3 gap-3">
          {TONES.map((t) => (
            <button key={t.key} onClick={()=>setTone(t.key)} className={`cc-card p-5 text-left transition-colors ${tone===t.key?"border-cc-accent/70":""}`} data-testid={`tone-${t.key}`}>
              <div className="font-serif text-xl">{t.label}</div>
              <div className="text-xs text-cc-muted mt-1">{t.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Context */}
      <div className="mt-8">
        <div className="text-xs uppercase tracking-widest text-cc-muted mb-3">Optional context</div>
        <textarea value={context} onChange={(e)=>setContext(e.target.value)} rows={4} placeholder="e.g. 30-sec hero cut for a car brand, targeting Instagram. Focus on the reveal at 0:12." className="cc-input w-full px-4 py-3 rounded-lg" data-testid="context-input" />
      </div>

      <div className="mt-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <p className="text-sm text-cc-muted">Ready to review? This will use one credit if you're on the free trial.</p>
        <button disabled={uploading} onClick={submit} className="btn-amber inline-flex items-center gap-2" data-testid="analyze-btn">
          <Film className="w-4 h-4" /> {uploading ? "Uploading…" : "Analyze edit"}
        </button>
      </div>
    </div>
  );
}
