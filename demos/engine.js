// Only this in-memory fixture is scanned. The sandbox, its permissions and
// lifecycle are simulated. No user files, extension code or workers are loaded.
const route=[
  'struct Route {',
  '  // TODO: Add waypoints',
  '  let miles: Int',
  '  // FIXME: Convert to km',
  '  var km: Int { miles }',
  '  // TODO: Show elevation',
  '}'
]
function icon(id){
  return '<svg class="icon" aria-hidden="true"><use href="#'+id+'"/></svg>'
}
function mount(host){
  const box=document.createElement('div')
  box.className='engine'
  box.innerHTML=`
    <div class="ex-head">
      <div class="ex-badge">${icon('engine')}</div>
      <div><strong>Trailhead</strong><span>JavaScript · Simulation</span></div>
      <span class="ex-health"></span>
    </div>
    <div class="ex-grid">
      <div class="ex-control">
        <div class="ex-config">
          <button class="ex-access" role="switch" aria-checked="false">Read active document<span></span></button>
          <label>Marker
            <select class="ex-marker">
              <option value="all">TODO + FIXME</option>
              <option>TODO</option><option>FIXME</option>
            </select>
          </label>
          <label>Severity
            <select class="ex-severity">
              <option>Warning</option><option>Error</option><option>Info</option>
            </select>
          </label>
          <button class="primary ex-run"></button>
        </div>
        <div class="ex-manage" hidden>
          <strong></strong>
          <p></p>
          <button class="ex-confirm"></button>
          <button class="ex-cancel">Cancel</button>
        </div>
      </div>
      <div class="ex-document">
        <div class="ex-file">${icon('code')} Route.swift<span>Swift</span></div>
        <div class="ex-source"></div>
        <div class="ex-title">Diagnostics <span></span></div>
        <div class="ex-output" aria-live="polite"></div>
      </div>
    </div>
    <div class="ex-foot">
      <span role="status"></span>
      <button class="ex-recover">${icon('reset-icon')}Test Recovery</button>
      <button class="ex-remove">Uninstall</button>
    </div>`
  host.append(box)
  const get=s=>box.querySelector(s)
  const access=get('.ex-access'),marker=get('.ex-marker'),severity=get('.ex-severity')
  const run=get('.ex-run'),recover=get('.ex-recover'),remove=get('.ex-remove')
  const manage=get('.ex-manage'),confirm=get('.ex-confirm'),cancel=get('.ex-cancel')
  const output=get('.ex-output'),health=get('.ex-health'),log=get('.ex-foot span')
  const lines=route.map(line=>{
    const row=document.createElement('code')
    row.textContent=line
    row.className=line.includes('//')?'ex-comment':''
    get('.ex-source').append(row)
    return row
  })
  let granted=false,installed=true,worker=1

  function clear(message){
    lines.forEach(row=>row.classList.remove('ex-hit','ex-focus'))
    get('.ex-title span').textContent=''
    output.textContent=message
  }
  function permit(on){
    granted=on
    access.setAttribute('aria-checked',String(on))
    run.innerHTML=on?icon('play')+'Run Trailhead':'Grant read access'
    clear(on?'Run Trailhead to scan the comments in Route.swift.':'Read access is off. Grant it to scan this sample file.')
  }
  function scan(){
    if(!granted){permit(true);return}
    clear('')
    const level=severity.value
    box.dataset.level=level
    let count=0
    route.forEach((line,i)=>{
      const match=line.match(/^\s*\/\/ (TODO|FIXME): (.+)$/)
      if(!match || (marker.value!=='all'&&marker.value!==match[1]))return
      count++
      lines[i].classList.add('ex-hit')
      const b=document.createElement('button')
      b.innerHTML='<b>'+level+'</b><span>L'+(i+1)+'</span>'+match[2]
      b.setAttribute('aria-label',level+' on line '+(i+1)+', '+match[1]+', '+match[2])
      b.setAttribute('aria-pressed','false')
      b.onclick=()=>{
        for(const item of output.children)item.setAttribute('aria-pressed',String(item===b))
        lines.forEach((row,j)=>row.classList.toggle('ex-focus',i===j))
      }
      output.append(b)
    })
    get('.ex-title span').textContent=count
  }
  function ready(){
    health.classList.remove('ex-off')
    health.textContent='Worker '+worker+' ready'
    log.textContent='Sandbox · Diagnostics on'
    permit(false)
  }
  function controls(on){
    manage.hidden=on
    get('.ex-config').hidden=!on
    recover.hidden=remove.hidden=!on
    const target=on?run:confirm
    target.focus({preventScroll:true})
  }

  access.onclick=()=>permit(!granted)
  run.onclick=scan
  marker.onchange=severity.onchange=()=>{
    if(granted)clear('Settings changed. Run Trailhead again to update diagnostics.')
  }
  recover.onclick=()=>{
    worker++
    health.textContent='Worker '+worker+' ready'
    log.textContent='Worker '+(worker-1)+' exited. Worker '+worker+' passed its health check.'
    permit(granted)
  }
  remove.onclick=()=>{
    get('.ex-manage strong').textContent='Remove Trailhead?'
    get('.ex-manage p').textContent='This clears permissions, settings and diagnostics. Your Swift file stays intact.'
    confirm.textContent='Uninstall'
    cancel.hidden=false
    controls(false)
  }
  cancel.onclick=()=>controls(true)
  confirm.onclick=()=>{
    if(installed){
      installed=false
      marker.selectedIndex=severity.selectedIndex=0
      permit(false)
      clear('Install Trailhead again to scan this file.')
      health.classList.add('ex-off')
      health.textContent='Uninstalled'
      log.textContent='Worker stopped. Permissions and settings cleared.'
      get('.ex-manage strong').textContent='Trailhead removed'
      get('.ex-manage p').textContent='Reinstall the sample with default settings and read access off.'
      cancel.hidden=true
      confirm.textContent='Try Trailhead'
      confirm.classList.add('primary')
    }else{
      installed=true
      worker++
      confirm.classList.remove('primary')
      ready()
      controls(true)
    }
  }
  ready()
}
export default [{
  id:'42',name:'Extension Engine 2.0',
  description:'Choose what Trailhead can read. Run this sandboxed JavaScript extension to flag TODO and FIXME comments, then test worker recovery.',
  mount
}]
