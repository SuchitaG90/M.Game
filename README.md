# Matrix Notebook — an interactive matrix game

A notebook-styled, browser-based game for undergraduates learning matrices: reading matrices, addition/subtraction, scalar multiplication, matrix multiplication, transpose, determinants, 2×2 inverses, and a "boss" round solving a linear system. No installs, no accounts — just open it and start solving.

## How it works

- Pick a chapter from the tabs on the left (they scroll horizontally on mobile).
- Fill in the blanks and click **Check answer**. Correct answers glow green and load a new problem automatically; wrong answers show the right values in red so you can see what to fix.
- **Show hint** reveals a short explanation for that problem type.
- **Formula sheet** (bottom-right) is a quick reference you can open anytime.
- Answer 5 in a row correctly in a chapter to earn a ★ stamp on its tab. Progress is saved in the browser, so it's still there next time you open the page.

## What's inside
```
index.html          the whole app
assets/style.css     notebook / grid-paper styling
assets/script.js     problem generation, checking, scoring, and progress saving
```

## Publish it with GitHub Pages (no coding needed)

1. **Create a repository.** Go to [github.com/new](https://github.com/new), name it anything (e.g. `matrix-notebook`), keep it **Public**, and click **Create repository**.
2. **Upload the files.** On the new repository page, click **"uploading an existing file"**, then drag in `index.html`, the `assets` folder, and this `README.md`. Click **Commit changes**.
3. **Turn on Pages.** Go to the repo's **Settings** tab → **Pages** (left sidebar) → under **Build and deployment**, set **Source** to **Deploy from a branch** → choose branch **main** and folder **/(root)** → **Save**.
4. **Visit your site.** After a minute, GitHub shows a link like:
   `https://<your-username>.github.io/matrix-notebook/`
   Share this link with students — it works on any device with a browser.

## Customizing

- **Add a chapter:** in `assets/script.js`, write a new `genXxx()` function that returns a problem object, then add an entry to the `CHAPTERS` object and a matching `<button class="tab">` in `index.html`.
- **Change difficulty:** each generator function has its own random ranges (e.g. `randMatrix(rows, cols, -9, 9)`) — tighten or widen these numbers to make problems easier or harder.
- **Change the mastery threshold:** edit `STREAK_TARGET` near the top of the "Game state" section in `assets/script.js` (default is 5 correct in a row).
- **Colors and fonts:** all in `assets/style.css`, defined as CSS variables at the top of the file.
