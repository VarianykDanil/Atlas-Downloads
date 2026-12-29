// A local, deterministic model of the Aurora example. Durations are animation
// ticks, not measurements. No task files, commands or project state are read.
const stages=[
  {name:'Prepare',needs:[],ticks:1,detail:'Create index.html for the Aurora site.',icon:'M6 3h8l5 5v13H6z M14 3v6h5 M9 13h7 M9 17h5'},
  {name:'Test',needs:[0],ticks:2,detail:'Check that the page title is “Aurora”.',icon:'M9 3h6 M10 3v7l-5 8q-1 3 2 3h10q3 0 2-3l-5-8V3 M8 14h8'},
  {name:'Audit',needs:[0],ticks:3,detail:'Verify the viewport tag for mobile browsers.',icon:'M12 2 4 5v6q0 7 8 11 8-4 8-11V5z M8 11l3 3 5-5'},
  {name:'Bundle',needs:[1,2],ticks:2,detail:'Package the site when both checks pass.',icon:'M12 2 3 7v10l9 5 9-5V7z M3 7l9 5 9-5 M12 12v10 M7.5 4.5l9 5'}
]
const glyph=d=>`<svg viewBox="0 0 24 24" class="icon" aria-hidden="true"><path d="${d}"/></svg>`
const play=glyph('M7 4l12 8-12 8z'),stop=glyph('M5 5h14v14H5z')

function mount(host){
  const pane=document.createElement('div')
  pane.className='pipe-lab'
  pane.innerHTML=`
    <div class="pipe-bar">
      <strong><svg class="icon" aria-hidden="true"><use href="#pipeline"/></svg>Aurora</strong>
      <label><input type="checkbox" class="pipe-break">Break a test</label>
      <button class="pipe-run primary">${play} Run</button>
    </div>
    <div class="pipe-sky">
      <div class="pipe-graph" role="group" aria-label="Pipeline stages">
        <svg class="pipe-links" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <g class="pipe-row">
            <path d="M27 50 C34 50 31 25 38 25"/><path d="M27 50 C34 50 31 75 38 75"/>
            <path d="M62 25 C69 25 66 50 73 50"/><path d="M62 75 C69 75 66 50 73 50"/>
          </g>
          <g class="pipe-column">
            <path d="M50 23 C50 33 25 28 25 39"/><path d="M50 23 C50 33 75 28 75 39"/>
            <path d="M25 61 C25 72 50 67 50 77"/><path d="M75 61 C75 72 50 67 50 77"/>
          </g>
        </svg>
        ${stages.map((stage,i)=>`
          <button class="pipe-node" data-id="${i}">
            <span class="pipe-title">${glyph(stage.icon)}${stage.name}</span>
            <span class="pipe-state"></span>
          </button>`).join('')}
      </div>
    </div>
    <div class="pipe-inspect">
      <div class="pipe-info"><strong></strong><span></span></div>
      <div class="pipe-config">
        <label>Workers<select class="pipe-workers"><option>1</option><option selected>2</option><option>3</option><option>4</option></select></label>
        <label>Test retries<select class="pipe-retries"><option>0</option><option>1</option><option>2</option><option>3</option></select></label>
      </div>
    </div>
    <div class="pipe-foot">
      <span class="pipe-summary" role="status"></span>
      <button class="pipe-retry" hidden>Retry failed</button>
    </div>`
  host.append(pane)
  const get=name=>pane.querySelector('.pipe-'+name)
  const nodes=[...pane.querySelectorAll('.pipe-node')]
  const wires=[...pane.querySelectorAll('.pipe-links path')]
  const run=get('run'),retry=get('retry'),fault=get('break'),workers=get('workers'),retries=get('retries')
  let selected=1,active=false,timer,broken=false,attempt=0
  const fresh=()=>stages.map(()=>({status:'Ready',left:0}))
  let steps=fresh()

  function choose(i){
    selected=i
    nodes.forEach((node,n)=>node.setAttribute('aria-pressed',String(n===i)))
    const stage=stages[i]
    const info=get('info')
    info.firstElementChild.textContent=stage.name+(stage.needs.length?' ← '+stage.needs.map(id=>stages[id].name).join(' + '):' · Start')
    info.lastElementChild.textContent=i===1&&steps[1].status==='Failed'?
      'Expected “Aurora”. The title check failed after '+attempt+(attempt===1?' attempt.':' attempts.'):stage.detail
  }
  nodes.forEach((node,i)=>{
    node.onclick=()=>choose(i)
    node.onkeydown=event=>{
      const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1}[event.key]
      if(!delta)return
      event.preventDefault()
      const next=(i+delta+nodes.length)%nodes.length
      choose(next)
      nodes[next].focus({preventScroll:true})
    }
  })

  function show(message){
    for(const [i,step] of steps.entries()){
      const text=i===1&&step.status==='Running'&&attempt>1?'Try '+attempt:step.status
      nodes[i].dataset.state=step.status
      nodes[i].lastElementChild.textContent=text
    }
    wires.forEach((wire,n)=>{
      const source=[0,0,1,2][n%4],target=[1,2,3,3][n%4]
      const state=steps[source].status
      wire.dataset.state=state==='Running'?'Queued':state==='Passed'&&steps[target].status==='Running'?'Running':state
    })
    choose(selected)
    if(workers.disabled!==active){
      workers.disabled=retries.disabled=fault.disabled=active
      run.innerHTML=active?stop+' Stop':play+' Run'
    }
    retry.hidden=active||steps[1].status!=='Failed'
    get('summary').textContent=message
  }

  function advance(){
    // Settle all completions before filling slots. Audit can finish even when
    // Test fails. Bundle can start only if both upstream checks succeeded.
    for(const [i,step] of steps.entries()){
      if(step.status!=='Running'||--step.left>0)continue
      if(i===1&&broken)step.status=attempt<=Number(retries.value)?'Queued':'Failed'
      else step.status='Passed'
    }
    let free=Number(workers.value)-steps.filter(s=>s.status==='Running').length
    for(const [i,step] of steps.entries()){
      if(step.status!=='Queued')continue
      const parents=stages[i].needs.map(id=>steps[id].status)
      if(parents.includes('Failed'))step.status='Blocked'
      else if(free>0&&parents.every(state=>state==='Passed')){
        free--
        step.status='Running'
        step.left=stages[i].ticks
        if(i===1)attempt++
      }
    }
    const running=steps.flatMap((s,i)=>s.status==='Running'?[stages[i].name]:[])
    if(running.length){
      show('Running '+running.join(' and ')+(running.includes('Test')&&attempt>1?' · Attempt '+attempt:''))
      timer=setTimeout(advance,315)
    }else{
      active=false
      if(steps[1].status==='Failed')selected=1
      summary()
    }
  }

  function summary(){
    if(steps[1].status==='Failed'){
      show(fault.checked?'Bundle blocked. Turn off “Break a test” and retry.':'Retry to reuse Prepare and Audit.')
    }else if(steps.every(s=>s.status==='Passed')){
      show('4 of 4 passed. Aurora is ready to ship.')
    }else if(Number(workers.value)>2){
      show('Aurora has at most two parallel stages. Extra workers stay idle.')
    }else{
      show(fault.checked?'Run to see which stages a failed test blocks.':'Select a stage to inspect it or run the pipeline.')
    }
  }
  function begin(resume){
    active=true
    broken=fault.checked
    attempt=0
    steps=steps.map(s=>resume&&s.status==='Passed'?s:{status:'Queued',left:0})
    if(resume)run.focus({preventScroll:true})
    advance()
  }
  function cancel(){
    clearTimeout(timer)
    active=false
    for(const step of steps)if(['Queued','Running'].includes(step.status))step.status='Stopped'
    show('Run stopped. Start a new run to check all four stages.')
  }
  run.onclick=()=>active?cancel():begin(false)
  retry.onclick=()=>begin(true)
  fault.onchange=summary
  workers.onchange=retries.onchange=()=>{steps=fresh();summary()}
  pane.onkeydown=e=>{if(e.key==='Escape'&&active)cancel()}
  summary()
  return ()=>clearTimeout(timer)
}

export default [{
  id:'46',name:'Pipeline Studio',
  description:'Select “Break a test” and run Aurora. Inspect the blocked bundle, fix the test and retry. This demo simulates tasks without running shell commands.',
  mount
}]
