import {screens, loadScreen} from './mosaic-screens.js?v=63.4'
import {tour,languages} from './tour.js?v=63.4'
import {crystal} from './crystal.js?v=33.1.2'
import {startPlayground} from './playground.js?v=63.0'

const one = selector => document.querySelector(selector)
const all = selector => [...document.querySelectorAll(selector)]
const icon = name => '<svg class="icon" aria-hidden="true"><use href="#'+name+'"/></svg>'
const root = document.documentElement
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const motion = {paused:reduce.matches}
let toastTimeout
function toast(message) {
  const pop=one('#toast')
  clearTimeout(toastTimeout)
  pop.textContent=message
  pop.classList.add('show')
  toastTimeout=setTimeout(()=>pop.classList.remove('show'),2300)
}

const mast=one('.top'),motionKey=one('#motion')
function setMotion(paused){
  motion.paused=paused
  root.classList.toggle('paused',paused)
  root.classList.toggle('motion-on',!paused)
  motionKey.innerHTML=icon(paused?'play':'pause')
  motionKey.title=paused?'Enable motion':'Pause motion'
  motionKey.setAttribute('aria-label',motionKey.title)
  document.dispatchEvent(new Event('atlas-motion'))
}
let userPaused=false
motionKey.onclick=()=>{
  userPaused=!motion.paused
  setMotion(userPaused)
  try{localStorage.setItem('atlas-web-motion',motion.paused?'pause':'play')}catch{}
}
try{userPaused=localStorage.getItem('atlas-web-motion')==='pause'}catch{}
setMotion(userPaused || reduce.matches)
reduce.addEventListener('change',()=>setMotion(userPaused || reduce.matches))
// The wall uses the hero's three cached prisms, with its own pointer plane.
const heroCrystal=one('.hero .sculpture')
crystal(heroCrystal,motion)
const artwork=one('#artwork')
if(artwork){
  const mark=artwork.querySelector('.sculpture')
  mark.replaceChildren(...[...heroCrystal.children].map(piece=>piece.cloneNode(true)))
  crystal(mark,motion)
  const syncMark=()=>{
    artwork.disabled=motion.paused
    artwork.setAttribute('aria-label',motion.paused?'Atlas crystal logo':'Replay the Atlas crystal animation')
  }
  syncMark()
  document.addEventListener('atlas-motion',syncMark)
  artwork.addEventListener('click',()=>{
    for(const animation of mark.getAnimations({subtree:true})){
      if(animation.animationName==='mw-assemble'){
        animation.currentTime=0
        animation.play()
      }
    }
  })
}

// Browser-managed crossings instead of measuring and tilting the page on scroll.
if('IntersectionObserver' in window){
  new IntersectionObserver(entries=>mast.classList.toggle('solid',!entries.at(-1).isIntersecting))
    .observe(one('.top-marker'))
  const links=all('#navigation a')
  const sections=links.map(link=>link.hash==='#overview'?one('.hero'):one(link.hash))
  // Only keep sections intersecting the top band. A jump past an entire
  // section may produce no crossing event for it.
  const inBand=new Set()
  let observer
  function observeSections(){
    observer?.disconnect()
    inBand.clear()
    const line=Math.max(110,Math.round(innerHeight*.27))
    observer=new IntersectionObserver(entries=>{
      for(const e of entries){
        if(e.isIntersecting)inBand.add(e.target)
        else inBand.delete(e.target)
      }
      // Below FAQ the installation footer has no dedicated navigation link.
      const current=inBand.size?sections.findLastIndex(s=>inBand.has(s)):-1
      links.forEach((link,i)=>{
        if(i===current)link.setAttribute('aria-current','location')
        else link.removeAttribute('aria-current')
      })
    },{rootMargin:'0px 0px -'+Math.max(0,innerHeight-line)+'px 0px'})
    sections.forEach(section=>observer.observe(section))
  }
  observeSections()
  window.addEventListener('resize',observeSections)
}else mast.classList.add('solid')

const menu=one('#nav-toggle')
function navigation(open){
  mast.classList.toggle('open',open)
  menu.setAttribute('aria-expanded',String(open))
  menu.innerHTML=icon(open?'close':'menu')
}
menu.onclick=()=>navigation(!mast.classList.contains('open'))
document.addEventListener('click',e=>{
  if(mast.classList.contains('open')&&!e.composedPath().includes(menu))navigation(false)
})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&mast.classList.contains('open')){navigation(false);menu.focus()}
})
// The visible platform cards also work without JavaScript. Only a link click
// starts a transfer. The OS hint preselects an option in the dialog.
const systems=all('[data-system]')
function selectSystem(name){
  const card=one('[data-os="'+name+'"]')
  for(const button of systems)button.setAttribute('aria-pressed',String(button.dataset.system===name))
  const info=['.need','.how','.warning'].map(selector=>card.querySelector(selector).cloneNode(true))
  info[2].classList.add('caution')
  one('#download-info').replaceChildren(...info)
  const link=card.querySelector('.cta')
  one('#get-file').href=link.href
  one('#get-file span').textContent='Download '+link.textContent
}
for(const button of systems)button.onclick=()=>selectSystem(button.dataset.system)
const platform=navigator.userAgentData?.platform||navigator.platform
const desktop=/^win/i.test(platform)?'win':/^linux/i.test(platform)?'linux':'mac'
selectSystem(desktop)
document.addEventListener('click',e=>{
  const link=e.target.closest('[data-download]')
  if(!link||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||!one('#get').showModal)return
  e.preventDefault()
  one('#get').showModal()
})
for(const b of all('[data-close]'))b.onclick=()=>b.closest('dialog').close()
for(const dialog of all('dialog')){
  dialog.addEventListener('click',e=>{
    const r=dialog.getBoundingClientRect()
    if(e.target===dialog && (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close()
  })
}
one('#check-link').onclick=()=>{
  one('#verify').open=true
  one('#get').close()
  requestAnimationFrame(()=>one('#verify').scrollIntoView({block:'center'}))
}

// Native captures, paired with the interactive examples below.
const photos=[
  ['Editor','Summit','code','33','One edit. Seven places.','Select matching words in Summit, type once and undo the entire change in a single step.','Seven selections in Summit with IDE Core tools open'],
  ['GitHub Workflow','GitWorkflow','github-workflow','63','Which commit passed?','Review the staged shipping fix, check the commit and confirm the branch before pushing.','Atlas GitHub Workflow with the Parcels shipping example'],
  ['Line comments','InlineReview','pull-studio','63','Point to the exact line.','Leave a question beside a change in Beacon Maps. Preview your comments together before posting a review.','A review draft beside an added line in Pull Request Studio'],
  ['Test Loop','TestLoop','test-loop','62','Why did this test fail?','Pause a Python unittest at a breakpoint, inspect its variables and run the same test after your edit.','Test Loop in the native Atlas editor'],
  ['Languages','LanguagePacks','language-packs','61','Which tools does this project use?','Check the runtime, choose a server and run a sample test for TypeScript, React, Python or Swift.','Atlas Language Packs on Mac'],
  ['Replace','ProjectEngine','project-engine','60','Choose the changes to keep.','Check the code before and after each replacement. Apply selected matches to unsaved buffers and undo the batch together.','Atlas reviewing selected replacements across project files'],
  ['Symbols','ProjectSymbols','code','60','Where is this defined?','Look for a declaration across your workspace, preview the surrounding code and jump to its source.','Workspace symbols in the Atlas project search panel'],
  ['Large files','LargeViewer','performance-editor','59','Find the line that matters.','Jump by byte or line, scan a log page by page and change how much text you see at once.','Atlas read-only viewer for a large text file on Mac'],
  ['Workbench','Workbench','workbench','58','Keep the failure in view.','Dock a log beside your editor and follow a failed check to its source. Change layouts without losing your draft.','Atlas Unified Workbench with the source editor and docked tools'],
  ['Releases','ReleaseStudio','release-studio','57','Does this build match?','Check a download for Orbit Desktop, inspect the changes between tags and prepare your next release.','GitHub Release Studio showing downloads for Orbit Desktop'],
  ['Actions','ActionsStudio','actions-studio','56','Why did checkout fail?','Open the failed test at the £50 shipping threshold. Retry the same commit, then compare it with the fix.','GitHub Actions Studio investigating a failed test in Orbit Checkout'],
  ['Pull requests','PullStudio','pull-studio','55','Is this route ready to ship?','Find the missing stop, inspect the failing check and preview your feedback on a GitHub pull request.','Pull Request Studio showing a route change in Beacon Maps'],
  ['Review Studio','ReviewStudio','review-studio','54','Does £50 qualify?','Inspect the free shipping rule, flag the edge case and review each file before deciding whether to approve.','Review Studio comparing the shipping rule across two branches in Harbor Cart'],
  ['Merge Studio','MergeStudio','merge-studio','53','Which lines should stay?','Keep the weekday delivery time and the shorter weekend digest. See the combined file before staging it.','Merge Studio comparing the main and weekend versions of a Python function in Aurora Mail'],
  ['Git Studio','GitStudio','git-studio','52','What changed in the merge?','Compare both parents, trace the night fee to its author and stage only the airport fare.','Git Studio showing the Firefly branch graph, merge parents and Python diff'],
  ['Project Map','Constellation','network','25','See what a change touches.','Follow the imports of a Python module, find its callers and spot a cycle before a refactor.','Constellation module graph and import cycle'],
  ['Database','Shop','db','db','From an order to its customer.','Select a foreign key in the SQLite map to see related rows and how the tables connect.','Foreign keys between orders, products and customers in Shop'],
  ['Experiments','Relay','fork','17','Keep competing fixes separate.','Start with a single snapshot. Compare the results from isolated attempts and review the patch you want to keep.','Relay comparing three attempts from the same snapshot'],
  ['Performance','Ember','speed','27','Zoom in on slow code.','Explore an Ember CPU profile. Select a frame to see where the program spends its time.','Ember CPU flame graph with a selected frame'],
  ['Trace Studio','Harbor','trace','28','Follow a request across services.','Open the Harbor waterfall and compare overlapping work across the gateway, fleet and ledger.','Harbor trace with nested service spans'],
  ['Live Monitor','Replay','pulse','32','Catch the latency spike.','Replay Tidepool’s incident. Watch the alert arrive and follow the slow request into its trace.','Tidepool latency rising to 675 milliseconds']
]
// Reuse the same screenshots and demo destinations in the gallery. Keep the
// existing chapter order and six older JPEG captures available to readers.
const shown=new Set(photos.map(row=>row[1]))
for (const [file,[name,id,text]] of Object.entries(screens)) {
  if (!shown.has(file)) photos.push([name,file,'zoom',String(id),name,text,'Atlas for Mac — '+name])
}
let slide=0
const capture=one('#capture'),lightbox=one('#image-modal')
function choose(n){
  slide=(n+photos.length)%photos.length
  const [label,file,,id,title,description,alt]=photos[slide]
  const source=file in screens?'./'+file+'.png':'./media/'+file+'.jpg'
  capture.classList.remove('changing')
  capture.onerror=null
  capture.alt=alt
  const small='./media/tour-small.webp 990w, ./media/tour.webp 2200w'
  if(slide===0){
    if(!capture.hasAttribute('srcset')){
      capture.srcset=small
      capture.src='./media/tour.webp'
    }
  }else{
    capture.loading='eager'
    capture.removeAttribute('srcset')
    if(file in screens)loadScreen(capture,file)
    else capture.src=source
    const current=slide
    capture.decode().then(()=>{if(slide===current)capture.classList.add('changing')}).catch(()=>{})
  }
  one('.lamps').hidden=slide!==0
  one('#story-title').textContent=title
  one('#story-detail').textContent=description
  one('#story-try').href='#demo-'+id
  one('#story-try').innerHTML=(slide===0?'Try the editor':'Try this demo')+icon('arrow')
  all('#scenes button').forEach((b,k)=>b.setAttribute('aria-pressed',String(k===slide)))
  const active=all('#scenes button')[slide]
  const strip=one('#scenes')
  if(active.offsetLeft<strip.scrollLeft || active.offsetLeft+active.offsetWidth>strip.scrollLeft+strip.clientWidth)
    strip.scrollTo({left:active.offsetLeft+(active.offsetWidth-strip.clientWidth)/2,behavior:motion.paused?'instant':'smooth'})
  if(lightbox.open){
    one('#detail-image').src=source
    one('#detail-image').alt=alt
    one('#image-name').textContent=label
    one('#original').href=source
  }
}
photos.forEach(([label,,symbol],index)=>{
  const b=document.createElement('button')
  b.innerHTML=icon(symbol)+label
  b.addEventListener('click',()=>choose(index))
  one('#scenes').append(b)
})
one('#gallery-prev').onclick=()=>choose(slide-1)
one('#gallery-next').onclick=()=>choose(slide+1)
one('#expand').onclick=()=>{lightbox.showModal();choose(slide)}
one('#next-img').onclick=()=>choose(slide+1)
one('#prev-img').onclick=()=>choose(slide-1)
function moveSlide(e){
  if(!['ArrowRight','ArrowLeft'].includes(e.key))return
  e.preventDefault()
  choose(slide+(e.key==='ArrowRight'?1:-1))
  if(!lightbox.open)all('#scenes button')[slide].focus()
}
lightbox.addEventListener('keydown',moveSlide)
one('#scenes').addEventListener('keydown',moveSlide)
let startX=0,startY=0
for(const container of [one('#expand'),one('#original')]){
  container.addEventListener('touchstart',e=>{
    startX=e.touches[0].clientX;startY=e.touches[0].clientY
  },{passive:true})
  container.addEventListener('touchend',e=>{
    const dx=e.changedTouches[0].clientX-startX,dy=e.changedTouches[0].clientY-startY
    if(Math.abs(dx)>54 && Math.abs(dx)>Math.abs(dy)*2)choose(slide+(dx<0?1:-1))
  },{passive:true})
}
choose(0)

startPlayground({one,all,icon,toast})
// A direct demo link can move the page before the first observer delivery.
if(location.hash.startsWith('#demo-') && window.scrollY>30)mast.classList.add('solid')

// Keep all answers in the document for search engines and non-scripted visits.
const answers=all('#faq details')
const query=one('#faq-search')
const more=document.createElement('button')
more.className='textlink'
const none=document.createElement('p')
none.textContent='No matching questions. Try a different search.'
one('.questions').append(none,more)
const initialQuestionCount=10
let expanded=false
function questions(){
  const term=query.value.trim().toLowerCase()
  let count=0
  for(const answer of answers){
    const match=!term || answer.textContent.toLowerCase().includes(term)
    answer.hidden=!match || (!term && !expanded && count>=initialQuestionCount)
    if(match)count++
  }
  none.hidden=!!count
  more.hidden=!!term
  more.setAttribute('aria-expanded',String(expanded))
  more.textContent=expanded?'Show fewer questions':'Show all '+count+' questions'
}
query.closest('label').hidden=false
query.oninput=questions
more.onclick=()=>{
  expanded=!expanded
  questions()
  if(!expanded)one('#faq').scrollIntoView()
}
questions()

// A filtered FAQ can hide the target. Restore it before the browser jumps.
function revealQuestion(answer) {
  if(answer.hidden){
    query.value=''
    if(answers.indexOf(answer)>=initialQuestionCount)expanded=true
    questions()
  }
  answer.open=true
}
one('.me-privacy')?.addEventListener('click',()=>revealQuestion(one('#privacy')))
function questionLink(){
  if(!['#privacy','#portable-workspace','#safe-editing','#task-profiles','#desktop-features','#language-intelligence','#test-at-cursor','#git-desk','#extensions','#live-share'].includes(location.hash))return
  const answer=one(location.hash)
  revealQuestion(answer)
  // Long answers should start below the fixed header on smaller screens.
  answer.scrollIntoView({block:answer.offsetHeight + mast.offsetHeight > innerHeight ? 'start' : 'center'})
}
window.addEventListener('hashchange',questionLink)
// Page restoration can reuse the offset of a previously expanded answer.
window.addEventListener('pageshow',()=>requestAnimationFrame(questionLink),{once:true})
// Reopen an answer after a filter hides it even if the URL hasn't changed.
document.addEventListener('click', event=>{
  const link=event.target.closest('a[href^="#"]')
  if(link && link.hash===location.hash && !event.defaultPrevented &&
     !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey)
    requestAnimationFrame(questionLink)
})
questionLink()

tour(motion)
languages(motion)
import('./performance.js?v=75.1').then(module=>module.dashboard({motion,toast,desktop})).catch(()=>{
  // The static benchmark and full methods link remain available offline.
  one('.instruments').hidden=true
  one('.bench-fallback').hidden=false
})
