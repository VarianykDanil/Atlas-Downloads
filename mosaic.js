import {mountLanguages} from './mosaic-languages.js?v=63.2'
import {mountWall} from './mosaic-wall.js?v=63.2'
import {mountEnd} from './mosaic-end.js?v=63.2'

const page = document.documentElement
const features = document.getElementById('features')
const detail = document.getElementById('mx-detail')
const motionKey = features.querySelector('.mx-motion')
const preview = detail.querySelector('.mx-preview')
const demo = detail.querySelector('a')

mountLanguages(document.getElementById('languages'))
mountWall(document.getElementById('wall'))
mountEnd(document.getElementById('finish'))

// Follow the same preference as the glass emblem, tour and benchmark dial.
motionKey.onclick = () => document.getElementById('motion').click()
document.addEventListener('atlas-motion', () => {
  const paused = page.classList.contains('paused')
  motionKey.title = paused ? 'Enable motion' : 'Pause motion'
  motionKey.setAttribute('aria-label', motionKey.title)
  motionKey.querySelector('use').setAttribute('href', paused ? '#play' : '#pause')
  if (paused) preview.getAnimations().forEach(a=>a.cancel())
})
document.addEventListener('visibilitychange', () => page.classList.toggle('mx-idle', document.hidden))
features.querySelector('.mw-art').id = 'artwork'
const arrival = new IntersectionObserver(entries => {
  for(const {target,isIntersecting} of entries) if(isIntersecting) {
    if(page.classList.contains('motion-on')) {
      target.classList.add('mx-arrive')
      target.addEventListener('animationend', function finish(event) {
        if(event.animationName !== 'mx-arrive')return
        target.classList.remove('mx-arrive')
        target.removeEventListener('animationend',finish)
      })
    }
    arrival.unobserve(target)
  }
})
features.querySelectorAll('.mx-card').forEach(card=>arrival.observe(card))

const visibility = new IntersectionObserver(entries => {
  for(const {target,isIntersecting} of entries) target.classList.toggle('in-view',isIntersecting)
}, {rootMargin:'-108px 0px -16px 0px'})
features.querySelectorAll('.mosaic').forEach(group=>visibility.observe(group))

// The windows are illustrations. The linked demos run separately in Playground.
const descriptions = {
  'Voice mode concept':'A waveform follows the speaker in this concept. The Atlas Intelligence demo shows how to review a request and a proposed edit using text.',
  'File permissions':'Choose what an agent can read and decide which changes to apply. Try reviewing a patch with sample files.',
  'Intelligence providers':'Explore how a project could use on-device or remote models. Try the local example with a sample request.',
  'Inspect an agent patch':'Compare the proposed edits with the original files. Open the review demo to decide which changes are ready.',
  'Run a Rust test':'The terminal shows a Rust test at a time boundary. Try debugging a similar boundary in Python with Test Loop.',
  'Chart refresh requests':'A notebook plots activity from a sample log. Explore the Python tools in Language Packs.',
  'Run a TypeScript test suite':'The terminal groups passing tests by file. Choose a runtime and run a sample test in Language Packs.',
  'Editor themes':'Compare editor color schemes in this illustration. Explore how Atlas tools extend a workspace in the Extension Engine demo.',
  'Dashboard concept':'See a sample activity dashboard. Try building your own layout in the visual app builder.',
  'App icon preview':'See how an app icon looks against a dark background. Try designing an interface in the visual app builder.',
  13:'See how a workspace can open in a Linux environment. Try the related example to explore the runtime and terminal.',
  16:'Review the edits an agent proposes in a separate workspace. Choose which changes to bring back to your project.',
  19:'Follow a project from your Mac to a remote machine. Try a sample connection and inspect the remote workspace.',
  33:'Follow a selection through an edit. Open the editor example to change several matches together and undo them in one step.',
  35:'Explore a project from its files to the code that connects them. Try the visual code explorer with a sample project.',
  36:'Check how a page behaves on a small screen. Use the inspector demo to select an element and examine its styles.',
  41:'This animation shows a spoken request taking shape. Explore a text conversation in the Atlas Intelligence demo.',
  42:'See how extensions fit into a workspace. Try the extension engine or download an Atlas project tool.',
  49:'Choose the context for a request, inspect the proposed change and decide what to apply in Atlas Intelligence.',
  50:'Watch the Atlas mark come into focus. To design an interface, try arranging components in the visual app builder.',
  51:'Pause at a breakpoint, inspect values and step through the code in the debugger.',
  52:'Inspect the files that changed before you stage and commit your work. Try it on a sample branch in Git Studio.',
  53:'Compare both sides of a merge. Choose the lines to keep and check the combined file before staging it.',
  54:'Compare a new test with the original code. Review Studio lets you inspect the changes one file at a time.',
  55:'Review the files and checks behind a pull request, then preview your feedback.',
  56:'Follow a workflow from a failed test to a passing run. Compare the two commits in GitHub Actions Studio.',
  61:'Switch between language tools. The Language Packs example lets you choose a runtime and try a sample test.',
  62:'Watch the tests run and inspect the result. Try stopping on the failing line and running the test again after a fix.',
  63:'Check the branch, review the staged changes and confirm which commit passed before pushing to GitHub.'
}

function showDetail(card) {
  const {label, demo:id} = card.dataset
  const start = card.getBoundingClientRect()
  const copy = card.cloneNode(true)
  copy.querySelector('.mx-expand').remove()
  copy.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'))
  copy.removeAttribute('id')
  copy.classList.remove('mx-arrive')
  preview.replaceChildren(copy)
  const ratio = card.offsetWidth/card.offsetHeight
  preview.style.setProperty('--ratio', ratio)
  preview.style.setProperty('--art', (ratio<.8 ? 265 : 450)+'px')
  detail.querySelector('h2').textContent = label
  detail.querySelector('p span').textContent = descriptions[label] || descriptions[id] || 'Explore the related workflow in an interactive Atlas sample project.'
  demo.href = '#demo-'+id
  detail.showModal()
  detail.scrollTop = 0
  if(page.classList.contains('motion-on')) {
    const end = preview.getBoundingClientRect()
    const dx = start.left-end.left+(start.width-end.width)/2
    const dy = start.top-end.top+(start.height-end.height)/2
    preview.animate([
      {transform:'translate('+dx+'px,'+dy+'px) scale('+start.width/end.width+')'},
      {transform:'none'}
    ],{duration:390,easing:'cubic-bezier(.18,.75,.23,1)'})
  }
}
demo.onclick = e => {
  if(!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey) detail.close()
}
detail.addEventListener('click',e=>{if(e.target===detail)detail.close()})
detail.addEventListener('close',()=>{ if(!detail.open)preview.replaceChildren() })

// Exclude fully cropped edge tiles from keyboard navigation, even after resizing.
const clipping = new ResizeObserver(() => {
  for(const button of features.querySelectorAll('.mx-expand')){
    const box=button.parentElement.getBoundingClientRect()
    button.tabIndex=box.left>=innerWidth || box.right<=0 ? -1 : 0
  }
})
features.querySelectorAll('.mx-card[data-label][data-demo]').forEach(card=>{
  if(card.querySelector('button,a'))return
  card.removeAttribute('aria-hidden')
  for(const content of card.children) content.setAttribute('aria-hidden','true')
  const button=document.createElement('button')
  button.type='button'
  button.className='mx-expand'
  button.setAttribute('aria-label','Explore '+card.dataset.label)
  button.setAttribute('aria-haspopup','dialog')
  button.onclick=()=>showDetail(card)
  card.append(button)
})
clipping.observe(features)

// A public snapshot keeps the timeline usable offline or when GitHub throttles
// unauthenticated requests. Only fetch updates when the reader approaches it.
const repo='VarianykDanil/Atlas-Downloads'
const commits = [
  ["c2ee49818cf41c0cd67b29fdf786702bf7545f4a", "2026-12-31T23:43:55Z", "Bring the Atlas editor tour and 38 interactive performance results to the Noryn System Ltd project site", "VarianykDanil", 111008087],
  ["687f92253741f6057a4f1d118865311ee558dfcc", "2026-12-31T16:50:52Z", "Publish Atlas 2.0 RC 19 with GitHub Workflow, verified pushes and inline reviews", "VarianykDanil", 111008087],
  ["1134cd09f5d288ca1df15145b9e0f691fc4df69e", "2026-12-31T03:49:42Z", "Publish Atlas 2.0 RC 18 with Test Loop, coverage and multilingual member completion", "VarianykDanil", 111008087],
  ["98c5e9f153844afed7c222793fce7f2ef81c5ae9", "2026-12-31T03:19:36Z", "Publish Atlas 2.0 RC 17 with customizable language packs for TypeScript, Python and Swift", "VarianykDanil", 111008087],
  ["f517ee8ef6633ce1e8f356294a6afea929fdf863", "2026-12-31T02:43:00Z", "Publish Atlas 2.0 RC 16 with streaming project search, workspace symbols and reviewed replacements", "VarianykDanil", 111008087],
  ["2ce65b680f984d919b028347f5e57ae4c321e78d", "2026-12-31T02:07:21Z", "Publish Atlas 2.0 RC 15 with indexed project search, large logs and the Beacon Relay demo", "VarianykDanil", 111008087],
  ["cd0de71814621f5b47f78a57f575ded05cde66c1", "2026-12-31T00:27:42Z", "Publish Atlas 2.0 RC 14 with Unified Workbench and interactive Orbit Checkout demo", "VarianykDanil", 111008087],
  ["2fb5c5760c2182949cf17a2124ee9f58e8da5db6", "2026-12-30T23:39:34Z", "Publish Atlas 2.0 RC 13 with GitHub Release Studio and interactive Orbit Desktop demo", "VarianykDanil", 111008087],
  ["ae4575ec331379052d379deecf5447ed92ee94ed", "2026-12-30T23:18:51Z", "Publish Atlas 2.0 RC 12 with GitHub Actions Studio and interactive Orbit Checkout demo", "VarianykDanil", 111008087],
  ["5c388be087fd754ee1e1440e2ac2cb5ecc8a4a30", "2026-12-30T21:51:51Z", "Publish Atlas 2.0 RC 11 with Pull Request Studio and interactive Beacon Maps demo", "VarianykDanil", 111008087],
  ["5d86e2df0bdd5dc7c6652348c798585acd905428", "2026-12-30T19:46:21Z", "Publish Atlas 2.0 RC 10 with Review Studio and interactive Harbor Cart demo", "VarianykDanil", 111008087],
  ["c021535db2774e310bdfe185278e699d95990d6b", "2026-12-30T19:21:06Z", "Retry individual demo bundles once after a transient load failure", "VarianykDanil", 111008087],
]
const list = features.querySelector('.mx-track ol')
const reveal = new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries) if(isIntersecting) {
    target.classList.remove('mx-upcoming')
    reveal.unobserve(target)
  }
},{rootMargin:'0px 0px -4% 0px'})

function timeLabel(iso) {
  const min=Math.floor((Date.now()-Date.parse(iso))/60000)
  if(min<0 || min>43200)return new Date(iso).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})
  if(min<1)return 'Just now'
  const [amount,unit] = min<60 ? [min,'min'] : min<1440 ? [Math.floor(min/60),'hr'] : [Math.floor(min/1440),'day']
  return amount+' '+unit+(amount===1?'':'s')+' ago'
}
function renderHistory(rows) {
  reveal.disconnect()
  const feedback=features.querySelector('.mx-feedback')
  feedback.classList.add('mx-upcoming')
  reveal.observe(feedback)
  list.replaceChildren(...rows.map(([sha,date,message,name,userId])=>{
    const item=document.createElement('li')
    item.className='mx-upcoming'
    // All values from GitHub enter the page as plain text or validated IDs.
    item.innerHTML='<a><span class="mx-face"><svg class="icon" aria-hidden="true"><use href="#logo"/></svg></span><span><time></time><strong></strong></span></a>'
    const link=item.firstChild
    link.href='https://github.com/'+repo+'/commit/'+sha
    const time=link.querySelector('time')
    time.dateTime=date
    time.title=new Date(date).toLocaleString()
    time.textContent=timeLabel(date)
    link.querySelector('strong').textContent=name
    link.lastChild.append(' '+message.replace(/^Publish Atlas 2.0 (RC \d+) with /,'$1 · '))
    if(Number.isSafeInteger(userId)){
      const avatar=new Image(36,36)
      avatar.alt=''
      avatar.loading='lazy'
      avatar.referrerPolicy='no-referrer'
      avatar.addEventListener('error',()=>avatar.remove())
      avatar.src='https://avatars.githubusercontent.com/u/'+userId+'?s=80&v=4'
      link.firstChild.append(avatar)
    }
    reveal.observe(item)
    return item
  }))
}
renderHistory(commits)
const refresh=new IntersectionObserver(async entries=>{
  if(!entries.some(e=>e.isIntersecting))return
  refresh.disconnect()
  try {
    const response=await fetch('https://api.github.com/repos/'+repo+'/commits?per_page='+commits.length,
      {credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(5000)})
    if(!response.ok)return
    const data=await response.json()
    if(!Array.isArray(data) || data.length!==commits.length || data[0].sha===commits[0][0])return
    const updates=data.map(row=>[row.sha,row.commit.author.date,row.commit.message.split('\n')[0].slice(0,160),
      row.author?.login || 'Atlas',row.author?.id])
    if(list.matches(':focus-within') || !updates.every(([sha,date])=>/^[a-f0-9]{40}$/.test(sha)&&Number.isFinite(Date.parse(date))))return
    // A fresh commit can wrap onto another line. Preserve the position of
    // links into the closing grid when the timeline is already above them.
    const bottom=list.getBoundingClientRect().bottom
    renderHistory(updates)
    if(bottom<0) {
      const drift=list.getBoundingClientRect().bottom-bottom
      if(drift)scrollBy({top:drift,behavior:'instant'})
    }
  } catch { /* Keep the bundled public history. */ }
},{rootMargin:'800px 0px'})
refresh.observe(list)
