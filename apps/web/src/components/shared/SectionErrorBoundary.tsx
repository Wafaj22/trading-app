import { Component, type ErrorInfo, type ReactNode } from 'react';
import { ErrorBlock } from './ErrorBlock';

type SectionErrorBoundaryProps = {
  children: ReactNode;
  /** Custom fallback; gets a reset to try rendering again. */
  fallback?: (reset: () => void) => ReactNode;
  title?: ReactNode;
  description?: ReactNode;
  onError?: (error: Error, info: ErrorInfo) => void;
};

type State = { hasError: boolean };

/** Keeps a render error inside one section instead of the whole screen. */
export class SectionErrorBoundary extends Component<SectionErrorBoundaryProps, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    this.props.onError?.(error, info);
  }

  reset = () => this.setState({ hasError: false });

  render() {
    if (!this.state.hasError) return this.props.children;
    const { fallback, title = 'Something went wrong', description } = this.props;
    return fallback ? (
      fallback(this.reset)
    ) : (
      <ErrorBlock title={title} description={description} onRetry={this.reset} />
    );
  }
}
