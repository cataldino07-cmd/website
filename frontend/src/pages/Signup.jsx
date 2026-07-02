import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { formatError } from "@/lib/api";
import { toast } from "sonner";

const GOOGLE_AUTH = "https://auth.emergentagent.com/";

export default function Signup() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await register(email, pw, name);
      toast.success("Account created");
      navigate("/choose-plan");
    } catch (err) {
      toast.error(formatError(err.response?.data?.detail) || err.message);
    } finally {
      setBusy(false);
    }
  };

  const googleLogin = () => {
    // REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
    const redirectUrl = window.location.origin + "/dashboard";
    window.location.href = `${GOOGLE_AUTH}?redirect=${encodeURIComponent(redirectUrl)}`;
  };

  return (
    <div className="max-w-md mx-auto px-6 py-20">
      <h1 className="font-serif text-4xl md:text-5xl">Create your account</h1>
      <p className="mt-3 text-cc-muted">An account is required to upload and analyze videos.</p>
      <form onSubmit={submit} className="mt-8 space-y-4">
        <div>
          <label className="text-xs uppercase tracking-widest text-cc-muted">Name (optional)</label>
          <input type="text" value={name} onChange={(e)=>setName(e.target.value)} className="cc-input w-full px-4 py-3 rounded-lg mt-2" data-testid="signup-name" />
        </div>
        <div>
          <label className="text-xs uppercase tracking-widest text-cc-muted">Email</label>
          <input required type="email" value={email} onChange={(e)=>setEmail(e.target.value)} className="cc-input w-full px-4 py-3 rounded-lg mt-2" data-testid="signup-email" />
        </div>
        <div>
          <label className="text-xs uppercase tracking-widest text-cc-muted">Password (6+ chars)</label>
          <input required minLength={6} type="password" value={pw} onChange={(e)=>setPw(e.target.value)} className="cc-input w-full px-4 py-3 rounded-lg mt-2" data-testid="signup-password" />
        </div>
        <button disabled={busy} className="btn-amber w-full" data-testid="signup-submit">{busy ? "Creating…" : "Create account"}</button>
      </form>
      <div className="my-6 flex items-center gap-4 text-xs text-cc-muted">
        <div className="flex-1 h-px bg-white/[0.06]" /> OR <div className="flex-1 h-px bg-white/[0.06]" />
      </div>
      <button onClick={googleLogin} className="btn-ghost w-full flex items-center justify-center gap-3" data-testid="signup-google">
        <svg width="18" height="18" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.9 0 6.6 1.7 8.1 3.1l5.9-5.7C34.6 3.5 29.9 1.5 24 1.5 14.9 1.5 7.1 6.7 3.5 14.2l6.9 5.4C12.1 14.1 17.5 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.6c-.6 3-2.3 5.5-4.8 7.2l7.4 5.7c4.3-4 6.9-9.9 6.9-17.4z"/><path fill="#FBBC05" d="M10.4 28.6c-.5-1.5-.8-3-.8-4.6s.3-3.1.8-4.6l-6.9-5.4C1.9 17.5 1 20.6 1 24s.9 6.5 2.5 9.4l6.9-4.8z"/><path fill="#34A853" d="M24 46.5c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2 1.3-4.6 2.2-8.5 2.2-6.5 0-12-4.4-13.9-10.4l-6.9 5.4C7.1 41.3 14.9 46.5 24 46.5z"/></svg>
        Continue with Google
      </button>
      <p className="mt-6 text-sm text-cc-muted text-center">
        Already have one? <Link to="/login" className="text-cc-accent hover:underline" data-testid="link-login">Log in</Link>
      </p>
    </div>
  );
}
