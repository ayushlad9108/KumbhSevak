/**
 * KumbhSevak — Custom HTML document
 * Registers PWA service worker, manifest, and theme.
 */

import { ScrollViewStyleReset } from 'expo-router/html';
import type { PropsWithChildren } from 'react';

export default function Root({ children }: PropsWithChildren) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no, viewport-fit=cover" />

        {/* PWA meta tags */}
        <meta name="application-name" content="KumbhSevak" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="KumbhSevak" />
        <meta name="description" content="Volunteer Management & Coordination Platform — Nashik Kumbh Mela 2027" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="theme-color" content="#8B2500" />
        <meta name="msapplication-TileColor" content="#8B2500" />

        {/* Open Graph */}
        <meta property="og:title" content="KumbhSevak — कुंभसेवक" />
        <meta property="og:description" content="Nashik Kumbh Mela 2027 Volunteer Platform" />
        <meta property="og:type" content="website" />

        <title>KumbhSevak — कुंभसेवक</title>

        {/* PWA Manifest */}
        <link rel="manifest" href="/manifest.json" />

        {/* Apple touch icons */}
        <link rel="apple-touch-icon" href="/assets/icon.png" />
        <link rel="apple-touch-icon" sizes="192x192" href="/assets/icon.png" />

        <ScrollViewStyleReset />

        <style>{`
          *, *::before, *::after { box-sizing: border-box; }
          html, body {
            margin: 0;
            padding: 0;
            height: 100%;
            background-color: #FDF6EC;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
            -webkit-font-smoothing: antialiased;
            -webkit-tap-highlight-color: transparent;
          }
          #root { height: 100%; display: flex; flex-direction: column; }
          input:focus, textarea:focus, select:focus { outline: none; }
          img { display: block; }
          .leaflet-container { z-index: 1; }
        `}</style>

        {/* Register service worker */}
        <script dangerouslySetInnerHTML={{ __html: `
          if ('serviceWorker' in navigator) {
            window.addEventListener('load', function() {
              navigator.serviceWorker.register('/sw.js')
                .then(function(reg) { console.log('KumbhSevak SW registered'); })
                .catch(function(err) { console.log('SW registration failed: ', err); });
            });
          }
        ` }} />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}
