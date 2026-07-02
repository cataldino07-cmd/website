import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, formatError } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Check, Star } from "lucide-react";
import { toast } from "sonner";

export default function ChoosePlan() {
  const { refresh } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(null);

  const startTrial = async () => {
    setBusy("free");
    try {
      await api.post("/plan/start-trial");
      await refresh();
      toast.success("Free trial started · 14 days · 3 uploads");
      navigate("/dashboard");
    } catch (err) {
      toast.error(formatError(err.response?.data?.detail) || err.message);
    } finally { setBusy(null); }
  };

  const upgrade = async (plan) => {
    setBusy(plan);
    try {
      const lookup_key = `${plan}_monthly`;
      const { data } = await api.post("/payments/checkout", {
        lookup_key,
        origin_url: window.location.origin,
      });
      window.location.href = data.checkout_url;
    } catch (err) {
      toast.error(formatError(err.response?.data?.detail) || err.message);
      setBusy(null);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-6 md:px-10 py-16">
      <div className="text-center mb-12">
        <div className="text-xs uppercase tracking-[0.28em] text-cc-accent mb-4">One more step</div>
        <h1 className="font-serif text-4xl md:text-5xl">Choose your plan to continue</h1>
        <p className="mt-3 text-cc-muted">You'll be able to upload and analyze after picking a plan.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <PlanBox
          name="Free Trial" price="€0" note="14 days · 3 uploads · one-time"
          features={["Basic feedback", "Watermarked report", "Limited focus areas"]}
          onClick={startTrial} busy={busy==="free"} label="Start free trial" testId="choose-free"
        />
        <PlanBox
          featured
          name="Pro" price="€25/mo" note="For freelance editors"
          features={["Unlimited analyses", "Full report", "All focus areas", "Tone customization", "PDF export"]}
          onClick={()=>upgrade("pro")} busy={busy==="pro"} label="Get Pro" testId="choose-pro"
        />
        <PlanBox
          name="Studio" price="€50/mo" note="For teams & agencies"
          features={["Everything in Pro", "Batch analysis", "Version compare", "API access"]}
          onClick={()=>upgrade("studio")} busy={busy==="studio"} label="Get Studio" testId="choose-studio"
        />
      </div>
    </div>
  );
}

function PlanBox({ name, price, note, features, onClick, busy, label, featured, testId }) {
  return (
    <div className={`cc-card p-8 relative flex flex-col ${featured ? "border-cc-accent/70 shadow-[0_20px_60px_rgba(232,131,15,0.20)]" : ""}`}>
      {featured && <div className="badge-pro absolute -top-3 left-8 flex items-center gap-1"><Star className="w-3 h-3" /> Most Popular</div>}
      <div className="font-serif text-3xl">{name}</div>
      <div className="text-sm text-cc-muted mt-1">{note}</div>
      <div className="mt-6 font-serif text-5xl">{price}</div>
      <ul className="mt-6 space-y-3 text-sm flex-1">
        {features.map((f) => <li key={f} className="flex gap-2"><Check className="w-4 h-4 text-cc-accent mt-0.5 shrink-0" /> {f}</li>)}
      </ul>
      <button disabled={!!busy} onClick={onClick} data-testid={testId} className={`mt-8 w-full ${featured ? "btn-amber" : "btn-ghost"}`}>{busy ? "…" : label}</button>
    </div>
  );
}
