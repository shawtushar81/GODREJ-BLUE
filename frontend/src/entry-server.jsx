import React from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App from './App';
export { SEO_ROUTES, SITE_BASE_URL } from './data/seoRoutes';
export { buildRouteJsonLd } from './data/structuredData';

export function renderRoute(url) {
  return renderToString(
    <React.StrictMode>
      <StaticRouter location={url}>
        <App />
      </StaticRouter>
    </React.StrictMode>
  );
}
