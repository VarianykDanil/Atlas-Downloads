// The wall is a set of short, synchronized illustrations. Only the surrounding
// viewer opens demos. No terminal, microphone, account or host is connected.
const paths = {
  mic:'M8 6a4 4 0 0 1 8 0v6a4 4 0 0 1-8 0zM5 12a7 7 0 0 0 14 0m-7 7v3',
  up:'M12 21V3m-8 8 8-8 8 8',
  plus:'M3 12h18M12 3v18',
  sound:'M3 10v4m4-7v10m5-14v18m5-14v10m4-7v4',
  photo:'M3 19V4a1 1 0 0 1 1-1h10l6 6v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Zm11-16v6h6M4 19l4-6 4 5 3-3 4 5M8 8h.2',
  shield:'M3 6 12 2l9 4v5q0 7-9 11-9-4-9-11zM10 11a2 2 0 1 1 4 0l-2 1v3',
  alert:'M2 20 12 3l10 17ZM12 9v5m0 3h.1',
  host:'M4 4h16v13H4zM10 20h4m-2-3v3',
  prompt:'M2 2h20v20H2zM6 7l5 5-5 5m6 0h6',
  remote:'m6 4 8 8-8 8M18 2l-5 5 5 5',
  folder:'M2 6h8l2 2h10v12H2z'
}
const icon = id => `<svg class="mw-icon" aria-hidden="true" viewBox="0 0 24 24">${paths[id] ? `<path d="${paths[id]}"/>` : `<use href="#${id}"/>`}</svg>`
const swap = (first,last) => `<div class="mw-swap"><div class="mw-before">${first}</div><div class="mw-after">${last}</div></div>`
const panel = (key,label,id,contents) =>
  `<div class="mx-card mw-panel mw-${key}" data-label="${label}" data-demo="${id}"><div class="mw-ui" aria-hidden="true">${contents}</div></div>`
const files = (name,stats) => `<div class="mw-row"><b class="mw-blue">TS</b> ${name}<span class="mw-end">${stats}</span></div>`
const diff = (add,remove) => `<span class="mw-green">+${add}</span> <span class="mw-red">-${remove}</span>`
const bar = text => `<div class="mw-row mw-muted">${icon('plus')} ${icon('intelligence')} ${text} <span class="mw-mic mw-end">${icon('mic')}　${icon('sound')}</span> ${icon('up')}</div>`
const cursor = '<span class="mw-caret"></span>'
const branch = icon('git-studio')+' main'
const prompt = workspace => `<span class="mw-green">node</span> ➜ <b class="mw-path">/workspaces/${workspace}</b> (<b class="mw-red">main</b>) $`
const terminal = `<div class="mw-row mw-muted"><span class="mw-tab">Terminal</span><span class="mw-end">${icon('prompt')} bash</span></div>`
const env = `<div class="mw-status"> ${icon('remote')} Dev Container: Node.js &amp; TypeScript </div> ${branch}`

// One path per waveform keeps the number of animated layers independent
// of the number of audio samples.
function waveform() {
  let d = ''
  for (let i=0;i<144;i++) {
    const h = Math.round(1+Math.abs(Math.sin(i/8)*Math.cos(i/18))*10)
    d += `M${2*i} ${12-h}v${h*2}`
  }
  return `<svg viewBox="0 0 288 24" class="mw-wave" preserveAspectRatio="none"><path d="${d}" stroke="currentColor" stroke-width=".85"/></svg>`
}

function environment() {
  return panel('shell','Remote machines',19,`
    ${terminal}
    <div class="mw-console">${prompt('api-gateway')} npm run dev
      <div class="mw-after"><br>&gt; gateway@1.2.0 dev<br>&gt; vite<br><br>
        <b class="mw-green">VITE</b>　ready in 142 ms<br><br>
        <span class="mw-green">➜</span>　Local:　<span class="mw-blue">http://localhost:5173/</span></div>
    </div><div class="mw-row mw-muted mw-bottom">${env}</div>`) + `
    <div class="mw-intro">
      <h2>Any environment</h2>
      <p>Write code on your Mac, test it in a Linux container or send a build to a remote machine over SSH. Disconnect while the job runs and pick up the results when you return. The animations below illustrate a sample project and a few design concepts.</p>
      <a href="#demo-19">Learn more about remote development ${icon('next')}</a>
    </div>`
}

function schedule() {
  return panel('schedule','Scheduled check concept',56,swap(`
    <div class="mw-row"><span class="mw-title">New automation</span><span class="mw-end">${icon('close')}</span></div>
    <div class="mw-muted">Choose what to check and when to run it.</div>
    <div class="mw-fields">Name<div>Nightly token audit</div></div>
    <div class="mw-muted">${icon('folder')} auth-migration ﹀</div>
    <div class="mw-query"><span>Scan every repo for tokens compared against Date.now().${cursor}</span>
      <div class="mw-muted">${icon('intelligence')} Atlas Intelligence　 ${icon('shield')} Review</div></div>
    <div class="mw-row"><div class="mw-fields">Trigger<div>Daily <span>﹀</span></div></div><div class="mw-fields">Time<div>9:00 AM <span>﹀</span></div></div></div>
    <div class="mw-row">${icon('next')} <b>Advanced</b> <span class="mw-end mw-muted">4 of 4 customizations</span></div>
    <div class="mw-actions"><span>Cancel</span><span>Create</span></div>`,`
    <div class="mw-title">Automations</div><div class="mw-row mw-rule">${icon('actions-studio')} Nightly token audit<span class="mw-end mw-muted">Daily at 9:00 AM</span></div>
    <div class="mw-title">Start with a template</div>
    <div class="mw-row">
      <div class="mw-template">${icon('git-studio')} <b>Daily summary</b><p>Pull the latest main and summarize new commits.</p></div>
      <div class="mw-template">${icon('gh')} <b>Issue triage</b><p>Review open issues and group them by priority.</p></div>
    </div>`))
}

const source = `<div class="mw-code">
  <div class="mw-row"><span><b class="mw-blue">TS</b>　refresh.ts　×</span><b class="mw-blue">TS</b> refresh.test.ts</div>
  <ol start="5">
    <li>/** Refresh when less than this much validity remains. */</li>
    <li><i>export</i> <em>const</em> <b>REFRESH_SKEW_SECONDS</b> = <u>60</u>;</li>
    <li></li><li>/**</li><li> * Decide whether an access token is close enough to expiry</li>
    <li> * that the caller should rotate it before using it.</li><li> */</li>
    <li><i>export</i> <em>function</em> <strong>shouldRefresh</strong>(<small>token</small>: <u>AccessToken</u>, <small>now</small>: <u>number</u>) {</li>
    <li>    <em>const</em> <b>remaining</b> = <small>token</small>.expiresAt - <small>now</small> / <u>1000</u>;</li>
    <li>    <i>return</i> remaining &lt; <b>REFRESH_SKEW_SECONDS</b>;</li><li>}</li>
    <li></li><li><i>export</i> <em>async function</em> <strong>access</strong>(session: <u>Session</u>) {</li>
  </ol>
</div>`
function container() {
  return panel('container','Linux environments',13,`${source}
    <div class="mw-terminal">${terminal}
      ${swap(`<div class="mw-connecting"><span class="mw-blue">ⓘ　Connecting to Dev Container (show log)</span>: Starting container</div>`,
        `<div class="mw-console">${prompt('auth-migration')} ${cursor}</div>`)}
      <div class="mw-row mw-muted mw-bottom">
        ${swap(`<div class="mw-row"><div class="mw-status">◡　Opening Remote…</div> ${branch}</div>`,`<div class="mw-row">${env}</div>`)}
        <span class="mw-end">TypeScript</span>
      </div>
    </div>`)
}

const tasks = [
  ['Remove cookie auth fallback',diff(38,71)+' · now'],
  ['web-app: switch login to auth-core v2','Working…'],
  ['Migrate api-gateway to auth-core v2','Input needed.'],
  ['billing: replace session lookups','1 check failed · '+diff(12,13)],
  ['Fix token refresh unit mismatch',diff(16,3)+' · 2 mins ago'],
  ['auth-core: publish v2.0.0','1 hr ago'],
  ['mobile-bff: rotate refresh tokens',diff(24,5)+' · 1 day ago'],
  ['Fix refresh skew in shouldRefresh',diff(9,4)+' · 1 day ago'],
  ['Sign in with auth-core v2 tokens','1 day ago']
]
function task(index) {
  const [label,detail]=tasks[index]
  return `<div class="mw-task"><span>${index===2?'◫':'•'}</span>${label}<div class="mw-muted">${detail}</div></div>`
}
function sessions() {
  return panel('sessions','Agent workspaces',16,`
    <b>Sessions</b><div class="mw-new">New Session</div>
    <div class="mw-muted mw-row">Today <span class="mw-end">6</span></div>
    ${[0,1,2,3,4,5].map(task).join('')}
    <div class="mw-muted mw-row">Yesterday <span class="mw-end">3</span></div>
    ${[6,7,8].map(task).join('')}`)
}
function agents() {
  return panel('agent','Atlas Intelligence',49,`
    <div class="mw-row mw-muted"><span>${icon('folder')} api-gateway　　　　　　　　</span>
      <span class="mw-end">${icon('workbench')}　${icon('network')}</span></div>
    <div class="mw-chat">
      <b>${icon('intelligence')} Migrate api-gateway</b>
      <div class="mw-bubble">Finish the auth-core v2 migration in api-gateway. Read session.ts and ask me before you touch RedisSessionStore.</div>
      <p><code>auth.ts</code> and <code>orders.ts</code> still read the cookie session, and production runs on <code>RedisSessionStore</code>.</p>
      <div class="mw-compose">Chat with Atlas${bar('Atlas Intelligence　 '+icon('shield')+' Review')}</div>
    </div>`) + panel('remote','Remote agent concept',16,`
      <div><div class="mw-row"><b>Sessions</b><span class="mw-end">${icon('remote')} devbox ﹀</span></div>
        ${task(1)}${task(6)}${task(2)}
        <div class="mw-host mw-after">${icon('host')}　Local Agent Host<div>${icon('remote')}　devbox　 Connected</div>${icon('plus')}　Add Remote Agent Host…</div>
      </div>
      <div><b>web-app: switch login to auth-core v2</b>
        <div class="mw-muted">${icon('remote')}　Remote session on devbox　 <span class="mw-green">●</span>　Connected</div>
        <div class="mw-bubble">Switch the web app’s login to auth-core v2 tokens.</div>
        ✓ Read　<span class="mw-blue">TS</span> login.ts<br>
        ✓ Edited　<span class="mw-blue">TS</span> login.ts　${diff(18,9)}<br>
        ✓ Edited　<span class="mw-blue">TS</span> session.ts　${diff(7,12)}<br><br>
        <span class="mw-blue">${icon('logo')}</span> Working…
      </div>`)
}

function logo() {
  return panel('art','Atlas artwork concept',50,`
    <div>${icon('photo')}　Generated image</div>
    <div class="mw-artwork">
      <div class="mw-pixels mw-before"></div>
      <div class="mw-night mw-after">
        <div class="mw-crystal">
          ${['left','center','right'].map(name=>`<img src="media/${name}.webp" alt="" loading="lazy" draggable="false">`).join('')}
        </div>
        ${icon('download')}
      </div>
    </div>
    ${swap(`<span class="mw-blue">${icon('logo')}</span> Mixing the colors`,'Here is the generated image.')}`)
}

function controls() {
  return panel('models','Intelligence providers',49,`
    <div class="mw-row mw-muted"><b class="mw-tab">${icon('intelligence')} Atlas</b> ${icon('plus')} <span class="mw-end">${icon('search')}</span></div>
    <div class="mw-provider">
      <div><b><span class="mw-blue">✓</span>　On this Mac</b><div class="mw-muted">Apple Intelligence</div></div>
      <p>Offline analysis</p><p>Local server</p><p>Cloud server</p><p>Manage providers</p>
      <div><b>Scout</b><div class="mw-muted">Read and find references</div></div>
      <p>Builder</p><p>Reviewer</p>
    </div>`) +
    panel('voice','Voice mode concept',41,`
      <div class="mw-dialog">
        <div class="mw-row"><b>Welcome to Voice Mode</b><span class="mw-end">${icon('close')}</span></div>
        <p>Choose how your agent speaks to you. Adjust <u>settings</u> or <u>how it’s written</u> any time.</p>
        ${waveform()}
        <div class="mw-voices"><span><i class="mw-after">✓</i> Birch (Default)</span><span><i class="mw-before">✓</i> Harper</span><span>Oak</span><span>Junho</span></div>
      </div>`) +
    panel('permissions','File permissions',49,`
      <div>${icon('shield')} Review changes<p>Ask before applying changes</p></div>
      <div>${icon('alert')} Read only<p>Keep project files locked</p></div>
      <div>${icon('intelligence')} Selected files<p>Work within picked files</p></div>`) +
    panel('commit','Git Studio',52,`
      <b>Source Control</b>
      <div class="mw-message">Convert shouldRefresh to seconds<br><br>
        Date.now() is in milliseconds but expiresAt is in seconds, so every token looked expired. Divide now by 1000 and add a regression test<span class="mw-after"> for the 60 second boundary.</span></div>
      <div class="mw-commitbar">✓ Commit<span>﹀</span></div>
      ﹀ Changes
      ${files('refresh.ts　 auth-core · src/tokens','M')}${files('refresh.test.ts　 auth-core · test','M')}`) +
    panel('dictate','Dictation concept',41,`
      <div class="mw-dialog"><div class="mw-row"><b>Dictation</b><span class="mw-end">${icon('close')}</span></div>
        <p>Speak and it becomes text. Adjust <u>settings</u> or <u>how it’s written</u> any time.</p>${waveform()}</div>
      <div class="mw-dialog"><div class="mw-transcript">Also add a regression test for the 60 second refresh boundary.</div>${bar('Atlas Intelligence　 '+icon('shield')+' Review')}</div>`)
}

function inspector() {
  return panel('inspector','Live UI Inspector',36,`
    <div class="mw-browser">
      <div class="mw-row">◎　Gateway　×</div>
      <div class="mw-row mw-muted">←　→　⟳　 http://localhost:51… <span>Sharing with Agent ${icon('copy')}</span>　${icon('workbench')}</div>
      <div class="mw-row mw-muted">Dimensions: ${swap('430','390')} ⇄　auto　 Scale:　50% ﹀　 ${icon('canvas-work')}　${icon('close')}</div>
      <div class="mw-device">
        <b>▣　Gateway</b>　<span>☰</span>
        <div>Every API,<br>one gateway.</div>
        <p>Routing, rate limits and tracing for every service, set up in one file.</p>
        <strong>Get started</strong><strong>Read the docs</strong>
        <pre>gateway.yaml

<span>routes:</span>
  - path: /v1/search
    upstream: http://search:8080
    rate_limit: 100
    retries: 2
    trace: true</pre>
      </div>
      <div class="mw-row"><b class="mw-blue">#</b> landing.css　×</div>
      <div class="mw-css">
        <pre class="mw-lines">${Array.from({length:14},(_,i)=>i+45).join('\n')}</pre>
        <pre class="mw-added"><b>@container</b> (max-width: <em>900px</em>) {
  .code-sample {
    position: static;
    width: <em>520px</em>;
    margin-top: <em>30px</em>;
  }
}
<b>@container</b> (max-width: <em>560px</em>) {
  .nav-links, .nav-cta { display: none }
  .menu-button { display: grid }
  .nav, .hero { padding-inline: <em>22px</em> }
  .hero-title { font-size: <em>44px</em> }
  .hero-actions { flex-direction: column }
}</pre>
      </div>
    </div>
    <div class="mw-inspectchat">
      <div class="mw-bubble">Check the landing page on smaller screens and fix what breaks.</div>
      <p>I’ll narrow the page to tablet width and then phone width and check both.</p>
      <div class="mw-muted">✓ Ran Playwright<br>✓ Captured browser screenshot<br>✓ Edited　<span class="mw-blue">#</span> landing.css　${diff(8,0)}<br>✓ Ran Playwright</div>
      ${swap(`<span class="mw-blue">${icon('logo')}</span> Working…`,`
        ✓ Edited　<span class="mw-blue">#</span> landing.css　${diff(10,0)}
        <p>The code sample hid the headline at 600px, and the page overflowed at 390px. Both are fixed in landing.css.</p>
        •　Under 900px, the code sample moves below the copy.<br>
        •　Under 560px, the links fold into a menu and the buttons stack.`)}
      <div class="mw-panel-foot">
        <div class="mw-row">›　1 file changed ${diff(18,0)}<span class="mw-end mw-status">Keep</span> Undo</div>
        <div class="mw-compose">Chat with Atlas${bar('Intelligence　Review')}</div>
      </div>
    </div>`)
}

const summary = 'Removed the legacy cookie fallback. Every request now authenticates with an auth-core v2 bearer token, and missing or invalid tokens return 401.'
function merge() {
  return panel('merge','Review and merge',53,`
    <div>
      <span class="mw-muted">›　Completed 24 steps in 1m 6s</span>
      <p>${summary}</p>
      <span class="mw-green">ⓥ</span>　7/7 tests passed (100%)
      <div class="mw-bubble"><code>/merge</code></div>
      <span class="mw-after">${icon('merge-studio')} Merged the 3 changed files into <code>main</code>.</span>
    </div>
    <div>
      <b>Changes</b><p class="mw-muted">${icon('git-studio')} Base branch: main</p>
      ${swap(files('auth.ts　src/auth',diff(12,48))+files('session.ts　src/auth',diff(20,19))+files('auth.test.ts　test',diff(6,4)),'No changed files')}
    </div>`)
}

// The edge windows are intentional. Their outer edges are clipped by the
// section on laptop screens and become visible on ultra-wide displays.
function sideWindows() {
  return panel('request','Review a multi-file change',49,`
    <div class="mw-compose">Update src/auth.ts so every request uses auth-core v2 tokens. Update the corresponding tests, then run npm test.${bar('Atlas Intelligence')}</div>`) +
    panel('debug','Step through TypeScript',51,source) +
    panel('pull','Pull request review',55,`
      <div class="mw-muted">${icon('gh')}　auth-migration / pull / 482</div>
      <b>Open the auth-core v2 migration in a pull request</b>
      <p>Review the implementation and test changes in <code>auth.test.ts</code>.</p>
      <div class="mw-bubble">Looks good. Open a draft pull request.</div>
      <div class="mw-muted">From Atlas terminal</div>
      <p>Created draft pull request <b>#482</b></p>
      <p>Every route now uses auth-core v2 bearer tokens and the old <code>sessionStore</code> stays behind a flag.</p>
      <p class="mw-green">7 checks have passed</p>`) +
    panel('review','Inspect an agent patch',54,`
      <b>Remove cookie auth fallback</b>
      <div class="mw-bubble">Remove the legacy cookie path from src/middleware/auth.ts. Use auth-core v2 tokens and cover missing tokens.</div>
      <div class="mw-muted">Completed 24 steps</div>
      <p>${summary}</p><p>♧　7/7 tests passed</p>
      <div class="mw-panel-foot">
        <div class="mw-row">${icon('copy')} 2 Files　${diff(38,71)}</div>
        <div class="mw-compose">Chat with Atlas${bar('Atlas Intelligence')}</div>
      </div>`) +
    panel('nightfall','App icon preview',50,`
      ${icon('photo')}　Generated image
      <div class="mw-sun mw-after"></div>`) +
    panel('chart','Dashboard concept',50,`
      ${icon('photo')}　Generated image
      <div class="mw-chart-art mw-after"><div></div><div><b>Requests</b><p>10,645</p>${waveform()}</div><div><b>Latency</b><p>22.5ms</p>${waveform()}</div></div>`)
}

export function mountWall(root) {
  root.innerHTML = `<div class="mx-grid mw-grid">
    ${environment()}${schedule()}${container()}${agents()}
    ${controls()}${logo()}${sessions()}${inspector()}${merge()}${sideWindows()}
  </div>`
}
