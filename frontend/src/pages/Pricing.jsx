import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Check, Star } from "lucide-react";
import { api, formatError } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";

export default function Pricing() {
  const [yearly, setYearly] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(null);
  const price = (m) => yearly ? Math.round(m * 12 * 0.8) : m;

  const buy = async (plan) => {
    if (!user) { navigate("/signup"); return; }
    setBusy(plan);
    try {
      const lookup_key = `${plan}_${yearly ? "yearly" : "monthly"}`;
      const { data } = await api.post("/payments/checkout", { lookup_key, origin_url: window.location.origin });
      window.location.href = data.checkout_url;
    } catch (err) {
      toast.error(formatError(err.response?.data?.detail) || err.message);
      setBusy(null);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-6 md:px-10 py-16 md:py-24">
      <div className="text-center mb-12">
        <div className="text-xs uppercase tracking-[0.28em] text-cc-accent mb-4">Pricing</div>
        <h1 className="font-serif text-5xl md:text-6xl">Choose your plan</h1>
        <p className="mt-4 text-cc-muted">Start free. Upgrade when you're ready. Cancel anytime.</p>
        <div className="mt-8 inline-flex items-center gap-3 cc-card p-1.5 rounded-full">
          <button onClick={()=>setYearly(false)} className={`px-4 py-2 rounded-full text-sm ${!yearly ? "bg-cc-accent text-[#0E0D0C] font-semibold" : "text-cc-muted"}`} data-testid="toggle-monthly">Monthly</button>
          <button onClick={()=>setYearly(true)} className={`px-4 py-2 rounded-full text-sm ${yearly ? "bg-cc-accent text-[#0E0D0C] font-semibold" : "text-cc-muted"}`} data-testid="toggle-yearly">Yearly · <span className="text-cc-positive">Save 20%</span></button>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Free */}
        <PlanCard name="Free Trial" price="€0" suffix="" note="14 days · one-time · 3 uploads" features={[
          "Basic feedback report",
          "Watermarked report",
          "No PDF download",
          "Limited focus areas",
        ]} cta={<Link to="/signup" className="btn-ghost w-full block text-center" data-testid="plan-free-cta">Start trial</Link>} testId="plan-free" />

        {/* Pro */}
        <PlanCard featured name="Pro" price={`€${price(12)}`} suffix={yearly ? "/yr" : "/mo"} strike={yearly ? "€144/yr" : null} note="For freelance editors" features={[
          "Unlimited analyses",
          "Full feedback report",
          "All focus areas",
          "Tone customization",
          "PDF export",
          "30-day history",
          "No watermark",
        ]} cta={<button onClick={()=>buy("pro")} disabled={busy==="pro"} className="btn-amber w-full block text-center" data-testid="plan-pro-cta">{busy==="pro" ? "…" : "Get Pro"}</button>} testId="plan-pro" />

        {/* Studio */}
        <PlanCard name="Studio" price={`€${price(29)}`} suffix={yearly ? "/yr" : "/mo"} strike={yearly ? "€348/yr" : null} note="For teams & agencies" features={[
          "Everything in Pro",
          "Batch video analysis",
          "Version comparison",
          "Team workspace",
          "Private notes",
          "API access",
          "Priority support",
        ]} cta={<button onClick={()=>buy("studio")} disabled={busy==="studio"} className="btn-ghost w-full block text-center" data-testid="plan-studio-cta">{busy==="studio" ? "…" : "Get Studio"}</button>} testId="plan-studio" />
      </div>

      <div className="mt-16 cc-card p-8 text-center">
        <div className="text-xs uppercase tracking-[0.28em] text-cc-accent mb-2">Guarantee</div>
        <p className="font-serif text-2xl md:text-3xl">Cancel anytime. Real feedback, not fluff.</p>
      </div>
    </div>
  );
}

function PlanCard({ name, price, suffix, note, features, cta, featured, strike, testId }) {
  return (
    <div className={`cc-card p-8 relative flex flex-col ${featured ? "border-cc-accent/70 shadow-[0_20px_60px_rgba(232,131,15,0.20)]" : ""}`} data-testid={testId}>
      {featured && (
        <div className="badge-pro absolute -top-3 left-8 flex items-center gap-1"><Star className="w-3 h-3" /> Most Popular</div>
      )}
      <div className="font-serif text-3xl">{name}</div>
      <div className="text-sm text-cc-muted mt-1">{note}</div>
      <div className="mt-6 flex items-baseline gap-2">
        <span className="font-serif text-6xl">{price}</span>
        {suffix && <span className="text-cc-muted">{suffix}</span>}
      </div>
      {strike && <div className="text-cc-muted text-sm line-through">{strike}</div>}
      <ul className="mt-6 space-y-3 text-sm flex-1">
        {features.map((f) => <li key={f} className="flex gap-2"><Check className="w-4 h-4 text-cc-accent mt-0.5 shrink-0" /> {f}</li>)}
      </ul>
      <div className="mt-8">{cta}</div>
    </div>
  );
}
