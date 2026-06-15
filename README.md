# Portfolio — Paper Plane Flight

Interactive portfolio site. Drag the paper plane and release to fly through the sections.

## Structure

```
index.html      page structure only — no text content here
content.js      ALL site text (edit this to change any copy)
css/style.css   styles
js/render.js    fills the page from content.js
js/plane.js     the plane game (physics, targets, scoring)
```

## Editing text

Open `content.js` and change any string — headings, work entries, skills,
spec table, in-game messages, the LinkedIn link, everything. No other file
needs touching. Strings may contain simple HTML like `<b>…</b>` or
`<span class="hl">…</span>` (gold highlight).

To add a work entry, skill group, or spec row, just add an object to the
matching array — the page renders them automatically.

## Running

Open `index.html` directly in a browser, or serve the folder:

```
python3 -m http.server 8000
```
# portfolio
