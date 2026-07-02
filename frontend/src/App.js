import { BrowserRouter, Routes, Route, useLocation, Navigate } from "react-router-dom";
import { Toaster } from "sonner";
import ErrorBoundary from "@/components/app/ErrorBoundary";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import Layout from "@/components/app/Layout";
import AppLayout from "@/components/app/AppLayout";
import Home from "@/pages/Home";
import Login from "@/pages/Login";
import Signup from "@/pages/Signup";
import Pricing from "@/pages/Pricing";
import Dashboard from "@/pages/Dashboard";
import Upload from "@/pages/Upload";
import Analyzing from "@/pages/Analyzing";
import Report from "@/pages/Report";
import HowItWorks from "@/pages/HowItWorks";
import AuthCallback from "@/pages/AuthCallback";
import ChoosePlan from "@/pages/ChoosePlan";
import PaymentSuccess from "@/pages/PaymentSuccess";
import Legal from "@/pages/Legal";
import Share from "@/pages/Share";

function Protected({ children, requirePlan }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center text-cc-muted">Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (requirePlan && user.plan === "none") return <Navigate to="/choose-plan" replace />;
  return children;
}

function AppRouter() {
  const location = useLocation();
  if (location.hash?.includes("session_id=")) return <AuthCallback />;
  return (
    <Routes>
      {/* Marketing site */}
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/pricing" element={<Pricing />} />
        <Route path="/how-it-works" element={<HowItWorks />} />
        <Route path="/choose-plan" element={<Protected><ChoosePlan /></Protected>} />
        <Route path="/payment/success" element={<Protected><PaymentSuccess /></Protected>} />
        <Route path="/legal/:doc" element={<Legal />} />
      </Route>

      {/* Authenticated app (Frame.io-style sidebar) */}
      <Route element={<Protected requirePlan><AppLayout /></Protected>}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/upload" element={<Upload />} />
        <Route path="/report/:id" element={<Report />} />
      </Route>

      {/* Full-screen (no shell) */}
      <Route path="/analyzing" element={<Protected requirePlan><Analyzing /></Protected>} />
      <Route path="/share/:id" element={<Share />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <BrowserRouter>
          <div className="grain">
            <AppRouter />
            <Toaster theme="dark" position="top-center" toastOptions={{ style: { background: "#1C1917", color: "#F2EEE8", border: "1px solid rgba(255,255,255,0.08)" } }} />
          </div>
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  );
}
