import React, { useState, useEffect, useCallback } from 'react';
import HomePage from './pages/HomePage';
import ThankYouPage from './pages/ThankYouPage';
import AdminPage from './pages/AdminPage';

export default function App() {
  const [route, setRoute] = useState(() => window.location.pathname || '/');

  useEffect(() => {
    const onPopState = () => {
      setRoute(window.location.pathname || '/');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((to) => {
    window.history.pushState({}, '', to);
    const nextPath = to.split('?')[0] || '/';
    setRoute(nextPath);
    if (!to.includes('?')) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const normalized = route.toLowerCase().replace(/\/+$/, '') || '/';

  if (normalized === '/admin' || normalized === '/admin.html') {
    return <AdminPage onNavigate={navigate} />;
  }

  if (normalized === '/thankyou' || normalized === '/thankyou.html') {
    return <ThankYouPage onNavigate={navigate} />;
  }

  return <HomePage pathname={normalized} onNavigate={navigate} />;
}
