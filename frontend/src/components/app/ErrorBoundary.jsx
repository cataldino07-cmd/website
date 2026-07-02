import { Component } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error, info) { console.error("[ErrorBoundary]", error, info); }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="min-h-screen bg-[#0E0D0C] flex items-center justify-center px-6">
        <div className="max-w-lg text-center">
          <AlertTriangle className="w-10 h-10 text-cc-critical mx-auto mb-6" />
          <h1 className="font-serif text-4xl mb-3">Something went wrong.</h1>
          <p className="text-cc-muted mb-2">The app hit an unexpected error. Nothing has been lost — try reloading.</p>
          <p className="text-xs text-cc-muted mb-8 font-mono opacity-60 break-all">{String(this.state.error?.message || this.state.error)}</p>
          <div className="flex gap-3 justify-center">
            <button onClick={() => window.location.assign("/")} className="btn-ghost">Go home</button>
            <button onClick={() => window.location.reload()} className="btn-amber inline-flex items-center gap-2">
              <RefreshCw className="w-4 h-4" /> Reload
            </button>
          </div>
        </div>
      </div>
    );
  }
}
