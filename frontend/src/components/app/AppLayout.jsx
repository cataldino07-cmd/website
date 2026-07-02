import { Outlet, NavLink, useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Scissors, LayoutDashboard, Upload as UploadIcon, LogOut, Sparkles, ChevronRight } from "lucide-react";

function planLabel(u) {
  if (u.plan === "free") return "Free Trial";
  if (u.plan === "pro") return "Pro";
  if (u.plan === "studio") return "Studio";
  return "No plan";
}

function trialLeft(u) {
  if (u.plan !== "free") return null;
  const started = u.trial_started_at ? new Date(u.trial_started_at) : null;
  const daysUsed = started ? Math.floor((Date.now() - started.getTime()) / (1000*3600*24)) : 0;
  return { days: Math.max(0, 14 - daysUsed), uploads: Math.max(0, 3 - (u.uploads_used || 0)) };
}

const NAV = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard, testid: "side-dashboard" },
  { to: "/upload", label: "New analysis", icon: UploadIcon, testid: "side-upload" },
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const trial = trialLeft(user);

  return (
    <div className="min-h-screen flex bg-[#0E0D0C]">
      {/* SIDEBAR */}
      <aside className="hidden md:flex w-64 shrink-0 flex-col border-r border-white/[0.06] bg-[#141210]" data-testid="app-sidebar">
        <Link to="/dashboard" className="flex items-center gap-2 px-6 py-6 border-b border-white/[0.06]" data-testid="side-logo">
          <div className="w-8 h-8 rounded-md bg-cc-accent/15 border border-cc-accent/40 flex items-center justify-center">
            <Scissors className="w-4 h-4 text-cc-accent" />
          </div>
          <span className="font-serif text-2xl tracking-tight">CutCritic</span>
        </Link>

        <nav className="flex-1 px-3 py-6 space-y-1">
          <div className="px-3 pb-2 text-[10px] uppercase tracking-[0.22em] text-cc-muted">Workspace</div>
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.to === "/dashboard"}
              data-testid={n.testid}
              className={({isActive}) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-colors ${
                  isActive
                    ? "bg-cc-accent/15 text-cc-accent border border-cc-accent/30"
                    : "text-cc-muted hover:text-cc-text hover:bg-white/[0.03] border border-transparent"
                }`
              }
            >
              <n.icon className="w-4 h-4" />
              {n.label}
            </NavLink>
          ))}
        </nav>

        {/* Plan card */}
        <div className="p-4 border-t border-white/[0.06]">
          <div className="cc-card p-4">
            <div className="text-[10px] uppercase tracking-widest text-cc-muted mb-1">Current plan</div>
            <div className="font-serif text-xl">{planLabel(user)}</div>
            {trial && (
              <div className="text-xs text-cc-muted mt-2">
                {trial.uploads}/3 uploads · {trial.days}d left
              </div>
            )}
            {user.plan !== "studio" && (
              <Link to="/pricing" className="mt-3 inline-flex items-center gap-1 text-xs text-cc-accent hover:underline" data-testid="side-upgrade">
                <Sparkles className="w-3 h-3" /> Upgrade <ChevronRight className="w-3 h-3" />
              </Link>
            )}
          </div>
        </div>

        {/* User + logout */}
        <div className="p-4 border-t border-white/[0.06] flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-cc-accent/20 border border-cc-accent/40 flex items-center justify-center text-cc-accent text-sm font-semibold uppercase">
            {(user.name || user.email)[0]}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-sm truncate" data-testid="side-user-name">{user.name || user.email.split("@")[0]}</div>
            <div className="text-[11px] text-cc-muted truncate">{user.email}</div>
          </div>
          <button onClick={async () => { await logout(); navigate("/"); }} className="text-cc-muted hover:text-cc-critical transition-colors p-1.5 rounded-md hover:bg-white/[0.04]" data-testid="side-logout" title="Log out">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {/* MOBILE TOPBAR */}
      <header className="md:hidden fixed top-0 inset-x-0 z-40 h-14 bg-[#141210] border-b border-white/[0.06] px-4 flex items-center justify-between">
        <Link to="/dashboard" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-md bg-cc-accent/15 border border-cc-accent/40 flex items-center justify-center">
            <Scissors className="w-3.5 h-3.5 text-cc-accent" />
          </div>
          <span className="font-serif text-lg">CutCritic</span>
        </Link>
        <div className="flex items-center gap-2">
          <NavLink to="/upload" className={({isActive}) => `text-xs px-3 py-1.5 rounded-md ${isActive ? "text-cc-accent" : "text-cc-muted"}`}>New</NavLink>
          <button onClick={async () => { await logout(); navigate("/"); }} className="text-cc-muted p-1.5">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* MAIN */}
      <main className="flex-1 min-w-0 md:pt-0 pt-14">
        <Outlet />
      </main>
    </div>
  );
}
