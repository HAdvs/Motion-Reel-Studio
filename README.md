# Motion Studio

أداة ويب لصناعة ريلز متحركة من صورك وفيديوهاتك: 66 قالبًا في سبع مجموعات و23 حركة للشعار، تحرير مباشر للنصوص والصور والشعار، تأثيرات (ورق، حبيبات، ضبابية حركة)، وتصدير MP4 وGIF.
A single-page tool that turns photos and videos into motion reels: 66 templates in seven groups plus 23 logo motions, direct editing of texts, photos and the logo, paper/film/motion-blur effects, MP4 and GIF export.

## Run
Open `dist/index.html` through any static server (e.g. `cd dist && python3 -m http.server 8000`) — or host `dist/` on GitHub Pages.

## Build from source
```
python3 src/build.py      # regenerates dist/index.html from src/*.js, src/head7.html and vendor/
```
- `src/eng7*.js` — rendering engine and templates
- `src/catalog.js` — how templates are grouped, named and described in the library
- Background colour: a template must follow the colour the user picks. Paint scene backgrounds with `bgc(own)` (the colour itself) or `bgt(own)` (a light or dark tone of it), inks on them with `bgi(ink, own)`, list palette fields in `BGK`/`BGP`, and give full-frame photo scenes a margin through `MAT` (all in `src/eng7.js`)
- `src/ui7_*.js` — interface (panels, library, editors, direct editing in `ui7_els.js`)
- `dist/ph`, `dist/fx`, `dist/snd` — sample photos, textures/logo, sound library

Third-party: mp4-muxer 5.2.2 (MIT), gifenc 1.0.3 (MIT).
