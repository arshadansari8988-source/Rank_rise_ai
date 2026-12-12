import React from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, RefreshCw, Home } from 'lucide-react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Page ErrorBoundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[60vh] flex items-center justify-center p-8">
          <div className="glass-card p-10 rounded-[2.5rem] border border-white/10 max-w-md w-full text-center space-y-6">
            <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center mx-auto">
              <AlertCircle className="text-rose-400" size={32} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-white tracking-tight">Something went wrong on this page</h2>
              <p className="text-sm text-slate-400 mt-2">
                An unexpected error occurred. Try reloading the page or returning to your dashboard.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={() => window.location.reload()}
                className="px-6 py-3 rounded-xl bg-primary text-white font-bold text-sm flex items-center gap-2 hover:opacity-90 transition-opacity"
              >
                <RefreshCw size={16} /> Reload page
              </button>
              <Link
                to="/dashboard"
                onClick={() => this.setState({ hasError: false, error: null })}
                className="px-6 py-3 rounded-xl bg-white/5 border border-white/10 text-slate-300 font-bold text-sm flex items-center gap-2 hover:bg-white/10 transition-colors"
              >
                <Home size={16} /> Go to Dashboard
              </Link>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
