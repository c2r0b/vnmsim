# vnmsim.c2r0b.ovh (landing page)

Plain static files: no build step, nothing to install. Published by Vercel.

- **Landing page**: Vercel project with *Root Directory* = `site`, domain `vnmsim.c2r0b.ovh`. `vercel.json` sets the framework to none, so whatever preset the project has, nothing is built.
- **Web app**: a second Vercel project from the repo root (as before), domain `app.vnmsim.c2r0b.ovh`.
- **Downloads**: the buttons read the newest GitHub release. The Mac button links to
  `releases/latest/download/VNMSim-macOS.dmg`, the file `scripts/release-mac.sh --publish` attaches.

Preview locally: `python3 -m http.server -d site 8000`.
