# HIDPL — Interactive 3D Showcase

A Sketchfab-style portfolio page. Click any model to open an interactive viewer
(drag to rotate · scroll to zoom · right-drag to pan · auto-rotate · fullscreen).

Built with **Three.js** (loaded via CDN — no build step, no npm).

## Run it

Because it loads ES modules, open it through a server, not by double-clicking the file.

- **XAMPP:** already in `htdocs/hidpl` → visit **http://localhost/hidpl/**
- Or any static server (e.g. `npx serve`).

## Swap in HIDPL's real models

1. Create a `models/` folder here.
2. Drop the client's `.glb` files into it.
3. Open `app.js`, edit the `MODELS` array at the top:

```js
const MODELS = [
  { title: "Product One", meta: "PBR · product", url: "models/product-one.glb" },
  { title: "Product Two", meta: "PBR · prop",    url: "models/product-two.glb" },
];
```

That's it — the grid and viewer rebuild automatically.

### Preferred model format: `.glb`
- One self-contained file (geometry + textures + materials + animation).
- Keep each under ~15–20 MB for fast loading.
- If the client only has `.fbx` / `.obj` / `.blend`, send them over and they'll be
  converted to `.glb`.

## Files
- `index.html` — page structure + Three.js import map
- `style.css`  — dark Sketchfab-style theme (edit colors in `:root`)
- `app.js`     — gallery + 3D viewer logic (edit `MODELS` here)
