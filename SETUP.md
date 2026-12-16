# AathishG-001 profile cards

This repository generates the GitHub profile README from `profile/config.json`. The generated cards are self-contained SVG images with embedded subsetted JetBrains Mono, light/dark variants, CSS animation, and reduced-motion fallbacks.

## Local Windows setup

From PowerShell inside the profile repository:

```powershell
npm install
npm run build
```

`npm run build` performs these steps:

1. Fetch GitHub data when `GITHUB_TOKEN` exists; otherwise create clearly labeled sample data.
2. Subset JetBrains Mono from `profile/assets/JetBrainsMono-Regular.ttf`.
3. Render all light and dark SVG cards.
4. Validate the SVGs and README.
5. Generate `preview.html`.

To preview locally:

```powershell
python -m http.server 8765
```

Then open `http://localhost:8765/preview.html`.

## Publish

```powershell
git add .
git commit -m "Build profile cards"
git pull --rebase origin main
git push origin main
```

If the remote changed first, always use `git pull --rebase origin main` before pushing. Do not force-push this profile repository.

## Real GitHub numbers

The GitHub Actions workflow uses the built-in `GITHUB_TOKEN` and runs daily, manually, or when source configuration changes. Open **Actions → Profile cards → Run workflow** after the first push. The `SAMPLE DATA` label disappears after a successful run.

If the workflow cannot push, open **Settings → Actions → General → Workflow permissions**, select **Read and write permissions**, save, and run the workflow again.

## Add the photo later

Add a clear, light-background image at:

```text
profile/avatar.jpg
```

Then edit `profile/config.json`:

```json
"avatar": "profile/avatar.jpg"
```

Run `npm run build` and commit the generated cards. The current release intentionally uses a placeholder grid because no photo was supplied.

## Edit profile details

Edit only `profile/config.json` for name, role, location, About messages, stack, projects, and links. Do not edit generated files in `profile/cards/` or the generated `README.md` directly.

## Important GitHub behavior

GitHub renders the SVG cards as images. JavaScript does not run inside the README. Project and link cards are clickable because their `<picture>` images are wrapped in Markdown-compatible HTML links in `README.md`; the SVGs themselves contain no external URLs.
