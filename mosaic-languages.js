// Tiny, local examples. All snippets are display text, never executed.
const refreshFiles = [
  ['refresh.py', 'Python', `import time

from .types import AccessToken

# Refresh when less than this much validity remains.
REFRESH_SKEW_SECONDS = 60


def should_refresh(token: AccessToken, now: float | None = None) -> bool:
    """Whether the token expires within REFRESH_SKEW_SECONDS of now."""
    if now is None:
        now = time.time()
    return token.expires_at - now < REFRESH_SKEW_SECONDS`],
  ['refresh.go', 'Go', `package auth

import "time"

// Rotate the token before the clock runs out.
const RefreshWindow = 60 * time.Second

func ShouldRefresh(t Token, now time.Time) bool {
    remaining := t.ExpiresAt.Sub(now)
    return remaining < RefreshWindow
}`],
  ['refresh.rs', 'Rust', `use std::time::Duration;

const REFRESH_WINDOW: Duration = Duration::from_secs(60);

pub fn should_refresh(expires: Duration, now: Duration) -> bool {
    let remaining = expires.saturating_sub(now);
    remaining < REFRESH_WINDOW
}`],
  ['Refresh.java', 'Java', `import java.time.Instant;

public class Refresh {
    private static final long WINDOW_SECONDS = 60;

    public static boolean shouldRefresh(Instant expires, Instant now) {
        return expires.isBefore(now.plusSeconds(WINDOW_SECONDS));
    }
}`]
]
// Keep the signature readable in the larger, narrower Go editor.
const goDefinition = refreshFiles[1][2].replace('(t Token, now time.Time)', '(\n    t Token, now time.Time,\n)')
const goSession = `func (s *Session) Access() (Token, error) {
    if ShouldRefresh(s.pair.Access, s.now()) {
        pair, err := s.store.Rotate(s.pair)
        if err != nil {
            return Token{}, err
        }
        s.pair = pair
    }
    return s.pair.Access, nil
}
`
const storm = `def busiest_minutes(lines: list[str], n: int = 3):
    """The n minutes with the most token refresh calls."""
    calls = Counter(line[:16] for line in lines)
    return calls.most_common(n)
`

const colors = {
  keyword:'import from if return for in is use public static final private pub try',
  declaration:'func fn let const var def class struct',
  type:'time bool float list str int AccessToken Session Token Time Counter Duration Instant long boolean error',
  constant:'None nil true false RefreshWindow',
  annotation:'u64',
  argument:'token now lines n t',
}
const names = new Map(Object.entries(colors).flatMap(([style,words])=>words.split(' ').map(word=>[word,style])))
function syntax(line) {
  const token = /(?:# |\/\/).*|""".*?"""|"[^"]*"|\b\w+!?|[(){}[\]<>&]/g
  return line.replace(token,(word,index)=>{
    if (word==='<') return '&lt;'
    if (word==='>') return '&gt;'
    if (word==='&') return '&amp;'
    const style = names.get(word)
      || (/^[#/]/.test(word) && 'comment')
      || (word.startsWith('"') && 'string')
      || (/^[\d]/.test(word) && 'number')
      || (/^[A-Z_]+$/.test(word) && 'constant')
      || (line[index+word.length]==='(' && 'function')
      || ('(){}[]'.includes(word) && 'bracket')
    return style ? `<span class="ml-${style}">${word}</span>` : word
  })
}
function lines(text,first=1,focus=0) {
  return text.split('\n').map((line,i)=>`<div class="ml-line${first+i===focus?' ml-active':''}" data-ln="${first+i}">${syntax(line)}</div>`).join('')
}
const snake = 'M7.8 1q-3.3 0-3.3 1.6V5h3.4v1H3c-2.6 0-2.6 6 0 6h1V10q0-2.4 2.6-2.4H10q1.8 0 1.8-2V3q0-2-4-2M6 2.3a.8.8 0 1 0 .1 1.6A.8.8 0 0 0 6 2.3'
const glyph = {
  py:`<svg viewBox="0 0 16 16"><path fill-rule="evenodd" d="${snake}"/><path fill-rule="evenodd" d="${snake}" transform="rotate(180 8 8)"/></svg>`,
  go:'<svg viewBox="0 0 30 16"><path d="M1 5h8M4 7h4M6 9h1" stroke="currentColor"/><path d="M17 6C16 3 10 5 10 9s6 3 6 0h-3M19 9c0-6 9-7 9-2s-9 7-9 2Z" stroke="currentColor" stroke-width="3" fill="none"/></svg>',
  rs:'Ⓡ', java:'J', ipynb:'▥', swift:'◩', json:'{}'
}
function tabs(files,selected=0) {
  const control = files.length > 1 ? 'button' : 'span'
  return `<div class="ml-tabs">${files.map((file,i)=>{
    const ext = file.split('.').pop()
    return `<${control} class="ml-tab" ${control==='button' ? `type="button" aria-pressed="${i===selected}"` : ''}><b aria-hidden="true" class="ml-icon-${ext}">${glyph[ext]}</b>${file}</${control}>`
  }).join('')}</div>`
}
function status(mode,position='') {
  return `<div class="ml-status" aria-hidden="true"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor"><circle cx="5" cy="3" r="2"/><circle cx="5" cy="13" r="2"/><circle cx="12" cy="5" r="2"/><path d="M5 5v6M12 7q0 2-7 2"/></svg> main ${mode.startsWith('Go')?'':'　⊗ 0　△ 0'}<span>${position}</span>${mode}</div>`
}
function sample(index) {
  const [,mode,body]=refreshFiles[index]
  const rows=body.split('\n')
  return lines(body,1,rows.length)+status(mode,`Ln ${rows.length}, Col ${rows.at(-1).length+1}　 Spaces: 4　 UTF-8　 LF`)
}
function languageGrid() {
  return `<div class="mx-grid ml-grid">
    <div class="ml-copy">
      <h2 id="ml-language-title">Any language</h2>
      <p>Atlas suggests methods and properties in 25 language modes. Start with a Python, Swift or TypeScript project, then connect a language server for suggestions from your own code. Choose what triggers completion and how quickly it appears.
        <a href="#completion">Learn more about programming languages</a>
      </p>
    </div>
    <div class="mx-card ml-editor ml-refresh" role="group" aria-label="Compare the same function in four languages">
      ${tabs(refreshFiles.map(([file])=>file))}
      <div class="ml-source">${sample(0)}</div>
    </div>
    <div class="mx-card ml-editor ml-rust" data-label="Run a Rust test" data-demo="62">
      ${tabs(['lib.rs'])}
      <div class="ml-source">${lines('#[test]',5)}<div class="ml-lens">▶︎ Run Test | ⚙︎ Debug</div>${lines('fn refreshes_at_60s() {\n    let now: u64 = 1_000;\n    let exp: u64 = now + 60;\n    assert!(expiring(exp, now));\n}',6,9)}</div>
      <div class="ml-test"><div><span>Terminal</span>　 〉_ test refreshes_at_60s - Task ✓</div><pre>test refreshes_at_60s ... <b>ok</b>

test result: <b>ok</b>. 1 passed; 0 failed;
0 ignored; 0 measured; 1 filtered out
; finished in 0.00s

 ⁕ Terminal will be reused by tasks,
 press any key to close it.</pre></div>
      ${status('Rust','rust-analyzer')}
    </div>
    <div class="mx-card ml-editor ml-session" role="group" aria-label="Go documentation example">
      ${tabs(['session.go','refresh.go'])}
      <div class="ml-source">${lines(goSession,20,21)}</div>
      <div class="ml-bubble">
        <code>${syntax('func ShouldRefresh(t Token, now time.Time) bool')}</code>
        <p>ShouldRefresh reports whether t expires within <em>RefreshWindow</em> of now, in which case it should be rotated before it is used.</p>
        <em><code>auth.ShouldRefresh</code> on pkg.go.dev</em>
      </div>
      ${status('Go　1.27.1ϟ','Ln 21, Col 5　 Tab Size: 4　 UTF-8　 LF　 {}')}
    </div>
    <div class="mx-card ml-editor ml-storm" role="group" aria-label="Python signature help and notebook">
      ${tabs(['refresh_storm.py','refresh_storm.ipynb'])}
      <div class="ml-source">${lines(storm,4,7)}</div>
      <div class="ml-bubble">
        <code>(<em>n: int | None = None</em>) → list[tuple[str, int]]</code>
        <p>List the n most common elements and their counts from the most common to the least. If n is None, then list all element counts.</p>
        <code>&gt;&gt;&gt; Counter('<span class="ml-string">abracadabra</span>').most_common(<span class="ml-number">3</span>)<br>[('a', 5), ('b', 2), ('r', 2)]</code>
      </div>
      ${status('Python','Ln 7, Col 31　 Spaces: 4　 UTF-8　 LF')}
    </div>
  </div>`
}
const tools = [
  ['✓','Clean Lines','Review trailing spaces','Route.swift','let route = "/auth"\nlet port = 4000\n\n// Cleaned 2 lines'],
  ['{}','JSON Lens','Format a JSON file','server.json','{\n  "port": 4000,\n  "service": {\n    "name": "api",\n    "refresh": 60\n  }\n}'],
  ['▤','Duplicate Radar','Find repeated blocks','Access.swift','// Match at line 28\nfunc refresh() {\n  token.renew()\n  notify()\n}'],
  ['Aa','Name Craft','Compare naming styles','Session.swift','// Selected name\naccessToken\n\n// Suggestions\naccess_token\nAccessToken\nACCESS_TOKEN']
]
function toolCode(index) {
  const [,,,file,body] = tools[index]
  return tabs([file])+'<div class="ml-source">'+lines(body)+'</div>'
}
function notebook() {
  return `<div class="ml-report"><strong>Refresh calls before and after the fix</strong>
    <code>${syntax('calls = refreshes_per_minute("logs/api.jsonl")')}<br>${syntax('calls.plot(title="Token refreshes")')}</code>
    <svg viewBox="0 0 400 72" role="img" aria-label="Refresh calls per minute drop after the fix">
      <path d="M36 4v50h347" stroke="#73777c" fill="none"/>
      <g fill="#b8bac0" font-size="8"><text x="12" y="12">4000</text><text x="12" y="35">2000</text><text x="27" y="54">0</text>
      ${Array.from({length:7},(_,i)=>`<text x="${28+i*57}" y="66">${i===6?'15:00':'14:'+i+'0'}</text>`).join('')}</g>
      <g class="ml-plot" stroke-width="1.5" fill="none"><path stroke="#f47177" d="M36 28l6 -4 7 11 6 -22 6 10 7 -7 6 12 6 -9 7 4 6 -7 6 6 7 4 6 -11 6 8 7 -9 6 7 6 10 7 -20 6 4 6 8 7 -5 6 9 6 -7 7 7 7 -17 7 11 7 3 6 -7 7 32"/>
      <path stroke="#4fca8d" d="M216 49l16 -3 21 3 16 -2 18 2 16 -4 17 4 31 -2 32 1"/></g>
    </svg></div>`
}
function extensionGrid() {
  return `<div class="mx-grid ml-grid ml-tools">
    <div class="ml-copy">
      <h2>Any extension</h2>
      <p>Choose a bundled Atlas tool or build your own with JavaScript. You decide which files each tool can read.
        <a href="#demo-42">Try the Atlas Extension Engine</a>
      </p>
    </div>
    <div class="mx-card ml-editor ml-recommend" data-label="Review Trailhead diagnostics" data-demo="42">
      ${tabs(['Route.swift'])}
      <div class="ml-source">${lines('import Foundation\n\nstruct Route {\n    let path: String\n    // TODO: Refresh before expiry\n    // FIXME: Use seconds here\n}',1,5)}</div>
      <div class="ml-notice">Trailhead found two markers in <b>Route.swift</b>.<br><span>Review diagnostics</span></div>
      ${status('Swift','Ln 5, Col 5　 Spaces: 4　 UTF-8　 LF')}
    </div>
    <div class="mx-card ml-editor ml-gallery" role="group" aria-label="Preview a bundled Atlas extension">
      <div class="ml-list"><b>Extensions · Gallery</b><div>Project tools</div>
        ${tools.map(([icon,title,label],i)=>`<button type="button" aria-pressed="${i===1}"><b aria-hidden="true">${icon}</b><strong>${title}</strong>${label}<small>Atlas　 ✓ Bundled</small></button>`).join('')}
      </div>
      <div class="ml-tool-code">${toolCode(1)}</div>
      ${status('Atlas','Extension Engine')}
    </div>
    <div class="mx-card ml-editor ml-addons" data-label="Manage extensions" data-demo="42">
      <b>Extensions</b><div>Active in this project</div>
      ${tools.slice(0,3).map(([icon,title,label])=>`<div class="ml-addon"><b>${icon}</b><strong>${title}</strong>${label}<small>Atlas　　　 ✓ Enabled</small></div>`).join('')}
    </div>
    <div class="mx-card ml-editor ml-notebook" data-label="Chart refresh requests" data-demo="61">${tabs(['refresh_storm.ipynb'])}${notebook()}</div>
    <div class="mx-card ml-editor ml-vitest" data-label="Run a TypeScript test suite" data-demo="61">
      <div>Problems　 Output　 Debug Console　 <span>Terminal</span>　 Ports <b>〉_ vitest</b></div>
      <pre>auth-core % npx vitest run

<mark> RUN </mark> v3.2.7  ~/Code/auth-migration/auth-core

  <b>✓</b> test/issue.test.ts (4 tests) <b>3ms</b>
  <b>✓</b> test/verify.test.ts (4 tests) <b>3ms</b>
  <b>✓</b> test/refresh.test.ts (5 tests) <b>5ms</b>

  Test Files  <b>3 passed</b> (3)
       Tests  <b>13 passed</b> (13)

auth-core % ▋</pre>
    </div>
  </div>`
}

// Buttons keep focus when changing a preview. Manual choices take priority
// over the automatic language rotation until the page is reloaded.
function choose(panel,render) {
  const buttons = [...panel.querySelectorAll('button')]
  function select(index) {
    buttons.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===index)))
    render(index)
  }
  buttons.forEach((btn,i)=>btn.onclick=()=>{
    panel.classList.add('ml-manual')
    select(i)
  })
  return select
}
export function mountLanguages(root) {
  root.innerHTML=languageGrid()+extensionGrid()
  root.setAttribute('aria-labelledby','ml-language-title')
  const refresh=root.querySelector('.ml-refresh')
  const rotate=choose(refresh,i=>refresh.querySelector('.ml-source').innerHTML=sample(i))
  let current=0
  refresh.querySelector('.ml-tabs').addEventListener('animationiteration',()=>{
    if (!refresh.matches('.ml-manual,:hover,:focus-within')) rotate(++current%refreshFiles.length)
  })
  const go=root.querySelector('.ml-session')
  choose(go,i=>{
    go.querySelector('.ml-source').innerHTML=i ? lines(goDefinition,1,11) : lines(goSession,20,21)
    go.querySelector('.ml-bubble').hidden=!!i
    go.querySelector('.ml-status span').textContent=`Ln ${i?11:21}, Col 5　 Tab Size: 4　 UTF-8　 LF　 {}`
  })
  const python=root.querySelector('.ml-storm')
  choose(python,i=>{
    python.querySelector('.ml-source').innerHTML=i ? notebook() : lines(storm,4,7)
    python.querySelector('.ml-bubble').hidden=!!i
    python.querySelector('.ml-status').hidden=!!i
  })
  const gallery=root.querySelector('.ml-gallery')
  choose(gallery,i=>gallery.querySelector('.ml-tool-code').innerHTML=toolCode(i))
}
