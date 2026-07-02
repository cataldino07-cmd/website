import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, formatError } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";

export default function AuthCallback() {
  const navigate = useNavigate();
  const { refresh } = useAuth();
  const [status, setStatus] = useState("Verifying your account…");

  useEffect(() => {
    const hash = window.location.hash || "";
    const sid = hash.split("session_id=")[1]?.split("&")[0];
    if (!sid) { navigate("/login"); return; }
    (async () => {
      try {
        const { data } = await api.post("/auth/google/session", { session_id: sid });
        window.history.replaceState(null, "", "/dashboard");
        await refresh();
        toast.success(`Welcome, ${data.name || data.email}`);
        navigate(data.plan === "none" ? "/choose-plan" : "/dashboard", { replace: true });
      } catch (err) {
        toast.error(formatError(err.response?.data?.detail) || err.message);
        navigate("/login", { replace: true });
      }
    })();
  }, [navigate, refresh]);

  return <div className="min-h-screen flex items-center justify-center text-cc-muted" data-testid="auth-callback">{status}</div>;
}
