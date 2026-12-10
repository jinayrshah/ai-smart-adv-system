import React, { Component, ErrorInfo, ReactNode } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import i18n from "../../i18n";

interface Props {
  children: ReactNode;
  fallbackTitle?: string;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="p-6 my-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-rose-300 space-y-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-rose-400" />
            <h3 className="font-semibold text-rose-200">
              {this.props.fallbackTitle || i18n.t("errors.title")}
            </h3>
          </div>
          <p className="text-xs text-rose-300/80 break-all">
            {this.state.error?.message || i18n.t("errors.unexpected")}
          </p>
          <button
            onClick={this.handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 text-xs font-medium rounded-lg border border-rose-500/30 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" /> {i18n.t("errors.retry")}
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
