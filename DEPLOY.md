# Deploying AgriTwin (Team DevTech — NASA Space Apps 2026)

Live demo link is what judges click. This app is deploy-ready as of 2026-10-16:
`npm run build` passes clean (Next.js 16.4.0, 5 static routes: `/`, `/twin`, `/water`,
`/disease`, `/alerts`). **No API keys, no accounts, no environment variables** —
NASA POWER, Open-Meteo and GIBS are all keyless, so Vercel needs zero config.

## 3 steps (his accounts — ~10 minutes)

1. **Push to GitHub**
   ```bash
   cd ~/workspace/devtech-fieldshift
   git init && git add -A && git commit -m "AgriTwin MVP"
   gh repo create agritwin --public --source=. --push
   ```
   (or create the repo on github.com and push manually)
2. **Import into Vercel** — vercel.com → Add New → Project → Import the
   `agritwin` repo. Framework auto-detects as Next.js. **Skip the
   Environment Variables step entirely** — there are none. Hit Deploy.
3. **Link it** — put the `*.vercel.app` URL on the Space Apps team page
   (https://www.spaceappschallenge.org/2026/find-a-team/devtech1/)
   so judges land on the live app.

Free tier is plenty. Every future `git push` redeploys automatically —
handy during the Nov 14–15 hackathon when fixes land fast.

## Notes

- Deploy **this** codebase for judging, not the AI Studio rebuilds — this is
  the one with real NASA data and the honest Live/Demo badges.
- The disease analyzer is still a demo classifier — that's fine, it's badged
  honestly; swapping in a real model is a stated stretch goal, not a blocker.
