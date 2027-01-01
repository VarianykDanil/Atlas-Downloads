import {tile, icon} from './mosaic-screens.js?v=63.4'

export function mountWall(root) {
  root.innerHTML = `<div class="mx-grid mw-grid">
    ${tile('mw-shell', ['LargeViewer',1.56,48,12])}
    <div class="mw-intro">
      <h2>Any workspace</h2>
      <p>Run a pipeline, follow a slow request or build a screen. Open any window to see the full Mac screenshot and try the matching demo.</p>
      <a href="#demo-58">Explore the workbench ${icon('next')}</a>
    </div>
    ${tile('mw-schedule', ['Pipeline',1.08,16,12], ['ActionsStudio',1.28,46,12])}
    ${tile('mw-container', ['Runtime',1.19,54,13], ['TimeTravel',1.19,44,13])}
    ${tile('mw-agent', ['Intelligence2',1.18,0,0])}
    ${tile('mw-remote', ['Multiplayer',1.05,2,2])}
    ${tile('mw-models', ['Home',2.05,0,23])}
    ${tile('mw-voice', ['Explorer',1.64,42,54])}
    <button id="artwork" type="button" class="mw-art" aria-label="Replay the Atlas crystal animation">
      <span class="stars" aria-hidden="true"></span>
      <span class="sculpture" aria-hidden="true"></span>
    </button>
    ${tile('mw-permissions', ['Engine',2.56,100,18])}
    ${tile('mw-sessions', ['GitStudio',1.11,0,8])}
    ${tile('mw-inspector', ['Inspector',1.07,10,48,'Inspector'], ['Builder',1.12,49,56,'App Builder'])}
    ${tile('mw-commit', ['GitWorkflow',1.78,31,61])}
    ${tile('mw-merge', ['MergeStudio',1.05,35,6])}
    ${tile('mw-dictate', ['Database',1.28,0,46])}
    ${tile('mw-request', ['Intelligence',1.38,61,14])}
    ${tile('mw-debug', ['Debugger',1.61,29,8])}
    ${tile('mw-pull', ['PullStudio',1.28,68,13], ['InlineReview',1.28,68,13])}
    ${tile('mw-review', ['ReviewStudio',1.23,39,22])}
    ${tile('mw-nightfall', ['Canvas',1.68,90,12])}
    ${tile('mw-chart', ['ReleaseStudio',1.4,37,52])}
  </div>`
}
