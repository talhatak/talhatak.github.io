# Talha Khan — Portfolio

A responsive software portfolio and companion 3D portfolio made with HTML, CSS, and JavaScript. No package installation or build step is required.

## Preview

Open `index.html` in a browser, or run `python -m http.server 8000` from this folder and visit `http://localhost:8000`. The copy-email action works on localhost or HTTPS; if the browser blocks clipboard access, the address is shown for manual copying.

## GitHub Pages

1. Create a public GitHub repository. Name it `talhatak.github.io` for the address `https://talhatak.github.io`, or choose another name for a project site.
2. Push `index.html`, `styles.css`, `script.js`, `theme.js`, the `blender-profile/` folder, `.nojekyll`, and `Talha Arshad Khan CV.pdf` to the repository's `main` branch.
3. In the repository, open **Settings → Pages**. Under **Build and deployment**, select **Deploy from a branch**, choose **main** and **/ (root)**, then save.
4. GitHub Pages will display the deployed address when publication completes.

All local paths are relative, so the site works under a repository subpath as well as a user-site root. Hosting has not been configured by this source change.

## 3D portfolio

The main page links to `blender-profile/`, which is served at `/blender-profile/` for a user site, or `/<repository>/blender-profile/` for a project site. Preview it at `http://localhost:8000/blender-profile/` using the server above.

- Content and gallery frames: `blender-profile/index.html`.
- Page-specific layout: `blender-profile/styles.css`.
- The page shares the main stylesheet, saved theme, cursor effects, and contact behavior.
- Ten selected renders are stored as optimized WebP images in `blender-profile/assets/`, with UGC / prop filters and an accessible image dialog (Escape closes; arrow keys navigate).
- Crystal Breaker and Mecha Wings have interactive, textured GLB previews. Models and the local viewer load only after clicking **Explore in 3D**. Posters remain visible if loading fails; a retry is available. No automatic rotation is used.
- `blender-profile/gallery.js` controls filtering, image previews, and model loading.
- Google's model-viewer 4.4.0 is vendored at `blender-profile/vendor/model-viewer.min.js`; its Apache 2.0 license is included alongside it. No build step or runtime CDN is required for the uncompressed GLBs.
- `tools/export_portfolio_models.py` exports the selected meshes and studio posters from the supplied .blend files using Blender, without saving or modifying those source files. The exported artwork excludes mannequins, lights, cameras, and scene studies. Poster PNGs were converted to WebP for the site.
- Use the local HTTP server or GitHub Pages to preview interactive models. Opening HTML with a `file://` URL can block JavaScript module imports and GLB loading; regular render links remain usable without the 3D viewer.

## Editing

- Content, project descriptions, contact links, and experience: `index.html`.
- Colors, typography, layout, and responsive breakpoints: `styles.css`.
- Clipboard feedback, footer year, navigation state, and cursor effects: `script.js`. A soft blue halo follows the mouse, expands over controls, and ripples on clicks. Effects are disabled for touch pointers and reduced motion preferences; the native cursor remains visible.
- Light/dark toggle and saved theme preference: `theme.js`. The first visit follows the system theme; a manual choice is saved in browser storage. System theme changes are followed until a manual choice is made.
- Replace the CV PDF using the same filename to update both download links.

Content is based on the supplied CV. Client work is attributed to Odolution; no unprovided project demo or source links are invented. The phone number is omitted from the webpage, but remains in the downloadable original CV. Review the CV before making the repository public.

Google Fonts provides DM Sans and DM Serif Display. System sans-serif and Georgia fallbacks are included for offline use. There are no trackers, backend services, or build dependencies. The 3D page uses the locally bundled model-viewer library on demand.
