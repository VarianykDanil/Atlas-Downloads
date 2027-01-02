import {tile} from './mosaic-screens.js?v=63.4'

export function mountLanguages(root) {
  root.setAttribute('aria-labelledby','ml-language-title')
  root.innerHTML = `<div class="mx-grid ml-grid">
    ${tile('ml-refresh', ['Summit',1.99,36,12,'Swift'], ['Workbench',1.79,34,15,'TypeScript'], ['Debugger',1.85,49,6,'Python'])}
    <div class="ml-copy">
      <h2 id="ml-language-title">Any language</h2>
      <p>Switch between Swift, TypeScript and Python. Pick a runtime and formatter for each project, then choose which suggestions Atlas shows after a dot.</p>
      <a href="#completion">Try member completion</a>
    </div>
    ${tile('ml-rust', ['TestLoop',2.13,42,61])}
    ${tile('ml-session', ['Cursors',1.28,34,34,'Selections'], ['Fold',1.28,34,34,'Folding'])}
    ${tile('ml-storm', ['LanguagePacks',1.16,26,8,'Language packs'], ['MemberCompletion',1.16,30,8,'Completion'])}
  </div>
  <div class="mx-grid ml-grid ml-tools" id="extension-tools">
    ${tile('ml-recommend', ['ProjectSymbols',1.17,6,12])}
    <div class="ml-copy">
      <h2>Extensions</h2>
      <p>Start with JSON Lens, browse Open VSX or import a VSIX. Preview compatible snippets, colors and language rules before you install.</p>
      <a href="#extensions">Explore the marketplace</a>
    </div>
    ${tile('ml-gallery', ['Gallery',1.29,0,0,'Tool Gallery'], ['Engine',1.33,0,0,'Trailhead'])}
    ${tile('ml-addons', ['Layouts'])}
    ${tile('ml-notebook', ['ProjectSearch',1.14,12,14])}
    ${tile('ml-vitest', ['ProjectEngine',1.07,29,10])}
  </div>`
}
