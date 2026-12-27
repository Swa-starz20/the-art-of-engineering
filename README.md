# The Art of Engineering

Swanand Buchake’s interactive software and art portfolio. The guided route passes through reception, the courtyard, the project exhibition and the craft gallery before returning to the same reception. The accessible portfolio directory and résumé work as standalone pages.

## Run locally

Use Node.js 22 or later.

```sh
npm ci
npm run dev
```

Open [the local portfolio](http://localhost:3000). Use `npm run build` for the static export and `npm start` to preview that export. Set `PORT` to preview on a different port. `npm run typecheck` checks the TypeScript source.

## Update the exhibition

- [Content configuration](lib/content.ts) holds contact links, project details and access, the journey, portrait and paintings. Set each painting’s title, alt text and public image path.
- [Camera route](lib/route.ts) defines the five stops and camera poses in metres. [Scene components](components/scene/) share procedural architecture, furniture and materials.
- [Project visuals](public/exhibits/) contain optimized derivatives of public demo screenshots for Krikbuzz Live, Gatherly and AeroPulse AI. The remaining images are original concept diagrams. The public portrait is a resized, metadata-free derivative. Source personal assets belong in the ignored `owner-assets/` directory.
- The self-hosted DM Sans and Instrument Serif typefaces use the SIL Open Font License. License texts are in [public/fonts](public/fonts/).

## Deploy on Vercel Hobby

Import `Swa-starz20/the-art-of-engineering` from GitHub in your personal Hobby scope. Use the repository root and the **Next.js** preset with `npm run build`. The project exports the site to `out/`. It requires no secrets, environment variables, API routes or database. After deployment, open the home page, `/directory/` and `/resume/` using the assigned domain.

[Vercel Git import](https://vercel.com/docs/git) · [Next.js on Vercel](https://vercel.com/docs/frameworks/full-stack/nextjs) · [Hobby plan](https://vercel.com/pricing)
