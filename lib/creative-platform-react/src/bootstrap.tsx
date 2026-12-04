import { createRoot } from 'react-dom/client';
import { useEffect, useState, type ReactNode } from 'react';
import { ErrorBoundary } from './components/error-boundary';
import { ensureIdentity } from './lib/project-sync';
import './styles/base.css';

/** The collection and each independent document share the same identity policy. */
export function mountApplication(application: ReactNode) {
  createRoot(document.getElementById('root')!, {
    onCaughtError: (error, errorInfo) => console.error(error, errorInfo.componentStack),
  }).render(<ErrorBoundary><IdentityGate>{application}</IdentityGate></ErrorBoundary>);
}

function IdentityGate({ children }: { children: ReactNode }) {
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const connect = () => {
    setState('loading');
    void ensureIdentity().then(() => setState('ready')).catch(() => setState('error'));
  };
  useEffect(connect, []);
  if (state === 'ready') return children;
  return <main style={{ minHeight: '100vh', background: '#081d21', color: '#f8ead0', display: 'grid', placeItems: 'center', padding: '24px', textAlign: 'center' }}>
    <div>
      <p style={{ letterSpacing: '0.25em' }}>MULTIVERSE ENGINE</p>
      <h1>{state === 'loading' ? 'Opening your universe…' : 'Your universe is temporarily unavailable'}</h1>
      <p>{state === 'loading' ? 'Connecting your private browser identity.' : 'We could not reach the save service. No existing work was changed.'}</p>
      {state === 'error' && <button onClick={connect} style={{ padding: '12px 24px', background: '#e9904f', borderRadius: '24px', border: 0, color: '#081d21' }}>Try again</button>}
    </div>
  </main>;
}
