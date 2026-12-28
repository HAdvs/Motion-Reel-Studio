# Motion Studio

أداة ويب لصناعة ريلز متحركة من صورك وفيديوهاتك: 80 قالبًا في سبع مجموعات، تحرير مباشر للنصوص والصور والشعار، تأثيرات (ورق، حبيبات، ضبابية حركة)، وتصدير MP4 وGIF.
A single-page tool that turns photos and videos into motion reels: 80 templates in seven groups, direct editing of texts, photos and the logo, paper/film/motion-blur effects, MP4 and GIF export.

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

## Android app
`android/` is a native app (Kotlin, Jetpack Compose). Its screens — library, editor, media, export, projects, account — are its own; the web page is not shown anywhere. The template engine from `src/` is bundled in the app and only draws the artboard, so every template looks exactly as it does here.
- `engine/Engine.kt` runs the engine; `src/ui7_native.js` is the engine's side of the bridge. It describes each control as plain data and the app draws it, so a control added to the tool shows up in the app by itself.
- `ui/theme/Theme.kt` holds the design tokens (the same values as `src/head7.html`), `ui/components/` the building blocks, `ui/editor/` the editor.
- Works without an account and without a connection; signing in adds sync.
- After changing or adding templates run `python3 android/tools/library.py [ids]` to redraw the moving previews, and `android/tools/engine_fonts.py` if the font list in `src/head7.html` changed.
- `android/tools/drive.py` walks through the app on an emulator and takes a screenshot of every screen; the Android workflow runs it on each build.
- Latest APK: on the [release page](https://github.com/HAdvs/Motion-Reel-Studio/releases/tag/android-latest)

## Versions
One number for the site, the Android app and the iPhone app, in `src/version.json`: 1.0, 1.1, 1.2 … 2.0.
1. Raise `version` (and `date`) when a change should reach people. The build number follows from it: 1.0 is 100, 1.1 is 101, 2.0 is 200.
2. Push to `main`. After the tests pass, that version goes out once and replaces the one before on the release page; phones download it, or show one notification. A push that keeps the number is tested but not sent.

New templates are part of a version; the app does not fetch them on its own.

Third-party: template fonts and app fonts under SIL OFL 1.1; mp4-muxer 5.2.2 (MIT), gifenc 1.0.3 (MIT).
