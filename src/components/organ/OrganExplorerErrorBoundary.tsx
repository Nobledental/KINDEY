"use client";

import React from 'react';
import { RotateCcw } from 'lucide-react';

interface KidneyStaticPosterProps {
  title?: string;
  subtitle?: string;
  showRetry?: boolean;
  onRetry?: () => void;
}

export const KidneyStaticPoster: React.FC<KidneyStaticPosterProps> = ({
  title = 'Interactive 3D Kidney Guide',
  subtitle = 'Showing high-resolution healthy kidney illustration while the 3D view prepares or when WebGL is unavailable on this device.',
  showRetry = false,
  onRetry,
}) => (
  <div
    data-testid="kidney-static-poster"
    className="flex min-h-[420px] w-full flex-col items-center justify-center rounded-xl border border-[#0f2138]/14 bg-[#e6eef7] p-6 text-center shadow-[0_12px_40px_rgba(30,58,95,0.08)] sm:min-h-[540px]"
  >
    <div className="mx-auto max-w-md rounded-xl border border-[#0f2138]/12 bg-white/92 p-5 shadow-sm backdrop-blur-md">
      <img
        src="/assets/aistudio/image_11bfb862.png"
        alt="Detailed anatomical illustration of a healthy human kidney cross-section showing cortex, medulla pyramids, renal pelvis, ureter, artery, and vein"
        width={420}
        height={240}
        loading="eager"
        className="mx-auto h-48 w-full rounded-lg bg-[#1d222b] object-contain p-2 sm:h-56"
      />
      <h2 className="mt-4 text-sm font-semibold text-[#0f2138]">{title}</h2>
      <p className="mt-1.5 text-xs leading-relaxed text-[#475b75]">{subtitle}</p>
      {showRetry && onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#0284c7] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#0369a1]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Retry 3D View</span>
        </button>
      )}
    </div>
  </div>
);

interface ErrorBoundaryState {
  hasError: boolean;
}

interface OrganExplorerErrorBoundaryProps {
  children: React.ReactNode;
}

export class OrganExplorerErrorBoundary extends React.Component<
  OrganExplorerErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(): void {
    // Keep UI clean without noisy logs; static poster fallback handles graceful recovery.
  }

  handleRetry = (): void => {
    this.setState({ hasError: false });
  };

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <KidneyStaticPoster
          title="3D View Unavailable — Static Kidney Reference"
          subtitle="Your browser or device could not initialize interactive WebGL right now. All conditions, lab ranges, procedures, and care guides below remain fully readable."
          showRetry
          onRetry={this.handleRetry}
        />
      );
    }
    return this.props.children;
  }
}
