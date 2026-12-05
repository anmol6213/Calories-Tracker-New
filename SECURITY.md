# Security

## Design
- The OpenRouter key exists only as a server environment variable (`OPENROUTER_API_KEY`) read by `api/analyze.ts`. The app never contains it. Do not prefix it with `EXPO_PUBLIC_`.
- `/api/analyze` validates everything server-side: method, content type, base64 format, size limit, and the image type from its magic bytes (JPEG/PNG/WebP only).
- Model output is untrusted: it is parsed, clamped and validated against a schema, and the calorie total is recomputed on the server.
- Upstream error bodies and keys are never returned to the client. Responses are `Cache-Control: no-store`.
- CORS is closed by default. Only origins listed in `ALLOWED_ORIGINS` get CORS headers.
- Security headers (CSP with a script hash, HSTS, X-Frame-Options, Referrer-Policy, Permissions-Policy) are set in `vercel.json`. `npm run build:web` fails if the CSP hash no longer matches the inline bootstrap script.
- There are no accounts and no passwords. Saved meals hold food names and calories only and stay in local storage on the device.

## Known limits
- The rate limiter (10 requests/min/IP) is in-memory per serverless instance, so it only slows casual abuse. Set a **spending limit on the OpenRouter key** as the real cost guard. For strict limits use a shared store (e.g. Upstash Redis).
- The endpoint is public by design (no login), so anyone can call it within those limits.
- `style-src 'unsafe-inline'` is required by react-native-web's style injection.

## If a key leaks
Revoke it at openrouter.ai/keys, create a new one, update the Vercel env var, redeploy. Removing it from the code does not help, git history keeps it.

## Reporting
Open a private security advisory on the GitHub repository.
