# SolarWeb 🌌

An interactive, responsive 3D Solar System explorer built with HTML, CSS, and JavaScript modules using Three.js.

## Run locally
Because the project uses JavaScript modules, open it through a local server (not by double-clicking `index.html`).

- VS Code: install **Live Server**, then right-click `index.html` → **Open with Live Server**.
- Or run `python -m http.server 8000` in this folder and open `http://localhost:8000`.

## Publish with GitHub Pages
1. Upload the complete contents of this folder to the root of a GitHub repository.
2. Open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select `main` and `/ (root)`, then Save.
5. Wait for the Pages URL to appear.

## Features
- Interactive 3D Sun and eight planets
- Planet selection, orbit animation pause/resume, camera reset and zoom/rotate
- Planet information panels and key facts
- Educational interior/cutaway information panel
- Responsive layout for mobile and desktop

## Notes
- Three.js and planet texture maps load from public CDNs, so an internet connection is required.
- Planet sizes and orbital distances are intentionally compressed and are **not to scale** so the full system can be explored in one view.
- Planetary interior diagrams are simplified educational illustrations, not measured geological cross-sections.
- Moon counts and scientific facts can change as new observations are confirmed.
