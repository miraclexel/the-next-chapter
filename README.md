# The Next Chapter

A mobile-first static prototype for a Women in Finance gathering: welcome, anonymous contribution concept, and a collective wisdom wall.

## Files
- `index.html` — welcome page
- `contribute.html` — contribution form prototype (does **not** save data yet)
- `collective.html` — illustrative wall content, clearly marked as sample
- `styles.css`, `app.js` — shared presentation and small interactions
- `.github/workflows/pages.yml` — deploys the site to GitHub Pages on pushes to `main`

## Enable GitHub Pages
In the repository, open **Settings → Pages**. Under **Build and deployment → Source**, choose **GitHub Actions**. The workflow will deploy on the next push to `main` (or can be started from the Actions tab).

Expected URL: `https://miraclexel.github.io/the-next-chapter/`

## Important next step
This is only a front-end prototype. The form does not persist submissions and the wall contains sample copy, not attendee content. Before the event, connect Supabase and configure access controls / row-level security. Never place a Supabase service-role key in browser code.
