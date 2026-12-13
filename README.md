# Calories Tracker

Take or upload a photo of a meal and get an approximate calorie estimate per item. Expo (React Native + web) front end, one Vercel serverless function that calls a vision model through OpenRouter.

## Features
- Photo to calories and macros (protein, carbs, fat) per item
- Portion adjuster (½× to 2×), meal type, and a "Not right? Tell me what it is" correction that re-analyzes the photo with your hint
- Daily goal with progress ring, 7-day chart, history grouped by day
- Responsive: sidebar on desktop, bottom tabs on phones; installable manifest

## Design
"Thali" concept: meals are drawn as katori bubbles on a steel plate (area = calories), the day is a donut split by meal type, warm cream/espresso palette with turmeric, cilantro, chili and beetroot accents. Headings use Fraunces (SIL OFL, self-hosted in `assets/fonts`, license in `assets/fonts/OFL-Fraunces.txt`).

## How it works
1. The app resizes the photo to max 1024 px JPEG on the device (this also drops EXIF data).
2. It posts it to `/api/analyze`. The server validates the image, calls the model with the server-side key, and returns a validated result. The total is computed on the server.
3. Saved meals and the daily goal are stored locally on the device only (no accounts, no photos stored).

Estimates are approximate and not medical advice.

## Run locally
```bash
npm install
cp .env.example .env        # Windows: copy .env.example .env
npm run web                 # UI only; /api/analyze needs `vercel dev` (below)
```
To run the API locally too: `npm i -g vercel`, then `vercel dev` (it reads `OPENROUTER_API_KEY` from `.env`).

## Test
```bash
npm run check               # typecheck + tests with coverage
```

## Deploy to Vercel
1. Import the repo in Vercel. `vercel.json` already sets the build command and output directory.
2. Add environment variables (Production and Preview):
   - `OPENROUTER_API_KEY` (server only)
   - `OPENROUTER_MODEL` (optional, default `google/gemini-3.7-flash`, check openrouter.ai/models)
   - `EXPO_PUBLIC_SITE_URL` = your production URL (used for canonical, Open Graph, sitemap)
3. Set a monthly spending limit on the OpenRouter key.
4. Deploy. Then check `/robots.txt`, `/sitemap.xml` and submit the URL in Google Search Console.

## Native app
Set `EXPO_PUBLIC_API_URL` to the deployed URL, then `npx expo start`. Native builds call that URL; the key never ships in the app.

## Structure
```
api/analyze.ts      serverless endpoint
lib/schema.ts       shared zod schemas and types
lib/server/*        image validation, parsing, prompt, rate limit
lib/history.ts      local saved meals
app/                expo-router screens (Scan, History, About) + SEO root HTML
__tests__/          unit tests
```

## Stack
Expo SDK 52, React Native 0.76, expo-router, TypeScript, zod, Jest. License: MIT.
