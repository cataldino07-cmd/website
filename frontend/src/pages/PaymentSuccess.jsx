import { useEffect, useRef, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { api, formatError } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function PaymentSuccess() {
  const navigate = useNavigate();
  const { refresh } = useAuth();
  const [status, setStatus] = useState("polling"); // polling | paid | failed | expired
  const [plan, setPlan] = useState(null);
  const attempts = useRef(0);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sid = params.get("session_id");
    if (!sid) { navigate("/pricing", { replace: true }); return; }
    let cancelled = false;

    const poll = async () => {
      if (cancelled) return;
      attempts.current += 1;
      try {
        const { data } = await api.get(`/payments/status/${sid}`);
        if (data.payment_status === "paid") {
          setPlan(data.plan);
          setStatus("paid");
          await refresh();
          return;
        }
        if (["failed","expired"].includes(data.payment_status)) {
          setStatus(data.payment_status);
          return;
        }
      } catch (e) {
        if (attempts.current > 3) { setStatus("failed"); return; }
      }
      if (attempts.current >= 10) { setStatus("failed"); return; }
      setTimeout(poll, 2000);
    };
    poll();
    return () => { cancelled = true; };
  }, [navigate, refresh]);

  return (
    <div className="max-w-lg mx-auto px-6 py-24 text-center" data-testid="payment-success-page">
      {status === "polling" && (
        <>
          <Loader2 className="w-8 h-8 text-cc-accent animate-spin mx-auto mb-6" />
          <h1 className="font-serif text-4xl">Confirming your payment…</h1>
          <p className="mt-3 text-cc-muted">This usually takes a couple of seconds.</p>
        </>
      )}
      {status === "paid" && (
        <>
          <CheckCircle2 className="w-12 h-12 text-cc-positive mx-auto mb-6" />
          <h1 className="font-serif text-5xl">You're in.</h1>
          <p className="mt-3 text-cc-muted">Welcome to CutCritic {plan === "studio" ? "Studio" : "Pro"}.</p>
          <button onClick={() => navigate("/dashboard")} className="btn-amber mt-8" data-testid="ps-go-dashboard">Go to dashboard</button>
        </>
      )}
      {(status === "failed" || status === "expired") && (
        <>
          <XCircle className="w-12 h-12 text-cc-critical mx-auto mb-6" />
          <h1 className="font-serif text-4xl">Payment {status}</h1>
          <p className="mt-3 text-cc-muted">No worries — nothing was charged. You can try again anytime.</p>
          <Link to="/pricing" className="btn-amber inline-block mt-8">Back to pricing</Link>
        </>
      )}
    </div>
  );
}
