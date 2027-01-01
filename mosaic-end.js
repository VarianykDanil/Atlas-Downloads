// Each illustrated window is paired with its interactive Atlas example.
const icon = name => `<svg class="icon" aria-hidden="true"><use href="#${name}"/></svg>`
const examples = {
  themes: ['Editor themes', '42'], tests: ['Test explorer', '62'], chat: ['Atlas Intelligence', '49'],
  refactor: ['Refactor a function', '33'], terminal: ['Run tests', '62'], diff: ['Review a test change', '54'],
  browser: ['Inspect a web app', '36'], explorer: ['Project explorer', '35'],
  environments: ['Remote environments', '19'], continuation: ['Code completion', '61'],
  pull: ['Pull request checks', '63']
}
const panel = (name, html) => {
  const info = examples[name]
  const demo = info ? `data-label="${info[0]}" data-demo="${info[1]}"` : 'aria-hidden="true"'
  return `<div ${demo} class="mx-card me-${name}">${html}</div>`
}

function code(source, first) {
  const colors = /('[^']*'|\/\/.*|\b(?:const|function|export|let|return|try|finally|await)\b|\b(?:Date|AccessToken)\b|\b\d+\b|[\w$]+(?=\()|\b(?:pair|clock|now|token|NOW|skew)\b|[(){}])/g
  return source.split('\n').map((line, i) => {
    const row = i + first
    const content = line.replace(colors, token => {
      const color = token[0] === "'" ? 'string' : token.startsWith('//') ? 'muted'
        : /^(const|function|export|let|return)$/.test(token) ? 'kw'
        : /^(try|finally|await)$/.test(token) ? 'flow' : /^(Date|AccessToken)$/.test(token) ? 'type'
        : /^(pair|clock|now|token|NOW|skew)$/.test(token) ? 'var'
        : /^\d/.test(token) ? 'num' : /^[(){}]$/.test(token) ? 'paren' : 'fn'
      return `<span class="me-${color}">${token}</span>`
    })
    return `<div data-ln="${row}"><span>${content}</span></div>`
  }).join('')
}

const testCode = `    it('keeps a token that still has fourteen minutes', () => {
        const pair = issueTokenPair({ sub: 'user_42', scope: [] });
        expect(shouldRefresh(pair.access, NOW + 60)).toBe(false);
    });

    it('uses the millisecond clock to refresh only below sixty seconds', () => {
        const pair = issueTokenPair({ sub: 'user_42', scope: [] });
        const clock = vi.spyOn(Date, 'now');
        try {
            clock.mockReturnValue((pair.access.expiresAt - 60) * 1000);
            expect(shouldRefresh(pair.access)).toBe(false);
            clock.mockReturnValue((pair.access.expiresAt - 59) * 1000);
            expect(shouldRefresh(pair.access)).toBe(true);
        } finally {
            clock.mockRestore();
        }
    });
});

describe('rotateRefreshToken', () => {`
const testTabs = '<div class="me-tabs"><span>refresh.ts</span><span>refresh.test.ts ・</span></div>'
const minimap = `<svg class="me-map" viewBox="0 0 80 84">
  <path stroke="#795991" d="M10 5h57M10 9h61M10 13h56M10 17h8M7 80h32"/>
  <path stroke="#569b72" d="M10 25h60M12 29h60M12 33h34M12 37h8M15 41h54M15 45h54M15 49h54M15 53h54M12 57h18M15 61h20M12 65h2M9 69h2M6 73h2"/>
</svg>`

function editor() {
  return panel('diff', `${testTabs}<div class="me-code">${code(testCode, 21)}</div>${minimap}
    <div class="me-changes"><strong>Keep</strong> Undo <span>2 of 3　↑　↓</span></div>`)
}

function browser() {
  return panel('browser', `
    <div class="me-tabs"><span>◎　localhost:3000　╳</span></div>
    <div class="me-url">←　→　⟳ <div>http://localhost:3000/ <span>Sharing with Agent ⧉</span></div></div>
    <div class="me-site">
      <div class="me-login">
        <svg viewBox="0 0 10 12">
          <path class="me-shackle" fill="#98a3af" d="M3 0h4v1h1v3H7V1H3v3H2V1h1z"/>
          <path fill="#5b6571" d="M0 4h10v8H0z"/>
          <path fill="#c8d2db" d="M1 5h8v6H1z"/>
          <path fill="#98a3af" d="M1 10h8v1H1z"/>
          <path fill="#1a1b1d" d="M4 6h2v3H5V8H4z"/>
        </svg>
        <div class="me-submit"></div>
      </div>
      <div class="me-pointer">
        <svg viewBox="0 0 18 22"><path fill="white" stroke="#111" stroke-width="1.5" d="M2 2v17l4-4 3 6 4-2-3-6h6z"/></svg>
        <span>${icon('logo')}</span>
      </div>
    </div>`)
}

const terminal = panel('terminal', `
  <div><span>Problems</span> Output <span>Debug Console</span> <strong>Terminal</strong> Ports <span>☷　vitest</span></div>
  <pre>auth-core % npx vitest run

<mark> RUN </mark> <span>v3.2.7</span> <small>/Users/dev/Code/auth-migration/auth-core</small>

 <i>✓</i> test/issue.test.ts <small>(4 tests)</small> <i>3ms</i>
 <i>✓</i> test/verify.test.ts <small>(4 tests)</small> <i>3ms</i>
 <i>✓</i> test/refresh.test.ts <small>(5 tests)</small> <i>5ms</i>

 <small>Test Files</small>  <i>3 passed</i> <small>(3)</small>
      <small>Tests</small>  <i>13 passed</i> <small>(13)</small>

auth-core % <b></b></pre>`)

function tree(lines) {
  return lines.map(([label, level, state]) =>
    `<div class="me-row ${state || ''}" style="padding-left:${2 + 2.8 * level}%">${label}</div>`
  ).join('')
}

const explorer = panel('explorer', `<strong>Explorer</strong>${tree([
  ['﹀　<b>auth-migration (Workspace)</b>', 0],
  ['﹀　auth-core', 1], ['﹀　src', 2], ['﹀　tokens', 3],
  ['<small>TS</small>　refresh.ts <b>M</b>', 4, 'me-current'],
  ['〉　api-gateway', 1], ['〉　web-app', 1], ['〉　mobile-bff', 1], ['〉　billing', 1]
])}`)
const tests = panel('tests', `<strong>Testing</strong>${tree([
  ['﹀　◌　auth-core', 0], ['﹀　◌　test', 1], ['〉　◌　issue.test.ts', 2],
  ['﹀　◌　refresh.test.ts', 2], ['◌　refreshes a token that has already expired', 4],
  ['◌　keeps a token that still has fourteen minutes', 4],
  ['◌　refreshes at the 60 second boundary', 4, 'me-current'],
  ['◌　revokes the presented token and its pair', 4], ['〉　◌　verify.test.ts', 2]
])}`)

const themes = panel('themes', [
  ['A', 'Atlas Midnight', 'A low contrast editor theme', 'Noryn System'],
  [icon('gh'), 'GitHub Theme', 'GitHub theme for the editor', 'GitHub'],
  ['⚛', 'One Dark Pro', "Atom’s iconic One Dark theme for…", 'binaryify'],
  ['☾', 'Dracula Theme Official', 'The official Dracula Theme, a dark…', 'Dracula Theme']
].map(([badge, name, desc, author]) => `
  <div>
    <span>${badge}</span>
    <div><b>${name}</b>${desc}<small>${author}<i>✓ Installed　⚙</i></small></div>
  </div>`).join(''))

const prompt = `<div class="me-prompt">Chat with Atlas
  <div>＋　${icon('intelligence')} Atlas Intelligence　 ${icon('code')} Agent <span>♩　ııIı　 ↑</span></div>
</div>`
const chat = panel('chat', `<span>Tokens never refresh. Find out why and fix it.</span>
  <div>Thinking ﹀</div>${prompt}`)
const refactor = panel('refactor', `
  <div class="me-code">${code(`export async function authenticate(req, res) {
    const sid = sessionIdFrom(req);
    const session = sid ? await legacySessionStore.get(sid) : undefined;
    if (!session) {
        return res.json({ error: 'unauthenticated' });
    }
    await renew(session.id);
    return { user: session.id, scope: session.roles };
}`, 30)}</div>
  <div class="me-menu">Extract<div>⚿　Extract to inner function in function 'authenticate'</div>
  <div>⚿　Extract to function in module scope</div>Move<div>⚿　Move to a new file</div><div>⚿　Move to file</div></div>`)
const environments = panel('environments', `
  <div>▢　api-gateway　　　　　　　　　　　　 　　 　　　　◫　◧　♧</div>
  <div class="me-menu">　Dev Tunnels
    <div>Access workspaces and agents on this machine from Atlas.</div>
    <div>✓ GitHub Environments <span>Preview</span><br><small>Access agents on this machine from Atlas or GitHub.</small></div>
  </div>
  <div>auth.ts and orders.ts still read the cookie session, and production runs on RedisSessionStore.</div>
  ${prompt}`)
const continuation = panel('continuation', `${testTabs}
  <div class="me-code">${code(testCode.split('\n').slice(5, 11).concat(['        } finally {', '            clock.mockRestore();', '        }','    });']).join('\n'), 26)}</div>${minimap}`)
const pull = panel('pull', `
  <div>Opened a pull request from <code>agents/remove-legacy-cookie-fallback-auth</code>.</div>
  <div>⚠　2 out of 7 checks failed <b>Fix Checks</b></div>${prompt}`)

function edgePanels() {
  const config = panel('config', `<div>
    <strong>Extensions</strong>
    <p>Terraform Tools　　 ⬇ 1.7M</p>Terraform configuration language<span>Install</span>
    <p>HashiCorp Terraform</p>Syntax highlighting and autocomplete<span>✓ Installed　⚙</span>
    <p>Terraform Snippets　　 ⬇ 63K</p>Terraform language support<span>Install</span>
  </div><div class="me-code">${code(`variable "port" {
  type    = number
  default = 4000
}

module "api_gateway" {
  source = "./services"
  name   = "api-gateway"
  port   = var.port
}`, 1)}</div><div>Plain Text</div>`)
  const sideCode = panel('snippet', `${testTabs}<div class="me-code">${code(`// Refresh when less than this much validity remains.
export const REFRESH_SKEW_SECONDS = 60;

// Decide whether an access token is close enough
// to expiry to round and rotate it before using it.
export function shouldRefresh(token: AccessToken) {
    const remaining = token.expiresAt - Date.now() / 1000;
    return remaining &lt; REFRESH_SKEW_SECONDS;
}`, 5)}</div>`)
  const bleed = `<div class="me-left">${config}${tests}${sideCode}</div>
    <div class="me-right">${sideCode}${terminal}${explorer}${config}</div>`
  return bleed.replace(/data-label="[^"]+" data-demo="[^"]+"/g, 'aria-hidden="true"')
}

const actions = `<div class="me-cta">
  <h2 id="me-title">Happy coding!</h2>
  <div class="me-links">
    <div class="me-split">
      <a href="#installation" data-download>${icon('apple')}Download for Mac</a>
      <button type="button" aria-expanded="false" aria-label="More download options" aria-controls="me-options">${icon('next')}</button>
      <div id="me-options" hidden>
        <a href="#installation">Installation guide</a>
        <a href="#verify">Verify the download</a>
        <a href="https://github.com/VarianykDanil/Atlas-Downloads/releases">All releases ${icon('external')}</a>
      </div>
    </div>
    <a href="#playground">Try Atlas ${icon('arrow')}</a>
  </div>
</div>`

export function mountEnd(root) {
  root.setAttribute('aria-labelledby', 'me-title')
  root.innerHTML = `<div class="mx-grid me-grid">
    ${themes}${tests}${chat}${refactor}
    ${terminal}${editor()}${browser()}${actions}
    ${environments}${continuation}${pull}${edgePanels()}
    <div class="me-side">${explorer}</div>
  </div>`

  const split = root.querySelector('.me-split')
  const button = split.querySelector('button')
  const options = split.querySelector('#me-options')
  function expand(open) {
    button.setAttribute('aria-expanded', String(open))
    options.hidden = !open
  }
  button.addEventListener('click', () => expand(options.hidden))
  // WebKit can leave focus on the page after a pointer click.
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !options.hidden) {
      expand(false)
      button.focus()
    } else if (e.key === 'ArrowDown' && e.target === button) {
      e.preventDefault()
      expand(true)
      options.querySelector('a').focus()
    }
  })
  split.addEventListener('focusout', e => {
    if (e.relatedTarget && !split.contains(e.relatedTarget)) expand(false)
  })
  document.addEventListener('click', e => {
    if (options.hidden || button.contains(e.target)) return
    if (e.target.closest('a[href="#verify"]')) {
      const verify = document.getElementById('verify')
      if (verify) verify.open = true
    }
    expand(false)
  })
}
