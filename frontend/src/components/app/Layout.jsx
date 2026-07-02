import { Outlet, Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Scissors, LogOut, User } from "lucide-react";

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const onDark = ["/analyzing"].includes(location.pathname);

  return (
    <div className="min-h-screen flex flex-col">
      {!onDark && (
        <header className="sticky top-0 z-40 backdrop-blur-md bg-[#0E0D0C]/70 border-b border-white/[0.06]">
          <div className="max-w-7xl mx-auto px-6 md:px-10 py-4 flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2" data-testid="nav-logo">
              <div className="w-8 h-8 rounded-md bg-cc-accent/15 border border-cc-accent/40 flex items-center justify-center">
                <Scissors className="w-4 h-4 text-cc-accent" />
              </div>
              <span className="font-serif text-2xl tracking-tight">CutCritic</span>
            </Link>
            <nav className="hidden md:flex items-center gap-8 text-sm text-cc-muted">
              <Link to="/how-it-works" className="hover:text-cc-text transition-colors" data-testid="nav-how">How it works</Link>
              <Link to="/pricing" className="hover:text-cc-text transition-colors" data-testid="nav-pricing">Pricing</Link>
              {user && <Link to="/dashboard" className="hover:text-cc-text transition-colors" data-testid="nav-dashboard">Dashboard</Link>}
            </nav>
            <div className="flex items-center gap-3">
              {user ? (
                <>
                  <div className="hidden sm:flex items-center gap-2 text-sm text-cc-muted">
                    <User className="w-4 h-4" />
                    <span data-testid="nav-user-email">{user.email}</span>
                  </div>
                  <button onClick={async () => { await logout(); navigate("/"); }} className="btn-ghost text-sm" data-testid="nav-logout">
                    <LogOut className="w-4 h-4 inline mr-1" /> Log out
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="btn-ghost text-sm" data-testid="nav-login">Log in</Link>
                  <Link to="/signup" className="btn-amber text-sm" data-testid="nav-signup">Get started</Link>
                </>
              )}
            </div>
          </div>
        </header>
      )}
      <main className="flex-1">
        <Outlet />
      </main>
      {!onDark && (
        <footer className="border-t border-white/[0.06] py-10 mt-16">
          <div className="max-w-7xl mx-auto px-6 md:px-10">
            <div className="grid md:grid-cols-4 gap-8 text-sm">
              <div>
                <div className="font-serif text-2xl text-cc-text mb-3">CutCritic</div>
                <p className="text-cc-muted leading-relaxed">A second pair of expert eyes for editors.</p>
              </div>
              <div>
                <div className="text-xs uppercase tracking-widest text-cc-muted mb-3">Product</div>
                <ul className="space-y-2 text-cc-muted">
                  <li><Link to="/how-it-works" className="hover:text-cc-accent">How it works</Link></li>
                  <li><Link to="/pricing" className="hover:text-cc-accent">Pricing</Link></li>
                  <li><Link to="/signup" className="hover:text-cc-accent">Free trial</Link></li>
                </ul>
              </div>
              <div>
                <div className="text-xs uppercase tracking-widest text-cc-muted mb-3">Legal</div>
                <ul className="space-y-2 text-cc-muted">
                  <li><Link to="/legal/privacy" className="hover:text-cc-accent" data-testid="footer-privacy">Privacy Policy</Link></li>
                  <li><Link to="/legal/terms" className="hover:text-cc-accent" data-testid="footer-terms">Terms of Service</Link></li>
                  <li><Link to="/legal/cookies" className="hover:text-cc-accent" data-testid="footer-cookies">Cookie Policy</Link></li>
                </ul>
              </div>
              <div>
                <div className="text-xs uppercase tracking-widest text-cc-muted mb-3">Company</div>
                <ul className="space-y-2 text-cc-muted text-xs leading-relaxed">
                  <li>[TUA RAGIONE SOCIALE]</li>
                  <li>[TUA SEDE LEGALE, ITALIA]</li>
                  <li>P.IVA [TUA P.IVA]</li>
                  <li><a href="mailto:support@cutcritic.com" className="hover:text-cc-accent">support@cutcritic.com</a></li>
                </ul>
              </div>
            </div>
            <div className="mt-10 pt-6 border-t border-white/[0.06] flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-cc-muted">
              <div>© {new Date().getFullYear()} CutCritic. All rights reserved.</div>
              <div>Made in Italy · Payments secured by Stripe</div>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}
