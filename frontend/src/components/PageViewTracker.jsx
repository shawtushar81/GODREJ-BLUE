import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { apiUrl } from '../config/api';

export default function PageViewTracker() {
  const location = useLocation();
  const lastTrackedRef = useRef('');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const page = location.pathname || '/';
    if (page.startsWith('/admin')) return;
    if (lastTrackedRef.current === page) return;
    lastTrackedRef.current = page;

    fetch(apiUrl('/api/analytics/pageview'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        page,
        referrer: document.referrer || 'Direct',
      }),
      keepalive: true,
    }).catch(() => {});
  }, [location.pathname]);

  return null;
}
