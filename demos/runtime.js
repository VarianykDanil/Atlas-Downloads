// Synthetic Relay captures. No telemetry, local files or project code are read.
const stages=[
  {role:'UI',name:'Track parcel',file:'tracker.js',line:20,code:"async function trackParcel() {",icon:'pointer'},
  {role:'HTTP',name:'GET /parcel',file:'tracker.js',line:30,code:"const response = await fetch('parcel', {",icon:'network'},
  {role:'API',name:'handleParcel',file:'server.py',line:49,code:"def handleParcel(db, context, mode):",icon:'code'},
  {role:'SQLite',name:'SELECT parcels',file:'server.py',line:67,code:"row = db.execute(\"SELECT lookup(status) FROM parcels WHERE id = ?\", (\"HBR-204\",)).fetchone()",icon:'db'}
]
// Each pair is [start, finish] relative to the click, in milliseconds.
const captures=[
  {name:'Success',times:[[0,44],[4,40],[12,34],[16,29]],status:'200 OK',message:'HBR-204 is in transit to Oslo.'},
  {name:'Delay',times:[[0,344],[4,340],[12,334],[16,329]],status:'200 OK',message:'The SQLite step took an extra 300 ms.'},
  {name:'Failure',times:[[0,32],[4,28],[12,22],[16,18]],status:'500 Error',message:'The SQLite query failed. The API returned 500.'}
]
function icon(id){
  const shape=id==='pointer'?
    '<path d="m4 3 16 9-7 2-3 7zM13 14l6 7"/>':
    '<use href="#'+id+'"/>'
  return '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">'+shape+'</svg>'
}
function mount(host){
  const panel=document.createElement('div')
  panel.className='relay'
  panel.innerHTML=`
    <div class="rt-controls">
      <strong>${icon('pulse')}Relay <span>· Simulation</span></strong>
      <div>
        <label><select aria-label="Parcel scenario">${captures.map(({name})=>`<option>${name}</option>`).join('')}</select>${icon('next')}</label>
        <button class="primary rt-track">${icon('play')}Track parcel</button>
      </div>
    </div>
    <div class="rt-switch">
      <div role="group" aria-label="Trace view">
        <button data-view="timeline">${icon('trace')}Timeline</button>
        <button data-view="flow">${icon('network')}Flow</button>
      </div>
      <span class="rt-badge"></span>
    </div>
    <div class="rt-stages" role="group" aria-label="Select a stage">
      ${stages.map((s,i)=>`
        <button class="rt-stage" data-step="${i}" aria-controls="rt-source">
          <span class="rt-role">${icon(s.icon)}${s.role}</span>
          <span class="rt-name">${s.name}</span>
          <span class="rt-chart" aria-hidden="true"><i></i></span>
          <span class="rt-time"></span>
        </button>`).join('<span class="rt-join" aria-hidden="true">→</span>')}
    </div>
    <div class="rt-source" id="rt-source" aria-live="polite">
      <div><strong></strong><span></span></div>
      <code></code>
    </div>
    <p role="status"></p>`.trim()
  host.append(panel)
  const get=q=>panel.querySelector(q)
  const views=Array.from(panel.querySelectorAll('[data-view]'))
  const nodes=Array.from(panel.querySelectorAll('.rt-stage'))
  const select=get('select'),status=get('[role="status"]')
  let run=captures[0],index=0,count=0
  const duration=i=>run.times[i][1]-run.times[i][0]
  function choose(i){
    index=i
    nodes.forEach((node,n)=>node.setAttribute('aria-pressed',String(n===i)))
    const source=get('.rt-source'),s=stages[i]
    source.dataset.step=i
    const own=duration(i)-(i+1<nodes.length?duration(i+1):0)
    get('.rt-source strong').textContent=s.file+' · line '+s.line
    get('.rt-source span').textContent='Start +'+run.times[i][0]+' ms · Own '+own+' ms'
    get('.rt-source code').textContent=s.code
  }
  function view(button){
    panel.dataset.layout=button.dataset.view
    views.forEach(b=>b.setAttribute('aria-pressed',String(b===button)))
  }
  function describe(){
    if(captures[select.selectedIndex]!==run){
      status.textContent='Showing '+run.name+'. Click Track parcel to run '+select.value+'.'
    }else{
      status.textContent=(count?'Run '+count:'Example')+' · '+run.message
    }
  }
  function track(){
    run=captures[select.selectedIndex]
    const total=duration(0)
    panel.dataset.scenario=run.name
    get('.rt-badge').textContent=run.status+' · '+total+' ms'
    nodes.forEach((node,i)=>{
      const bar=node.querySelector('i')
      bar.style.left=(100*run.times[i][0]/total)+'%'
      bar.style.width=(100*duration(i)/total)+'%'
      node.querySelector('.rt-time').textContent=duration(i)+' ms'
      const failed=run.name==='Failure'&&i===3
      node.classList.toggle('rt-failed',failed)
      node.setAttribute('aria-label',stages[i].role+', '+stages[i].name+', '+duration(i)+' ms'+(failed?', query failed':''))
    })
    choose(run===captures[0]?0:3)
    describe()
    if(count&&!document.documentElement.classList.contains('paused')){
      nodes.forEach((node,i)=>{
        node.getAnimations().forEach(a=>{if(a.id==='relay-run')a.cancel()})
        node.animate([{opacity:0.52,transform:'translateY(3px)'},{opacity:1,transform:'none'}],
          {id:'relay-run',duration:225,delay:i*50,easing:'ease-out',fill:'backwards'})
      })
    }
  }
  select.onchange=describe
  get('.rt-track').onclick=()=>{count++;track()}
  views.forEach(button=>button.onclick=()=>view(button))
  nodes.forEach((node,i)=>node.onclick=()=>choose(i))
  get('.rt-stages').onkeydown=e=>{
    const delta={ArrowUp:-1,ArrowLeft:-1,ArrowRight:1,ArrowDown:1}[e.key]
    if(!delta||e.altKey||e.metaKey||e.ctrlKey)return
    e.preventDefault()
    choose((nodes.indexOf(e.target)+delta+nodes.length)%nodes.length)
    nodes[index].focus()
  }
  view(views[0])
  track()
}
export default [{
  id:'39',name:'Runtime Explorer',
  description:'Track a parcel from a button click through an HTTP request, API handler and SQLite query. Pick a stage to inspect its source.',
  mount
}]
