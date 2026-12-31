// The landing page can scroll and react to the pointer without loading the
// example code, styles or assets. A failed request can be retried in place.
const groups=[
  ['Editor','code',['33','62','61','60','59','55','54','53','52','51','03','50','35','36','05','09.5','06','04','07']],
  ['Workspace','network',['58','48','45','43','42','34','01','02','08','09','10','11','12','18']],
  ['Data & agents','fork',['49','41','38','37','db','14','15','16','17']],
  ['Delivery','trace',['63','57','56','47','46','44','40','39','24','25','26','27']],
  ['Monitoring','pulse',['28','29','30','31','32']],
  ['Linux & remote','speed',['13','19','20','21','22','23']]
]
const ids=groups.flatMap(([, ,ids])=>ids)
const icons={db:'db','37':'db','35':'fork','36':'zoom','38':'network','40':'reset-icon','41':'intelligence','42':'engine','43':'multiplayer','44':'infra','45':'home-tools','46':'pipeline','47':'fix-check','48':'canvas-work','49':'intelligence','50':'app-builder','51':'debugger','52':'git-studio','53':'merge-studio','54':'review-studio','55':'pull-studio','56':'actions-studio','57':'release-studio','58':'workbench','59':'performance-editor','60':'project-engine','61':'language-packs','62':'test-loop','63':'github-workflow'}
const styles=new Map()

// A single transient CDN error should not require a manual reload of the
// whole catalogue. Retry only that bundle, with a fresh module URL because
// a failed dynamic import can stay cached for the lifetime of the document.
async function fetchExamples(name,attempt){
  try{return await fetchBundle(name,attempt)}
  catch(error){
    if(!navigator.onLine)throw error
    await new Promise(resolve=>setTimeout(resolve,350))
    return fetchBundle(name,'auto-'+attempt)
  }
}

async function fetchBundle(name,attempt){
  const query=new URLSearchParams()
  if(name==='github-workflow')query.set('v','63')
  if(name==='test-loop')query.set('v','62')
  if(name==='language-packs')query.set('v','61')
  if(name==='project-engine')query.set('v','60')
  if(name==='performance-editor')query.set('v','59')
  if(name==='workbench')query.set('v','58')
  if(name==='release-studio')query.set('v','57')
  if(name==='actions-studio')query.set('v','56')
  if(name==='pull-studio')query.set('v','55')
  if(name==='review-studio')query.set('v','54')
  if(name==='merge-studio')query.set('v','53')
  if(name==='git-studio')query.set('v','52')
  if(name==='debugger')query.set('v','51')
  if(name==='builder')query.set('v','50')
  if(name==='assistant')query.set('v','49')
  if(name==='canvas')query.set('v','48')
  if(name==='fix')query.set('v','47')
  if(name==='pipeline')query.set('v','46')
  if(name==='home')query.set('v','45')
  if(name==='infrastructure')query.set('v','44')
  if(name==='multiplayer')query.set('v','43')
  if(name==='engine')query.set('v','42')
  if(name==='intelligence')query.set('v','41')
  if(name==='travel')query.set('v','40')
  if(name==='runtime')query.set('v','39')
  if(name==='api')query.set('v','38')
  if(name==='studio')query.set('v','37')
  if(name==='inspector')query.set('v','36')
  if(name==='explorer')query.set('v','35')
  if(name==='workspace')query.set('v','34')
  if(attempt)query.set('retry',attempt)
  const suffix=query.size ? '?'+query : ''
  if(!styles.has(name)){
    styles.set(name,new Promise((resolve,reject)=>{
      const sheet=document.createElement('link')
      sheet.rel='stylesheet'
      sheet.href=new URL('./demos/'+name+'.css'+suffix,import.meta.url).href
      sheet.onload=()=>resolve()
      sheet.onerror=()=>{
        sheet.remove()
        styles.delete(name)
        reject(new Error('Missing demo styles for '+name))
      }
      document.head.append(sheet)
    }))
  }
  const [module]=await Promise.all([import('./demos/'+name+'.js'+suffix),styles.get(name)])
  return module.default
}

// Load these simulations on selection, even after the catalogue has loaded.
// An abandoned request must never replace the next demo.
function onDemand(id,name,description,project){
  return {id,name,description,mount(host){
    let active=true,dispose,attempt=0
    async function open(){
      const status=document.createElement('p')
      status.setAttribute('role','status')
      status.textContent='Loading '+project+'…'
      host.replaceChildren(status)
      try{
        const demo=await fetchExamples(icons[id],attempt++)
        if(active){
          host.replaceChildren()
          dispose=demo.mount(host)
        }
      }catch{
        if(!active)return
        const retry=document.createElement('button')
        retry.textContent='Retry loading '+project
        retry.onclick=open
        host.replaceChildren(retry)
      }
    }
    open()
    return ()=>{active=false;dispose?.()}
  }}
}
const actions=onDemand('56','GitHub Actions Studio',
  'Trace a failed test in Orbit Checkout. Search the logs, preview a rerun and compare the fix in this CI simulation.','Orbit Checkout')
const githubWorkflow=onDemand('63','GitHub Workflow',
  'An order worth £50 still costs £5 to ship. Review the staged fix, verify the commit and push it to a simulated local remote. Try branch switching, worktrees and inline review.','Parcels')
const testLoop=onDemand('62','Test Loop',
  'Why is Saturday a workday? Debug a Python test, inspect the date and try member completion after a dot to fix the weekend rule. This simulation stays in your tab.','Weekend Pass')
const languagePacks=onDemand('61','Language Packs',
  'Try TypeScript / React, Python or Swift. Run the park’s height checks, then open the failed test to edit the rule. This simulation stays in your tab.','Summit Park')
const projectEngine=onDemand('60','Project Engine',
  'Preview replacements in Relay Maps. Select matches, apply changes and undo the batch. This simulation uses sample files in your tab.','Relay Maps')
const performanceEditor=onDemand('59','Editor & Search',
  'Edit a route across three views, tune project search and find a timeout in a large log. This simulation runs entirely in your tab.','Beacon Relay')
const workbench=onDemand('58','Unified Workbench',
  'Edit Orbit Checkout, move Actions and Problems beside your code, then follow a failed test or simulate recovery.','Orbit Checkout')
const releases=onDemand('57','GitHub Release Studio',
  'Verify a sample download for Orbit Desktop, compare tags and turn commits into Markdown release notes.','Orbit Desktop')

export function startPlayground({one,all,icon,toast}){
  const studio=one('#studio'),host=one('#demo'),index=one('#choices')
  const library=one('.library'),find=one('#find'),picker=one('#list-toggle')
  const prev=one('#prev-demo'),next=one('#next-demo')
  const reset=one('#reset'),share=one('#share')
  let catalogue,observer,unmount,current
  let shown=[],loading=false,attempt=0

  // Change only the pending selection while files load. Completing an earlier
  // request must never reset a newer hash, search query or click.
  let group='All',preferred='',updateHash=false,skip=0,focusFirst=false
  function listOpen(on){
    picker.setAttribute('aria-expanded',String(on))
    library.classList.toggle('open',on)
  }
  function highlight(){
    const n=shown.indexOf(current)
    one('#position').textContent=n>=0?(n+1)+' / '+shown.length:''
    prev.disabled=next.disabled=shown.length<2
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
    reset.disabled=share.disabled=!current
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
  function renderList(){
    const q=find.value.trim().toLowerCase().split(/\s+/)
    shown=catalogue.filter(f=>(group==='All'||f.group===group)&&q.every(term=>
      (f.name+' '+f.group+' '+f.description+' '+f.id).toLowerCase().includes(term)))
    one('#total').textContent=shown.length+(shown.length===1?' demo':' demos')
    index.replaceChildren(...shown.map(f=>{
      const b=document.createElement('button')
      b.dataset.id=f.id
      b.innerHTML=icon(f.symbol)
      b.append(document.createTextNode(f.name))
      b.onclick=()=>selectDemo(f,true)
      return b
    }))
    const base=Math.max(0,shown.findIndex(f=>f.id===preferred))
    const selected=shown.length?shown[(base+skip%shown.length+shown.length)%shown.length]:null
    if(selected&&(skip||focusFirst))selectDemo(selected,true)
    else{
      if(current!==selected)paint(selected)
      else highlight()
      if(updateHash){url();listOpen(shown.length>1)}
    }
    skip=0;focusFirst=false
  }
  function filter(category,clear=true,id='',update=true){
    group=category
    preferred=id
    skip=0;focusFirst=false
    updateHash=update
    if(clear)find.value=''
    for(const b of all('#categories button'))b.setAttribute('aria-pressed',String(b.textContent===group))
    if(catalogue)renderList()
    else load()
  }

  async function load(){
    if(catalogue||loading)return
    observer?.disconnect()
    loading=true
    const status=document.createElement('p')
    status.setAttribute('role','status')
    status.textContent='Loading interactive demos…'
    host.replaceChildren(status)
    const request=attempt++
    try{
      const modules=await Promise.all(['editor','workspace','observe','data','explorer','inspector','studio','api','runtime','travel','intelligence','engine','multiplayer','infrastructure','home','pipeline','fix','canvas','assistant','builder','debugger','git-studio','merge-studio','review-studio','pull-studio'].map(name=>fetchExamples(name,request)))
      const features=new Map(modules.flat().map(f=>[f.id,f]))
      features.set(actions.id,actions)
      features.set(releases.id,releases)
      features.set(workbench.id,workbench)
      features.set(performanceEditor.id,performanceEditor)
      features.set(projectEngine.id,projectEngine)
      features.set(languagePacks.id,languagePacks)
      features.set(githubWorkflow.id,githubWorkflow)
      features.set(testLoop.id,testLoop)
      catalogue=groups.flatMap(([group,symbol,ids])=>ids.map(id=>({
        ...features.get(id),group,symbol:icons[id]||symbol
      })))
    }catch{
      status.textContent='The demos couldn’t load. Check your connection and try again.'
      const retry=document.createElement('button')
      retry.className='primary'
      retry.textContent='Retry demos'
      retry.onclick=load
      host.append(retry)
      return
    }finally{
      loading=false
    }
    // Preserve the reading position if the visitor has passed the playground.
    const bottom=studio.getBoundingClientRect().bottom
    renderList()
    if(bottom<0){
      const delta=studio.getBoundingClientRect().bottom-bottom
      if(delta)window.scrollBy({top:delta,behavior:'instant'})
    }
  }

  for(const label of ['All',...groups.map(g=>g[0])]){
    const b=document.createElement('button')
    b.textContent=label
    b.setAttribute('aria-pressed',String(label===group))
    b.onclick=()=>filter(label)
    one('#categories').append(b)
  }
  one('#total').textContent=ids.length+' demos'
  one('#demo-name').tabIndex=-1
  reset.disabled=share.disabled=true
  picker.onclick=()=>{
    listOpen(!library.classList.contains('open'))
    if(catalogue)highlight()
    else load()
  }
  find.addEventListener('input',()=>filter('All',false))
  find.addEventListener('keydown',e=>{
    if(e.key==='Enter'){
      if(!catalogue){focusFirst=true;load()}
      else if(shown.length)selectDemo(shown[0],true)
    }
    if(e.key==='Escape')filter('All')
  })
  reset.onclick=()=>{paint(current);toast('Demo reset')}
  share.onclick=async()=>{
    url()
    try{await navigator.clipboard.writeText(location.href);toast('Demo link copied')}
    catch{toast('Copy the demo link from your address bar')}
  }
  function step(by){
    if(!catalogue){skip+=by;load();return}
    const at=shown.indexOf(current)
    if(shown.length)selectDemo(shown[(at+by+shown.length)%shown.length],true)
  }
  prev.onclick=()=>step(-1)
  next.onclick=()=>step(1)
  function deepLink(initial=false){
    const id=location.hash.slice(6)
    if(location.hash.startsWith('#demo-')&&ids.includes(id)){
      filter('All',true,id,false)
      listOpen(false)
      const target=innerWidth<=850 ? one('.stage') : studio
      target.scrollIntoView({block:'start',behavior:initial?'instant':'auto'})
    }else{
      if(!catalogue){
        updateHash=false
        skip=0;focusFirst=false
      }
      if(location.hash==='#playground')load()
    }
  }
  window.addEventListener('hashchange',()=>deepLink())
  for(const link of all('a[href^="#demo-"],a[href="#playground"]'))link.addEventListener('click',event=>{
    if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return
    if(link.hash===location.hash)deepLink()
    else load()
  })
  studio.addEventListener('focusin',()=>{if(!attempt)load()},{once:true})
  if('IntersectionObserver' in window){
    observer=new IntersectionObserver(entries=>{
      if(entries.some(e=>e.isIntersecting))load()
    },{rootMargin:'0px 0px 180px 0px'})
    observer.observe(studio)
  }else load()
  deepLink(true)
}
