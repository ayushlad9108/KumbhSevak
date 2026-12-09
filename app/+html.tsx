/**
 * KumbhSevak — Custom HTML document for web
 */

import { ScrollViewStyleReset } from 'expo-router/html';
import type { PropsWithChildren } from 'react';

export default function Root({ children }: PropsWithChildren) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
        <title>KumbhSevak — कुंभसेवक</title>
        <style>{`
          *, *::before, *::after { box-sizing: border-box; }
          html {
            height: 100%;
            background-color: #FDF6EC;
          }
          body {
            margin: 0;
            padding: 0;
            height: 100%;
            background-color: #FDF6EC;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
            -webkit-font-smoothing: antialiased;
          }
          #root {
            height: 100%;
            display: flex;
            flex-direction: column;
          }
          /* Prevent focus rings on inputs — custom styling handles focus */
          input:focus, textarea:focus, select:focus {
            outline: none;
          }
          /* Smooth rendering */
          img { display: block; }
          /* Leaflet map z-index */
          .leaflet-container { z-index: 1; }
          .leaflet-pane { z-index: 1; }
          .leaflet-map-pane { z-index: 1; }
        `}</style>
        <ScrollViewStyleReset />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}
