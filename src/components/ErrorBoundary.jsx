import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.error('App error boundary caught:', error);
  }

  handleReload = () => {
    this.setState({ hasError: false });
    if (typeof window !== 'undefined') {
      window.location.reload();
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#050507] text-zinc-100 flex items-center justify-center p-6">
          <div className="max-w-sm w-full bg-[#111114] border border-white/10 rounded-3xl p-6 text-center space-y-4">
            <img
              src="/pwa-192x192.png"
              alt="muggu"
              className="w-14 h-14 rounded-2xl mx-auto border border-[#f5c518]/30"
            />
            <div className="space-y-1">
              <h1 className="text-base font-bold font-serif text-zinc-50">muggu</h1>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Something unexpected happened. Your drawings and streak are safely stored on this device.
              </p>
            </div>
            <button
              type="button"
              onClick={this.handleReload}
              className="w-full min-h-[44px] py-2.5 rounded-xl bg-[#f5c518] hover:bg-[#fde047] text-black text-xs font-bold transition"
            >
              Reload muggu
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
