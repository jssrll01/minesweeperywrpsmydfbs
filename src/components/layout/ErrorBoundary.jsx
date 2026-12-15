import { Component } from 'react';
import { CircleAlert } from 'lucide-react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    try { console.error('Mines error', error, info && info.componentStack); } catch (e) {}
  }

  componentDidUpdate(prev) {
    if (this.state.error && prev.resetKey !== this.props.resetKey) this.setState({ error: null });
  }

  render() {
    if (!this.state.error) return this.props.children;
    const msg = String((this.state.error && this.state.error.message) || this.state.error);
    return (
      <div className="fatal" role="alert">
        <div className="fatal-card">
          <CircleAlert size={32} aria-hidden="true" style={{ color: 'var(--danger)' }} />
          <h1>Something went wrong</h1>
          <p className="text-dim">The app hit an unexpected problem. Your saved data is safe.</p>
          <code>{msg.slice(0, 200)}</code>
          <div className="row">
            <button type="button" className="btn btn-secondary" onClick={() => this.setState({ error: null })}>Try again</button>
            <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>Reload</button>
          </div>
        </div>
      </div>
    );
  }
}
