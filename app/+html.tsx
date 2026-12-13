import { ScrollViewStyleReset } from 'expo-router/html';
import type { PropsWithChildren } from 'react';

// Runs in Node at build time only (static export). Values below are baked into the HTML.
const SITE =
  process.env.EXPO_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '');

const TITLE = 'Calories Tracker – estimate calories from a food photo';
const DESC = 'Take or upload a photo of your meal and get an estimate of calories for each food item. Free, no account, photos are not stored.';

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'Calories Tracker',
  description: DESC,
  applicationCategory: 'HealthApplication',
  operatingSystem: 'Any',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  ...(SITE ? { url: SITE } : {}),
};

const FACE = (name: string, w: string, file: string) =>
  `@font-face{font-family:${name};font-weight:${w};font-display:swap;src:url(/fonts/${file}) format('truetype')}`;
const FONT_CSS = ['DMSans', 'System']
  .flatMap((n) => [FACE(n, '300 400', 'dm-400.ttf'), FACE(n, '500', 'dm-500.ttf'), FACE(n, '600 900', 'dm-700.ttf')])
  .concat(FACE('Bricolage', '100 900', 'bricolage-800.ttf'))
  .concat('html,body,#root{background:#0E110D}')
  .join('');

export default function Root({ children }: PropsWithChildren) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
        <meta name="theme-color" content="#0E110D" />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Calories Tracker" />
        <meta property="og:title" content={TITLE} />
        <meta property="og:description" content={DESC} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={TITLE} />
        <meta name="twitter:description" content={DESC} />
        {SITE ? (
          <>
            <link rel="canonical" href={SITE} />
            <meta property="og:url" content={SITE} />
            <meta property="og:image" content={`${SITE}/og.png`} />
            <meta name="twitter:image" content={`${SITE}/og.png`} />
          </>
        ) : null}
        <link rel="manifest" href="/manifest.webmanifest" />
        <link rel="icon" href="/favicon.png" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <ScrollViewStyleReset />
        <style dangerouslySetInnerHTML={{ __html: FONT_CSS }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
