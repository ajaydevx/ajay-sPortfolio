import { Component } from 'react';
import { profile } from '../data/profile';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error(error, info);
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }
    if (this.props.fallback !== undefined) {
      return this.props.fallback;
    }

    return (
      <div
        role="alert"
        style={{
          minHeight: '100svh',
          display: 'grid',
          placeItems: 'center',
          padding: '24px',
          background: 'var(--bg-main, #0e1116)',
          color: 'var(--on-dark, #f4f6fa)',
          textAlign: 'center',
        }}
      >
        <div style={{ maxWidth: '420px' }}>
          <h1
            style={{
              fontFamily: "'Parabole', Georgia, serif",
              fontSize: 'clamp(32px, 6vw, 56px)',
              marginBottom: '12px',
            }}
          >
            Signal lost.
          </h1>
          <p
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: '12px',
              opacity: 0.78,
              marginBottom: '24px',
            }}
          >
            Something interrupted the render pipeline.
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => window.location.reload()}
              style={{
                padding: '10px 20px',
                borderRadius: '999px',
                border: '1px solid currentColor',
                background: 'transparent',
                color: 'inherit',
                cursor: 'pointer',
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: '12px',
              }}
            >
              Reload
            </button>
            <a
              href={profile.emailHref}
              style={{
                padding: '10px 20px',
                borderRadius: '999px',
                border: '1px solid rgba(255,255,255,0.28)',
                color: 'inherit',
                textDecoration: 'none',
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: '12px',
              }}
            >
              {profile.email}
            </a>
          </div>
        </div>
      </div>
    );
  }
}
