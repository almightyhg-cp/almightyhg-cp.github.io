# Homepage maintenance

- The English and Korean home pages are `/index.html` and `/ko.html`; styles and interaction are `site.css` and `site.js` in this directory.
- Featured order and content are defined in the `featured` and `shorts` lists in `D:/smart/claude/homepage/build_homepage.py`; the 5-second duration is `DURATION` in `site.js`. The generator uses the saved `baseline_links.json` in the same directory, preserving the previous app and policy destinations. Run it from `D:/smart` with `python claude/homepage/build_homepage.py` when updating the featured content. Inspect the resulting changes before committing.
- Each featured app has English and Korean static pages under `/apps/{package-suffix}/`. Static HTML includes all four featured links and every app listing without JavaScript.
- Local preview: from this repository run `python -m http.server 8765`, then open `http://localhost:8765/ko.html` or `http://localhost:8765/`.
- The Wake Mission and NEON BOWL hero images (`*-hero-v2`) are generated promotional illustrations based on their app icons; they are not gameplay screenshots. Other game art and app screens come from the product repositories. Scan Voca uses its official icon because a confirmed release screenshot was not found. Malang Tofu uses a typographic initial while its official icon is unavailable locally.
