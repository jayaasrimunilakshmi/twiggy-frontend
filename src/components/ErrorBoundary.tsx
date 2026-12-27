import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  public state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error instanceof Error ? error.message : 'An unexpected interface error occurred.',
    };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Error UI state handles user recovery cleanly
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-6 py-16 text-center">
          <div className="rounded-2xl border border-[#FECACA] bg-[#FEF2F2] p-8 shadow-sm">
            <AlertTriangle className="mx-auto h-10 w-10 text-[#B42318]" aria-hidden="true" />
            <h1 className="mt-4 text-2xl font-bold text-[#1F1915]">Something went wrong</h1>
            <p className="mt-2 text-sm text-[#5C524B]">{this.state.message}</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#C8431F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#A63314]"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Reload page
              </button>
              <Link
                to="/"
                onClick={() => this.setState({ hasError: false, message: '' })}
                className="inline-flex min-h-12 items-center rounded-xl border border-[#D4C7BA] bg-white px-5 py-2.5 text-sm font-semibold text-[#1F1915] hover:bg-[#F7F1EA]"
              >
                Back to Home
              </Link>
            </div>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}
