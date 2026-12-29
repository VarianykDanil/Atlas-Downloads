import editor from './demos/editor.js'
import workspace from './demos/workspace.js'
import observe from './demos/observe.js'
import database from './demos/data.js'
import {crystal} from './crystal.js?v=33.1.1'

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

// The entire site respects system motion preferences, including the canvas.
const sky=one('#alpine'),hero=one('.hero'),mast=one('.top'),motionKey=one('#motion')
// Each group of stars is painted once. Only two group opacities animate.
const galaxy=one('.stars')
for(let group=0;group<3;group++){
  const layer=document.createElement('i')
  const stars=[]
  for(let n=0;n<38;n++){
    stars.push((Math.random()*100).toFixed(2)+'vw '+(Math.random()*100).toFixed(2)+'cqh 1px '+(Math.random()>.82?'.45':'0')+'px #e1f1ff')
  }
  layer.style.boxShadow=stars.join(',')
  galaxy.append(layer)
}
const sections=all('#navigation a').map(a=>[a,one(a.hash)])
const frame=one('.screen')
let ticking=false,activeSection,lastFade,lastMotion
function onScroll(){
  ticking=false
  // Read layout before changing anything that could invalidate it.
  const scroll=window.scrollY
  const height=hero.offsetHeight
  const boundary=Math.max(128,innerHeight*.27)
  const current=sections.filter(([,section])=>section.getBoundingClientRect().top<=boundary).pop()||sections[0]
  const moving=!motion.paused && innerWidth>710
  const fade=moving?Math.min(1,Math.max(scroll/Math.max(320,height*.76),0)):1
  mast.classList.toggle('solid',scroll>30)
  if(current!==activeSection){
    if(activeSection)activeSection[0].removeAttribute('aria-current')
    current[0].setAttribute('aria-current','location')
    activeSection=current
  }
  if(fade!==lastFade||moving!==lastMotion){
    const p=1-fade
    sky.style.transform='translate3d(0,'+(moving?fade*63:0)+'px,0) scale(1.025)'
    frame.style.transform='rotateX('+p*6+'deg) scale('+(1-p*.042)+')'
    lastFade=fade
    lastMotion=moving
  }
  root.classList.toggle('inactive',scroll>height+220)
}
function tick(){
  if(!ticking)requestAnimationFrame(onScroll)
  ticking=true
}
function setMotion(paused){
  motion.paused=paused
  root.classList.toggle('paused',paused)
  root.classList.toggle('motion-on',!paused)
  motionKey.innerHTML=icon(paused?'play':'pause')
  motionKey.title=paused?'Enable background motion':'Pause background motion'
  motionKey.setAttribute('aria-label',motionKey.title)
  document.dispatchEvent(new Event('atlas-motion'))
  tick()
}
motionKey.onclick=()=>{
  setMotion(!motion.paused)
  try{localStorage.setItem('atlas-web-motion',motion.paused?'pause':'play')}catch{}
}
try{if(localStorage.getItem('atlas-web-motion')==='pause')motion.paused=true}catch{}
setMotion(motion.paused)
reduce.addEventListener('change',()=>setMotion(reduce.matches))
window.addEventListener('scroll',tick,{passive:true})
window.addEventListener('resize',tick)
const poster=one('.sculpture img')
// Let the poster paint first. A link into the playground never needs to
// allocate a graphics context until the visitor comes back to the logo.
const watchLogo=new IntersectionObserver(([entry])=>{
  if(!entry.isIntersecting)return
  watchLogo.disconnect()
  poster.decode().then(()=>crystal(one('#crystal'),poster,motion)).catch(()=>{ /* Keep the poster. */ })
})
watchLogo.observe(poster)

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
for(const a of all('[data-download]'))a.onclick=e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
  e.preventDefault()
  one('#get').showModal()
}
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
  ['Project Map','Constellation','network','25','See what a change touches.','Follow the imports of a Python module, find its callers and spot a cycle before a refactor.','Constellation module graph and import cycle'],
  ['Database','Shop','db','db','From an order to its customer.','Select a foreign key in the SQLite map to see related rows and how the tables connect.','Foreign keys between orders, products and customers in Shop'],
  ['Experiments','Relay','fork','17','Keep competing fixes separate.','Start with a single snapshot. Compare the results from isolated attempts and review the patch you want to keep.','Relay comparing three attempts from the same snapshot'],
  ['Performance','Ember','speed','27','Zoom in on slow code.','Explore an Ember CPU profile. Select a frame to see where the program spends its time.','Ember CPU flame graph with a selected frame'],
  ['Trace Studio','Harbor','trace','28','Follow a request across services.','Open the Harbor waterfall and compare overlapping work across the gateway, fleet and ledger.','Harbor trace with nested service spans'],
  ['Live Monitor','Replay','pulse','32','Catch the latency spike.','Replay Tidepool’s incident. Watch the alert arrive and follow the slow request into its trace.','Tidepool latency rising to 675 milliseconds']
]
let slide=0
const capture=one('#capture'),lightbox=one('#image-modal')
function choose(n){
  slide=(n+photos.length)%photos.length
  const [label,file,,id,title,description,alt]=photos[slide]
  const source='./media/'+file+'.jpg'
  capture.classList.remove('changing')
  capture.alt=alt
  capture.src=source
  const current=slide
  capture.decode().then(()=>{if(slide===current&&current!==0)capture.classList.add('changing')}).catch(()=>{})
  one('.lamps').hidden=slide!==0
  one('#story-title').textContent=title
  one('#story-detail').textContent=description
  one('#story-try').href='#demo-'+id
  one('#story-try').innerHTML=(slide===0?'Try the editor':'Try this demo')+icon('arrow')
  all('#scenes button').forEach((b,k)=>b.setAttribute('aria-pressed',String(k===slide)))
  if(lightbox.open){
    one('#detail-image').src=source
    one('#detail-image').alt=alt
    one('#image-name').textContent=label
    one('#original').href=file==='Summit'?'./Summit.png':source
  }
}
photos.forEach(([label,,symbol],index)=>{
  const b=document.createElement('button')
  b.innerHTML=icon(symbol)+label
  b.addEventListener('click',()=>choose(index))
  one('#scenes').append(b)
})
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

// A stable URL per demo. Switching unmounts timers and discards sample edits.
const groups=[
  ['Editor','code',['33','03','05','09.5','06','04','07']],
  ['Workspace','network',['01','02','08','09','10','11','12','18']],
  ['Data & agents','fork',['db','14','15','16','17']],
  ['Delivery','trace',['24','25','26','27']],
  ['Monitoring','pulse',['28','29','30','31','32']],
  ['Linux & remote','speed',['13','19','20','21','22','23']]
]
const features=[...editor,...workspace,...observe,database]
const catalogue=groups.flatMap(([group,symbol,ids])=>ids.map(id=>({
  ...features.find(f=>f.id===id),group,symbol:id==='db'?'db':symbol
})))
const host=one('#demo'),index=one('#choices'),library=one('.library'),find=one('#find')
const picker=one('#list-toggle')
let group='All',shown=catalogue,current=null,unmount
function listOpen(on){
  picker.setAttribute('aria-expanded',String(on))
  library.classList.toggle('open',on)
}
picker.onclick=()=>{
  listOpen(!library.classList.contains('open'))
  if(library.classList.contains('open'))highlight()
}
function highlight(){
  const n=shown.indexOf(current)
  one('#position').textContent=n>=0?(n+1)+' / '+shown.length:''
  one('#prev-demo').disabled=one('#next-demo').disabled=shown.length<2
  for(const b of index.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.id===current?.id))
  const active=index.querySelector('[aria-pressed=true]')
  if(active){
    const p=active.getBoundingClientRect(),r=index.getBoundingClientRect()
    if(p.bottom>r.bottom)index.scrollTop+=p.bottom-r.bottom+6
    if(p.top<r.top)index.scrollTop+=p.top-r.top-6
  }
}
function paint(feature){
  if(typeof unmount==='function')unmount()
  unmount=null
  host.replaceChildren()
  current=feature
  one('#demo-name').textContent=current?.name||'No matching demos'
  one('#demo-note').textContent=current?.description||'Try another search or choose All to see every feature.'
  one('#demo-group').textContent=current?.group||'Playground'
  one('#reset').disabled=one('#share').disabled=!current
  if(current)unmount=current.mount(host)
  else{
    const b=document.createElement('button')
    b.textContent='Show all demos'
    b.onclick=()=>filter('All')
    host.append(b)
  }
  highlight()
}
function url(){
  const hash=current?'#demo-'+current.id:'#playground'
  if(location.hash!==hash)history.replaceState(null,'',hash)
}
function selectDemo(f,focus=false){
  paint(f);url()
  if(innerWidth<=850){
    listOpen(false)
    if(focus){
      one('#demo-name').focus({preventScroll:true})
      one('.stage').scrollIntoView({block:'start'})
    }
  }
}
function filter(category,clear=true,preferred=null,update=true){
  group=category
  if(clear)find.value=''
  const q=find.value.trim().toLowerCase().split(/\s+/)
  shown=catalogue.filter(f=>(category==='All'||f.group===category)&&q.every(term=>
    (f.name+' '+f.group+' '+f.description+' '+f.id).toLowerCase().includes(term)))
  for(const b of all('#categories button'))b.setAttribute('aria-pressed',String(b.textContent===group))
  one('#total').textContent=shown.length+(shown.length===1?' demo':' demos')
  index.replaceChildren()
  for(const f of shown){
    const b=document.createElement('button')
    b.dataset.id=f.id
    b.innerHTML=icon(f.symbol)
    b.append(document.createTextNode(f.name))
    b.onclick=()=>selectDemo(f,true)
    index.append(b)
  }
  const next=preferred||shown[0]
  if(current!==next)paint(next)
  else highlight()
  if(update){url();listOpen(shown.length>1)}
}
for(const label of ['All',...groups.map(g=>g[0])]){
  const b=document.createElement('button')
  b.textContent=label
  b.onclick=()=>filter(label)
  one('#categories').append(b)
}
find.addEventListener('input',()=>filter('All',false))
find.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&shown.length)selectDemo(shown[0],true)
  if(e.key==='Escape')filter('All')
})
one('#demo-name').tabIndex=-1
one('#reset').onclick=()=>{paint(current);toast('Demo reset')}
one('#share').onclick=async()=>{
  url()
  try{await navigator.clipboard.writeText(location.href);toast('Demo link copied')}
  catch{toast('Copy the demo link from your address bar')}
}
function step(by){
  const at=shown.indexOf(current)
  if(shown.length)selectDemo(shown[(at+by+shown.length)%shown.length],true)
}
one('#prev-demo').onclick=()=>step(-1)
one('#next-demo').onclick=()=>step(1)
function deepLink(initial=false){
  const f=catalogue.find(f=>'#demo-'+f.id===location.hash)
  if(initial||f)filter('All',true,f,false)
  if(!f)return
  listOpen(false)
  requestAnimationFrame(()=>one('#studio').scrollIntoView({block:'start',behavior:initial?'instant':'auto'}))
}
window.addEventListener('hashchange',()=>deepLink())
for(const link of all('a[href^="#demo-"]'))link.addEventListener('click',()=>{
  if(link.hash===location.hash)deepLink()
})
deepLink(true)
if('IntersectionObserver' in window){
  const reveal=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(!entry.isIntersecting)return
    const block=entry.target
    if(!motion.paused && block.getBoundingClientRect().top>0){
      block.animate([{opacity:.45,transform:'translateY(23px)'},{opacity:1,transform:'translateY(0)'}],{duration:590,easing:'cubic-bezier(.2,.74,.24,1)'})
    }
    reveal.unobserve(block)
  }),{rootMargin:'0px 0px -6%'})
  all('.enter').forEach(block=>reveal.observe(block))
}
