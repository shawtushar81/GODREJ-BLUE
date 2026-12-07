import React from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App from './App';
import publishedBlogs from './data/publishedBlogs.json';

globalThis.__PRERENDER_BLOGS__ = publishedBlogs;

export { SEO_ROUTES, SITE_BASE_URL } from './data/seoRoutes';
export { buildRouteJsonLd, buildBlogPostJsonLd } from './data/structuredData';
export { publishedBlogs };

export function renderRoute(url) {
  return renderToString(
    <React.StrictMode>
      <StaticRouter location={url}>
        <App />
      </StaticRouter>
    </React.StrictMode>
  );
}
