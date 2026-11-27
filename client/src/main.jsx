import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';

// يمنع ظهور صفحة بيضاء إذا حدث خطأ غير متوقع
class ErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { error: null }; }
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error) { console.error(error); }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24, textAlign: 'center', fontFamily: 'Cairo, sans-serif' }}>
        <div>
          <img src="/brand/logo-mark.png" alt="" width="72" />
          <h2 style={{ color: '#155A99' }}>حدث خطأ غير متوقع · Une erreur est survenue</h2>
          <button onClick={() => location.reload()} style={{ marginTop: 12, padding: '12px 24px', borderRadius: 12, border: 0, background: '#2F86D6', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>
            إعادة تحميل الصفحة · Recharger
          </button>
        </div>
      </div>
    );
  }
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);
