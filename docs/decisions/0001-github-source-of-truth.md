# 0001 · GitHub is the source of truth

Date: 2026-11-09 · Decided by: Marcin

The prototype lives in a GitHub repository in the company organization. Every change goes through a PR with CI and a Vercel preview. Marcin reviews the look and the code, and Razvan can review too. Previews stay public for now, without a login. The prototype is a demo today and will become the base for production later.

Update, same day: the repository is szpakdesign/copilot-prototype on Marcin's own GitHub account, and Vercel deploys it from Marcin's own Vercel account (project solve-copilot-prototype). Production: https://solve-copilot-prototype-kappa.vercel.app. Every PR gets a Vercel preview, and a merge to `main` updates production.
