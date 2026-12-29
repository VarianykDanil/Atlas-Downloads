# Atlas IDE for Mac

[**Explore Atlas**](https://varianykdanil.github.io/Atlas-Downloads/) · [Interactive playground](https://varianykdanil.github.io/Atlas-Downloads/#playground) · [Installation FAQ](https://varianykdanil.github.io/Atlas-Downloads/#faq)

[**Download Atlas.zip**](https://github.com/VarianykDanil/Atlas-Downloads/releases/download/v0.34.0/Atlas.zip) · [Release notes](https://github.com/VarianykDanil/Atlas-Downloads/releases/tag/v0.34.0) · [SHA-256](https://github.com/VarianykDanil/Atlas-Downloads/releases/download/v0.34.0/Atlas.zip.sha256)

**Developer preview 0.34.0** for **Apple silicon, macOS 26 or later**. The app is ad hoc signed. It has no Apple Developer ID signature or notarization, so macOS may block it. Read [Apple’s guidance](https://support.apple.com/en-us/102445) before opening the app. Only install it if you trust the source.

Atlas combines a native code editor, terminals, Git, project tasks and a live browser in a customizable workspace. Arrange tools in splits, save your layouts and remap the keyboard shortcuts.

![Atlas editing seven matches in the bundled Summit example](Summit.png)

## Try it in your browser

The [website](https://varianykdanil.github.io/Atlas-Downloads/) includes seven screenshots and 36 interactive examples. Start with one of these projects.

- [Interface 2.0](https://varianykdanil.github.io/Atlas-Downloads/#demo-34) lets you save a split and restore it on a different simulated display.
- [Summit](https://varianykdanil.github.io/Atlas-Downloads/#demo-33) lets you edit seven matches in a Swift file and undo them in one step.
- [Shop](https://varianykdanil.github.io/Atlas-Downloads/#demo-db) lets you trace an order through a SQLite diagram to the customer and product.
- [Tidepool](https://varianykdanil.github.io/Atlas-Downloads/#demo-32) lets you replay a latency spike and inspect a slow request.

These examples run in your tab with sample data. Terminal commands, agents and remote sessions are simulations. Use Reset to start an example over or the link button to share its starting point.

## Install

1. Download `Atlas.zip`. In the download folder, run `shasum -a 256 Atlas.zip` and compare it with the digest below.
2. Quit any earlier copy of Atlas and unzip the download. Move `Atlas.app` into Applications. If you’re updating, replace your existing copy in the same folder.
3. Open Atlas and choose the Summit example. Some development tools require a separate language toolchain.

```text
0de37e26920da295ecd8a4bdf8d17fac19dc7f34578a8e37af4d1a1622588fa9  Atlas.zip
```

## Interface 2.0

Open Summit, then choose **Pane → Saved Layouts** with **⌃⇧⌘L**. Choose **Add Coding & Debugging**. Coding keeps your explorer on the left. Debugging opens Problems on the right and the debugger below without running any code.

[See the saved layout controls](Layouts.png) · [Try the browser demo](https://varianykdanil.github.io/Atlas-Downloads/#demo-34)

- Save your own split, tabs, sidebar, debugger or console, and web panel. Choose **Keep window**, **This display** or **Saved display**. A missing monitor falls back to your current one.
- Use **Pane → Switch Layout** or right-click **Layout** on the toolbar. Press **⌃⇧⌘[** and **⌃⇧⌘]** to cycle. Change these keys in Atlas Studio.
- Tab to a divider, press plus or minus to resize and Return to reset. The pane dividers also accept arrow keys along their split.

## Try IDE Core 2.0

- Open `Sources/main.swift` in Summit. Select `elevation` and press **⌃⌥D**. Type `height` to edit all seven matches, then **⌘Z** to undo once.
- Option-click to add or remove cursors. **⌃⌘G** adds the next match. Escape returns to one cursor.
- [Fold a block](Fold.png) with the gutter chevron or **⌃⌥F**. The same file can stay expanded in another pane.
- Open [IDE Core tools → Customize](Cursors.png) for matching, folding, semantic colors, undo depth and analysis limits. Start a compatible language server under **Develop → Language Servers** for semantic colors.

This repository hosts the download page and public Mac preview. The release includes bundled sample code, support tools and third-party notices in the app’s Resources folder. The optional Linux desktop image is separate.

## Website development

Website tag `web-v0.34.0` accompanies the Mac preview `v0.34.0`. GitHub Pages serves this directory as a static site. To preview the site locally, run `python3 -m http.server 8000 --bind 127.0.0.1` here and open `http://127.0.0.1:8000/`. Hover over each of the three glass pieces to tilt it and move the highlight. Click or tap for a brief flash. The pause button and system motion preference control the decorative animations.

The emblem uses three pre-rendered WebP layers. Pointer movement tilts each piece with CSS transforms and moves a small highlight. The page uses native scrolling and intersection observers, with no WebGL renderer or continuous animation loop.

To check performance after a change, open the homepage with a fresh cache. Check that the demo bundles load only when you approach the playground or follow a demo link. Try a direct link to [the database demo](https://varianykdanil.github.io/Atlas-Downloads/#demo-db) and check that the correct demo opens. On desktop, the feature list should scroll within its panel without moving the sections below it.
