// Local, disposable examples. No file, shell, credential, VM or network access.
const art = {
  branch: '<circle cx="6" cy="5" r="2.5"/><circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="5" r="2.5"/><path d="M6 8v8M18 8q0 6-6 6T6 17"/>',
  package: '<path d="m3 7 9-5 9 5v10l-9 5-9-5ZM3 7l9 5 9-5M12 12v10M7 5l9 5"/>',
  screen: '<rect x="2" y="3" width="20" height="14" rx="3"/><path d="M12 17v4M7 21h10"/>',
  chip: '<rect x="5" y="5" width="14" height="14" rx="3"/><path d="M9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3"/>',
  file: '<path d="M5 3h9l5 5v13H5zM14 3v5h5M9 13h6M9 17h4"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 10-13h-8z"/>',
  disk: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5M3 12a9 3 0 0 0 18 0"/>',
  sync: '<path d="M20 5v6h-6m6-1a8 8 0 0 0-14-3M4 19v-6h6m-6 1a8 8 0 0 0 14 3"/>',
  shield: '<path d="m12 2 9 4q0 12-9 16Q3 18 3 6zM8 12l3 3 5-6"/>',
}
const icon = key => `<svg class="ws-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">${art[key]}</svg>`
const row = (...content) => `<div class="ws-row">${content.join('')}</div>`
const box = (...content) => `<div class="ws-box">${content.join('')}</div>`
const title = (symbol, label) => `<strong class="ws-title">${icon(symbol)}${label}</strong>`
const hint = text => `<span class="ws-note">${text}</span>`
const code = text => `<code class="ws-code">${text}</code>`
const action = (key, label, disabled=false, secondary=false) =>
  `<button type="button" data-act="${key}" class="${secondary ? '' : 'primary'}" ${disabled?'disabled':''}>${label}</button>`
const choices = (key, active, options) => row(...options.map((label, index) =>
  `<button type="button" data-pick="${key}" data-value="${index}" aria-pressed="${index===active}">${label}</button>`))
const field = (key, label, selected, options) =>
  `<label class="ws-field">${label}<select data-opt="${key}">${options.map((text,i) =>
    `<option value="${i}" ${selected===i?'selected':''}>${text}</option>`).join('')}</select></label>`
const check = (key, label, on, extra='') =>
  `<label class="ws-check"><input type="checkbox" data-opt="${key}" ${on?'checked':''}><span>${label}</span>${extra?hint(extra):''}</label>`
const grid = (...columns) => `<div class="ws-grid">${columns.join('')}</div>`
const stamp = (text, good=true) => `<span class="ws-stamp ${good?'':'ws-warn'}">${text}</span>`
const money = n => '$' + n.toFixed(2)
const selectedKeys = (s, labels) => Object.keys(labels).filter(k=>s[k])

// Every control has a stable key so repeated actions retain keyboard focus.
function demo(id, name, description, initial, view, act) {
  return {id, name, description, mount(host) {
    const el = document.createElement('div')
    el.className = 'ws-play'
    host.replaceChildren(el)
    let state = {...initial}
    function draw(previous) {
      const keep = el.contains(document.activeElement) && previous
      el.innerHTML = view(state)
      if (!keep) return
      const attrs = ['act','pick','value','opt']
      const same = [...el.querySelectorAll('button,select,input')].find(item =>
        attrs.every(key => item.dataset[key] === previous.dataset[key]))
      const target = same && !same.disabled ? same : el.querySelector('button:not(:disabled)')
      target?.focus({preventScroll:true})
    }
    function change(key, input, value) {
      if(key==='reset') state={...initial}
      else {
        if (value !== undefined) state[key] = value
        act(state, key)
      }
      draw(input)
    }
    el.addEventListener('click', event=>{
      const b = event.target.closest('button')
      if(!b || b.disabled || !el.contains(b)) return
      if(b.dataset.pick) change(b.dataset.pick,b,Number(b.dataset.value))
      else change(b.dataset.act,b)
    })
    el.addEventListener('change', ({target})=>{
      if(!target.dataset.opt || !el.contains(target))return
      change(target.dataset.opt,target,target.type==='checkbox'?target.checked:Number(target.value))
    })
    draw()
    return ()=>el.remove()
  }}
}

const interfaceDemo = {
  id:'34', name:'Interface 2.0',
  description:'Switch between Coding and Debugging. Change tabs and drag the split, then save and restore your layout on a different simulated display.',
  mount(host) {
    const el=document.createElement('div')
    el.className='ws-play ws-interface'
    host.replaceChildren(el)
    const displays=['Laptop · 1440 × 900','Studio · 2560 × 1440']
    const layouts=[
      {name:'Coding',display:0,frame:0,split:62,file:0,tool:0},
      {name:'Debugging',display:1,frame:1,split:45,file:1,tool:1}
    ]
    const files=[
      ['Peak','<span><b>let</b> peak = </span><em>"Eiger"</em>\n<span><b>let</b> height = </span>3967'],
      ['Trail','<span><b>let</b> </span>i = 42\n<span><b>return</b> route</span>[i]']
    ]
    const tools=[
      ['Preview','<div class="ws-terrain"></div>'],
      ['Debug','<b>Paused</b>\n<span>Line </span>12<span> · i = 42</span>']
    ]
    const pane=key=>`<div><button type="button" data-tab="${key}"></button><div class="ws-code"></div></div>`
    el.innerHTML=`
      <div class="ws-row ws-profiles">
        <button type="button">Coding</button>
        <button type="button">Debugging</button>
        <button type="button" disabled>My split</button>
      </div>
      ${row(field('display','Current display',0,['Laptop','Studio','Laptop · Studio offline']),
            field('mode','On restore',1,['Keep window in place','Fit current display','Prefer original display']))}
      <div class="ws-display">
        <div class="ws-monitor">${icon('screen')}<span></span></div>
        <div class="ws-frame">${pane('file')}${pane('tool')}<i aria-hidden="true" class="ws-handle"></i></div>
      </div>
      <div class="ws-row">
        <label class="ws-ratio">Split <input type="range" min="35" max="65" step="1" value="62"><span></span></label>
        ${action('save','Save as My split')}
      </div>
      <span role="status" class="ws-note"></span>`
    const q=sel=>el.querySelector(sel)
    const display=q('[data-opt=display]'), mode=q('[data-opt=mode]'), slider=q('input')
    const profiles=[...el.querySelectorAll('.ws-profiles button')]
    const frame=q('.ws-frame'),save=q('[data-act=save]')
    let live,selected
    function drawTab(key,options) {
      const tab=q('[data-tab='+key+']')
      const [name,content]=options[live[key]]
      tab.textContent=name
      tab.setAttribute('aria-label',name+' tab. Switch to '+options[1-live[key]][0])
      tab.nextElementSibling.innerHTML=`<div>${content}</div>`
    }
    function drawRatio() {
      frame.style.setProperty('--split',live.split+'%')
      const text=live.split+' / '+(100-live.split)
      q('.ws-ratio span').textContent=text
      slider.setAttribute('aria-valuetext',text)
    }
    function status(text){
      profiles.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===selected)))
      const message=q('[role=status]')
      if(message.textContent!==text)message.textContent=text
    }
    function show(text) {
      q('.ws-monitor span').textContent=displays[live.display]
      q('.ws-display').classList.toggle('ws-studio',live.display===1)
      frame.classList.toggle('ws-offset',live.frame===1)
      slider.value=live.split
      drawRatio()
      drawTab('file',files)
      drawTab('tool',tools)
      status(text)
    }
    function restore(i) {
      const saved=layouts[i]
      const offline=display.value==='2' && saved.display===1
      const original=mode.value==='2'
      live={...saved,display:original&&!offline?saved.display:Number(display.value==='1'),
        frame:mode.value==='0'&&live?live.frame:saved.frame}
      if(display.value!=='2')display.value=live.display
      selected=i
      show(original&&offline?'Studio disconnected. Restored '+saved.name+' on the laptop.':
        saved.name+' restored on '+(live.display?'Studio.':'the laptop.'))
    }
    profiles.forEach((b,i)=>b.onclick=()=>restore(i))
    display.onchange=()=>{
      live.display=Number(display.value==='1')
      selected=-1
      show('Choose a layout to try this display setup.')
    }
    mode.onchange=()=>status('Choose a saved layout to try this restore setting.')
    function edited(){
      selected=-1
      status('Changed · Save to keep this split in the demo.')
    }
    for(const key of ['file','tool'])q('[data-tab='+key+']').onclick=()=>{
      live[key]=1-live[key]
      drawTab(key,key==='file'?files:tools)
      edited()
    }
    slider.oninput=()=>{live.split=slider.valueAsNumber;drawRatio();edited()}
    // The range input remains keyboard accessible. The grip shares its value
    // and reads the pane bounds once per drag, never during pointer movement.
    const grip=q('.ws-handle')
    let startX,startSplit,span
    grip.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return
      startX=e.clientX
      startSplit=live.split
      span=Math.max(1,frame.clientWidth-8)
      grip.setPointerCapture(e.pointerId)
    }
    grip.onpointermove=e=>{
      if(!grip.hasPointerCapture(e.pointerId))return
      const split=Math.max(35,Math.min(65,Math.round(startSplit+100*(e.clientX-startX)/span)))
      if(split===live.split)return
      slider.value=String(split)
      slider.oninput()
    }
    save.onclick=()=>{
      layouts[2]={...live,name:'My split'}
      profiles[2].disabled=false
      save.textContent='Update My split'
      selected=2
      status('Saved your tabs, split and window position for this demo.')
    }
    restore(0)
    return ()=>el.remove()
  }
}

const reactive = demo('10','Reactive rules',
  'Give a project event its own layout. Pick a trigger, try the rule and restore your original panes.',
  {event:0,layout:0,active:false}, s=>{
    const events=['Test failure','Debugger pause','File saved']
    const layouts=['Focus editor','Expand output','Show preview']
    const result=['test_total · 49 ≠ 50','Paused at line 8','Cart.swift saved'][s.event]
    const panes=['editor','output','preview']
    const selected=s.active?panes[s.layout]:''
    return row(field('event','When',s.event,events),field('layout','Action',s.layout,layouts))+
      `<div class="ws-layout ${selected?'ws-focus-'+selected:''}">
        <div class="ws-editor"><b>Cart.swift</b>${code('let total = price + tax')}${code('return total')}</div>
        <div class="ws-preview"><b>Preview</b><div class="ws-mini-art"></div></div>
        <div class="ws-output">${icon('bolt')}${s.active?result:'Task output'}</div>
      </div>`+
      row(action('try',s.active?'Restore panes':'Try rule'),hint(s.active?layouts[s.layout]+' applied':'Local layout preview'))
  }, (s,k)=>{s.active=k==='try'&&!s.active})

const components = demo('11','Replaceable components',
  'Change the editor toolbar for each language. Switch between files to see your choices follow the source.',
  {file:0,swift:0,web:1}, s=>{
    const key=s.file?'web':'swift'
    const tools=[['branch','Run','Debug','Breakpoints'],['screen','Preview','Inspect','Refresh'],['file','Outline','Search','Symbols']]
    const [symbol,...items]=tools[s[key]]
    return choices('file',s.file,['Cart.swift','Store.ts'])+
      `<div class="ws-window">
        <div class="ws-tools">${icon(symbol)}${items.map(t=>`<span>${t}</span>`).join('')}</div>
        <div class="ws-source">${code(s.file?'export function cart() {':'func cart() -> String {')}
        ${code('  return "Summit"')}${code('}')}</div></div>`+
      row(field(key,s.file?'TypeScript toolbar':'Swift toolbar',s[key],['Debug','Web tools','Code index']),action('cycle','Swap toolbar'))
  },(s,k)=>{if(k==='cycle'){const file=s.file?'web':'swift';s[file]=(s[file]+1)%3}})

const share = demo('12','Shareable workspaces',
  'Package a layout, appearance or rule for another project. Inspect what the receiving workspace would get.',
  {panes:true,look:true,focus:false,after:false}, s=>{
    const labels={panes:'Split layout',look:'Silk theme',focus:'Test focus'}
    const count=selectedKeys(s,labels).length
    return grid(box(title('package','Include in package'),...Object.keys(labels).map(k=>check(k,labels[k],s[k]))),
      box(title('screen',s.after?'After import':'Local workspace'),
        `<div class="ws-scene ${s.after&&s.look?'ws-silk':''}"><span>Editor</span>${s.after&&s.panes?'<span>Shell</span>':''}</div>`,
        hint(s.after&&s.focus?'Test focus imported disabled':'No active rules')))+
      row(action('preview',s.after?'View original':'Preview import',!count),hint(`${count} item${count===1?'':'s'} · No project files`))+
      code(`review.atlas-share.json · ${selectedKeys(s,labels).map(k=>labels[k]).join(' / ')||'Empty'}`)
  },(s,k)=>{s.after=k==='preview'?!s.after:false})

const container = demo('13','Linux environments',
  'Configure a temporary container and inspect its project access. Native sessions require Docker and a trusted local image.',
  {image:0,access:1,network:false,started:false},s=>{
    const images=['Python','Ubuntu','Rust','Node']
    const mounts=['No project','Read only','Writable']
    return row(field('image','Image',s.image,images),field('access','Project mount',s.access,mounts))+
      box(row(title('chip',images[s.image]+' · Linux'),stamp(s.network?'Bridge network':'Offline',!s.network)),
        check('network','Allow outbound connections',s.network),
        `<div class="ws-console">${code('Project   '+(s.access?'/workspace':'Unmounted'))}
        ${code('Access    '+mounts[s.access])}
        ${code(s.started?['Write test · Project unavailable','Write test · Read-only mount','Write test · Changes would persist'][s.access]:'Write test · Waiting')}</div>`)+
      row(action('write',s.started?'Clear output':'Test a write'),hint('Simulated mount · 2 CPUs · 2 GiB'))
  },(s,k)=>{s.started=k==='write'&&!s.started})

const fork = demo('14','Snapshots and forks',
  'Try two independent database migrations on copies of Orbit. Each branch keeps its own schema.',
  {radius:false,moons:false},s=>{
    const branch = (key,label,version,schema) =>box(row(title('branch',label),hint(s[key]?version:'v1')),
      code(s[key]?schema:'planets · id, name'),action(key,s[key]?'Discard changes':'Run '+key+'.sql',false,s[key]))
    return `<div class="ws-root">${row(title('disk','Orbit · v1'),stamp('Original unchanged'))}${hint('planets · id, name')}</div>
      <svg class="ws-tree" viewBox="0 0 320 34" preserveAspectRatio="none" aria-hidden="true">
       <path d="M160 0V7 Q160 15 152 15H88 Q80 15 80 23V34M160 6Q160 15 168 15H232Q240 15 240 23V34"/>
      </svg>`+
      grid(branch('radius','Radius','v2','planets + radius_km'),branch('moons','Moons','v3','planets + moons'))+
      hint(`${Number(s.radius)+Number(s.moons)} of 2 forks changed`)
  },(s,k)=>{s[k]=!s[k]})

const replay = demo('15','Comparison and replay',
  'Replay a $50 order against two delivery rules. Set the mock fee to zero to see when both implementations agree.',
  {fee:1,count:0,last:1},s=>{
    const fees=[0,5,9]
    const fee=fees[s.last]
    function total(heading,rule,amount) {
      return box(title('file',heading),code(rule),`<strong class="ws-price">${money(50+amount)}</strong>`,
        stamp(amount?'Fee charged':'Free delivery',!amount))
    }
    return row(field('fee','Mock delivery fee',s.fee,fees.map(money)),action('again','Replay order'))+
      (s.last!==s.fee?hint('Replay to use the new fee. Previous totals shown below.'):'')+
      grid(total('Version A','free if order > 50',fee),total('Version B','free if order ≥ 50',0))+
      row(title('sync','Run '+(s.count+1)),hint(fee?`Difference of ${money(fee)} · Version B passes`:'Both totals match · 2 tests passed'))
  },(s,k)=>{if(k==='again'){s.last=s.fee;s.count++}})

const agents = demo('16','Agent workspaces',
  'Review each proposed edit from a sample agent fork. Import only the changes you want and check the fee boundary.',
  {fix:true,label:false,note:false,applied:false},s=>{
    const count=selectedKeys(s,{fix:1,label:1,note:1}).length
    const fixed=s.applied&&s.fix
    return grid(box(title('branch','Courier · Proposal'),
      check('fix','Fix $50 boundary',s.fix),check('label','Rename fee label',s.label),check('note','Create NOTES.md',s.note)),
      box(title('file','Local copy'),code((s.applied&&s.label?'delivery':'fee')+' = total '+(fixed?'≥':'>')+' 50 ? 0 : 5'),
        hint(s.applied&&s.note?'2 files · NOTES.md added':'1 file · delivery.js'),
        row(...[49,50,51].map(n=>stamp('$'+n+(n===50&&!fixed?' ✕':' ✓'),n!==50||fixed)))))+
      row(action('apply',s.applied?'Undo import':'Import selected',!count),hint(s.applied?`${count} change${count===1?'':'s'} applied to sample` :count?'Ready for review':'Select a change to include it'))
  },(s,k)=>{s.applied=k==='apply'&&!s.applied})

const experiments = demo('17','Parallel experiments',
  'Compare three ways to pack eight samples per packet. Inspect the same five checks on each fork, then keep a passing result.',
  {method:0,kept:false},s=>{
    const tests=[0,1,7,8,9]
    const answers=[0,1,1,1,2]
    const trials=[
      ['Extra packet','max(1, ceil(n / 8))',n=>Math.max(1,Math.ceil(n/8))],
      ['Integer offset','floor((n + 7) / 8)',n=>Math.floor((n+7)/8)],
      ['Ceiling','ceil(n / 8)',n=>Math.ceil(n/8)]
    ]
    const trial = trials[s.method]
    const passes=(method,i)=>method[2](tests[i])===answers[i]
    return `<div class="ws-runners">${trials.map((t,i)=>`<button type="button" data-pick="method" data-value="${i}" aria-pressed="${s.method===i}">${t[0]}
        <span class="ws-cases">${tests.map((_,n)=>`<i class="${passes(t,n)?'':'ws-fail'}"></i>`).join('')}</span>
        ${tests.filter((_,n)=>passes(t,n)).length}/5</button>`).join('')}</div>`+
      box(code('packets = '+trial[1]),hint('Samples    '+tests.join('    ·    ')),code('Packets    '+tests.map(n=>trial[2](n)).join('    ·    ')))+
      row(action('pick',s.kept?'Undo selection':'Keep result',!s.method),hint(!s.method?'Zero samples should require zero packets':s.kept?trial[0]+' selected':'All five checks pass'))
  },(s,k)=>{s.kept=k==='pick'&&!s.kept})

const catalog = demo('18','Community catalog',
  'Explore versions of the bundled Beacon review tools. Compare permissions before installing an update or rolling back in this sample project.',
  {target:2,current:0,allowed:true}, s=>{
    const versions=['1.0.0','1.1.0','2.0.0']
    const sameQueue=(s.current===2)===(s.target===2)
    const grant=sameQueue&&s.allowed
    return row(title('package','Beacon'),hint('Installed '+versions[s.current]),stamp('Bundled example'))+
      choices('target',s.target,versions)+
      box(title('shield','Review queue access'),
        hint(s.target===2?'Reads your task list and open file names':'Reads your task list'),
        check('allowed','Allow this version’s queue',s.allowed),
        hint(s.target===s.current?'Current version':sameQueue&&grant?'Same queue · Existing permission retained':sameQueue?'Queue disabled':'Changed queue · Review permission'))+
      row(action('install',s.target===s.current?'Installed':s.target<s.current?'Roll back':'Update',s.current===s.target),hint('Only this demo changes'))
  },(s,k)=>{
    if(k==='target' && ((s.current===2)!==(s.target===2)))s.allowed=false
    if(k==='install')s.current=s.target
  })

const remote = demo('19','Remote machines',
  'Follow a simulated build, detach and reconnect by job ID. In Atlas, you can run builds on your own paired SSH host.',
  {stage:0,job:742},s=>{
    const labels=['Start build','Detach','Reconnect','View report','New build']
    const status=['Ready','Building','Detached','Complete','Report']
    const consoleLines=['Ready to send 2 inputs','Checking sample 1 of 6','Build continues on the host','6 checks complete · dist/report.json','{ "samples": 6, "total": 108 }']
    return `<div class="ws-route ${s.stage!==2?'ws-connected':''}">${title('screen','Mac')}<span></span>${title('chip','Build host')}</div>`+
      box(row(title('bolt','Comet · #'+s.job),stamp(status[s.stage],s.stage!==2)),
        `<div class="ws-steps">${Array.from({length:6},(_,i)=>`<i style="--n:${i}" class="${s.stage===1&&i===0 || s.stage>=3?'ws-lit':''}"></i>`).join('')}</div>`,
        `<div class="ws-console">${code('comet.py   samples.json')}${code(consoleLines[s.stage])}</div>`)+
      row(action('next',labels[s.stage]),hint(s.stage===2?'Build history · #'+s.job:'Simulation · No connection opened'))
  },s=>{s.stage=(s.stage+1)%5;if(s.stage===0)s.job++})

const linux = demo('20','Linux edition',
  'Move a workspace layout between platforms. The separate Linux edition can restore panes from a shared workspace file.',
  {layout:1,imported:false,terminal:false},s=>{
    const names=['One pane','Two panes','Three panes']
    return choices('layout',s.layout,names)+
      `<div class="ws-window">
        ${row(title('screen',s.imported?'Linux · Imported':'Mac · Summit'),hint('atlas.workspace.json'))}
        <div class="ws-scene ws-silk ws-portable">
          <span>main.swift${code('let peak = 4478')}</span>
          ${s.layout>0?`<span>README.md${code('# Summit')}</span>`:''}
          ${s.layout===2?`<span>Terminal${code(s.terminal?'$ ▍':'Stopped')}</span>`:''}
        </div></div>`+
      row(action('transfer',s.imported?'Return to Mac':'Import on Linux'),
        s.imported&&s.layout===2?action('terminal',s.terminal?'Stop terminal':'Start terminal',false,true):hint('Layout only · Files stay local'))
  },(s,k)=>{
    if(k==='transfer')s.imported=!s.imported
    s.terminal=k==='terminal'&&!s.terminal
  })

const desktop = demo('21','Atlas Desktop',
  'Preview the optional Linux desktop and its recovery mode. Switch the bundled IDE version without replacing the guest’s files.',
  {current:true,recovery:false},s=>{
    const version=s.current?'0.33.0':'0.32.0'
    return `<div class="ws-desktop ${s.recovery?'ws-safe':'ws-silk'}">
        ${row(title('screen',s.recovery?'Recovery':'Atlas Desktop'),hint('Offline VM'))}
        <div class="ws-float">${title('package','Atlas '+version)}
        ${code(s.recovery?'Safe IDE':'Orbit / orbit.py')}
        ${hint(s.recovery?'Guest tools available':'Project pinned')}</div>
        <div class="ws-dock" aria-hidden="true">${['screen','file','package','disk','chip'].map(icon).join('')}</div>
      </div>`+
      row(action('switch',s.current?'Roll back IDE':'Update IDE'),action('mode',s.recovery?'Normal boot':'Recovery boot',false,true))+
      hint('Boot preview · Orbit files preserved · Separate image required')
  },(s,k)=>{if(k==='mode')s.recovery=!s.recovery;else s.current=!s.current})

const lab = demo('22','Desktop Lab',
  'Configure an optional Linux guest on Apple silicon. Compare a second profile on the same disk with an independent fork.',
  {preset:1,display:1,disk:0,created:false},s=>{
    const presets=['Light','Balanced','Build']
    const [cpu,ram]=[[2,2],[4,4],[8,8]][s.preset]
    const displays=['1280 × 800','1920 × 1080','3840 × 2160']
    return choices('preset',s.preset,presets)+
      grid(box(title('chip','Guest profile'),
        `<div class="ws-chip">${Array.from({length:8},(_,i)=>`<i class="${i<cpu?'ws-lit':''}" style="--n:${i}"></i>`).join('')}</div>`,
        hint(`${cpu} CPUs · ${ram} GiB sample`),field('display','Display',s.display,displays)),
        box(title('disk','Storage'),
          field('disk','Copy type',s.disk,['Duplicate profile','Fork disk']),
          code(s.created?(s.disk?'Orbit → Disk B':'Orbit → Disk A'):'Original → Disk A'),
          hint(s.disk?'Independent files and checkpoints':'Shared files and checkpoints')))+
      row(action('create',s.created?'Remove preview':'Preview copy'),hint(s.created?`2 profiles · ${s.disk?'2 disks':'1 disk'}`:'Profile preview only'))
  },(s,k)=>{s.created=k==='create'&&!s.created})

const bridge = demo('23','Project Bridge',
  'Review a handoff to the optional offline Linux desktop. Select sample files, inspect returned edits and merge them into a fresh copy.',
  {py:true,json:true,readme:false,review:false,saved:false},s=>{
    const files={py:['orbit.py','print(radius)','print(round(radius))'],json:['orbit.json','"radius_km": 7000','"radius_km": 7400'],readme:['README.md','# Orbit','# Orbit · Linux']}
    const keys=Object.keys(files)
    const selected=selectedKeys(s,files)
    const bytes=selected.reduce((sum,k)=>sum+new TextEncoder().encode(files[k][1]).length,0)
    return `<div class="ws-route ws-connected">${title('screen',s.review?'Linux':'Mac')}<span></span>${title('disk',s.review?'Mac':'Linux')}</div>`+
      box(title('file',s.saved?'Merged copy':s.review?'Return · Review changes':'Orbit · Send selection'),
        ...(s.review?selected:keys).map(k=>{
          const [name,before,after]=files[k]
          if(!s.review)return check(k,name,s[k],new TextEncoder().encode(before).length+' B')
          return `<div class="ws-diff">${hint(name)}${s.saved?'':code('− '+before)}${code('+ '+after)}</div>`
        }))+
      row(s.saved?action('reset','New transfer'):s.review?action('merge','Merge into copy'):action('send','Preview return',!selected.length),
        s.review&&!s.saved?action('back','Edit selection',false,true):hint(s.saved?'Original untouched':`${bytes} bytes · Sample files`))
  },(s,k)=>{
    if(k==='merge')s.saved=true
    if(k==='send'||k==='back')s.review=k==='send'
  })

export default [
  interfaceDemo, reactive, components, share, container, fork, replay, agents, experiments,
  catalog, remote, linux, desktop, lab, bridge
]
