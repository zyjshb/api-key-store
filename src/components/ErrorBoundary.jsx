import { Component } from 'react'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 9999,
          background: '#0a0a0f', color: '#f87171',
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          padding: 40, fontFamily: 'monospace',
        }}>
          <h1 style={{ fontSize: 24, marginBottom: 16 }}>Application Error</h1>
          <pre style={{
            background: '#111118', padding: 24, borderRadius: 12,
            maxWidth: 700, overflow: 'auto', fontSize: 13,
            lineHeight: 1.7, border: '1px solid #1e1e2e',
            whiteSpace: 'pre-wrap', wordBreak: 'break-all',
          }}>
            {this.state.error?.message}
            {'\n\n'}
            {this.state.error?.stack}
          </pre>
          <button
            onClick={() => window.location.reload()}
            style={{
              marginTop: 20, padding: '10px 24px',
              background: '#6366f1', color: '#fff',
              border: 'none', borderRadius: 8, cursor: 'pointer',
              fontSize: 14, fontWeight: 600,
            }}
          >
            Reload Page
          </button>
        </div>
      )
    }

    return this.props.children
  }
}
