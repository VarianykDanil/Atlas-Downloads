import {tile,icon} from './mosaic-screens.js?v=63.4'

const actions = `<div class="me-cta">
  <h2 id="me-title">${icon('next')}<span>Happy coding!</span></h2>
  <p>It’s time to put <a class="me-privacy" href="#privacy">privacy first</a>.<br>Edit, search and review offline with Atlas IDE.</p>
  <div class="me-links">
    <div class="me-split">
      <a href="#installation" data-download>${icon('download')}Download Atlas</a>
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
    ${tile('me-themes', ['Home',1.7,96,39])}
    ${tile('me-tests', ['TestLoop',2.35,0,5])}
    ${tile('me-chat', ['Intelligence',1.61,55,24], ['Fix',1.23,55,9])}
    ${tile('me-refactor', ['TimeTravel',1.12,38,0])}
    ${tile('me-terminal', ['ActionsStudio',1.26,98,16])}
    ${tile('me-diff', ['ReviewStudio',1.22,34,24])}
    ${tile('me-browser', ['Canvas',1.19,98,34])}
    ${actions}
    ${tile('me-environments', ['Infrastructure',1.31,0,1])}
    ${tile('me-continuation', ['API',1.12,3,3])}
    ${tile('me-pull', ['PullStudio',1.39,74,17], ['InlineReview',1.39,74,17])}
    <div class="me-side">${tile('me-explorer', ['GitStudio',1.94,0,12])}</div>
    <div class="me-left">
      ${tile('me-config', ['Dispatch'])}
      ${tile('me-tests', ['Layouts'])}
      ${tile('me-snippet', ['Summit',1.54,60,29])}
    </div>
    <div class="me-right">
      ${tile('me-snippet', ['Debugger',1.62,32,11], ['Compare',1.62,32,11])}
      ${tile('me-terminal', ['ReleaseStudio',1.36,34,43])}
      ${tile('me-explorer', ['MemberCompletion',2.5,0,12])}
      ${tile('me-config', ['ProjectSearch',1.4,0,5])}
    </div>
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
