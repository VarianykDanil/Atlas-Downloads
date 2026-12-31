// Summit Park is a browser-only simulation. The only editable code token
// is a comparison operator. No source is evaluated and no tools are launched.
const packs=[
  {name:'TypeScript / React',badge:'TS',file:'admission.ts',runtimes:['Node 22.18','Node 24'],server:'TypeScript Language Server',
   command:'node --test',start:'export function canRide(height: number) {',indent:'  ',end:'}',hint:'boolean'},
  {name:'Python',badge:'Py',file:'admission.py',runtimes:['Python 3.13','Python 3.12 · .venv'],server:'Pyright',
   command:'python3 -B -m unittest discover -v',start:'def can_ride(height: int):',indent:'    ',end:'',hint:null},
  {name:'Swift',badge:'Sw',file:'Admission.swift',runtimes:['Swift 6 · Xcode','Swift 6 · CLI tools'],server:'SourceKit-LSP',
   command:'swift test',start:'func canRide(_ height: Int) -> Bool {',indent:'  ',end:'}',hint:'Bool'}
]
const rules={'>':h=>h>120,'>=':h=>h>=120,'<':h=>h<120,'<=':h=>h<=120}
const heights=[119,120,121]
const expected=h=>h>=120
const answer=b=>b?'Admit':'Wait'
const icon=name=>'<svg class="icon" aria-hidden="true"><use href="#'+name+'"/></svg>'
export default {mount(host){
  const app=document.createElement('div')
  app.className='lp61'
  app.innerHTML=
    '<div class="lp-languages" role="group" aria-label="Choose a language pack">'+packs.map((p,i)=>
      '<button data-pack="'+i+'"><b aria-hidden="true">'+p.badge+'</b>'+p.name+'</button>').join('')+'</div>'+
    '<div class="lp-shell">'+
      '<div class="lp-toolbar">'+
        '<div class="lp-project"><svg aria-hidden="true" viewBox="0 0 42 42"><path d="m5 31 14-23 8 14 4-6 8 15Z"/><path d="m13 18 4 3 3-4 5 3"/></svg>'+
        '<div><strong>Summit Park</strong><span class="lp-state"></span></div></div>'+
        '<button data-server></button><button data-run class="primary"></button>'+
      '</div>'+
      '<div class="lp-tabs" role="group" aria-label="Pack settings">'+['Overview','Toolchain','Editor','Tests'].map(t=>
        '<button>'+t+'</button>').join('')+'</div>'+
      '<div class="lp-area">'+
        '<div data-view="Overview">'+
          '<div class="lp-source">'+
            '<div class="lp-filename">'+icon('code')+'<span></span><small>Minimum 120 cm</small></div>'+
            '<div class="lp-line"><i>1</i><code data-start></code></div>'+
            '<div class="lp-line"><i>2</i><code><span data-indent></span><em>return</em> height '+
              '<select aria-label="Edit height comparison" data-op><option>&gt;</option><option>&gt;=</option><option>&lt;</option><option>&lt;=</option></select>'+
              ' <b>120</b><span class="lp-hint"></span></code></div>'+
            '<div class="lp-line" data-end><i>3</i><code>}</code></div>'+
          '</div>'+
          '<div class="lp-checks">'+heights.map((h,i)=>
            '<button data-height="'+i+'"><span>'+h+' cm</span><small></small>'+icon('next')+'</button>').join('')+'</div>'+
        '</div>'+
        '<div data-view="Toolchain" hidden>'+
          '<label>Runtime <select data-runtime></select></label>'+
          '<label>Language server <select data-lsp><option></option><option>Off</option></select></label>'+
          '<p>These are sample tools. Changing the runtime or server disconnects the simulated session. Start it again to use the selected server.</p>'+
        '</div>'+
        '<div data-view="Editor" hidden>'+
          '<label><input type="checkbox" data-hints> Show return type hints</label>'+
          '<label><input type="checkbox" data-jump> Jump to the rule when a test fails</label>'+
          '<p>Hints in this example use the simulated language server. The comparison on line 2 is editable even when the server is off.</p>'+
          '<button data-open>Open source '+icon('arrow')+'</button>'+
        '</div>'+
        '<div data-view="Tests" hidden>'+
          '<p>Sample command <code></code></p>'+
          '<fieldset><legend>Choose the heights to check</legend>'+heights.map((h,i)=>
            '<label><input data-check="'+i+'" type="checkbox">'+h+' cm · '+answer(expected(h))+'</label>').join('')+'</fieldset>'+
        '</div>'+
      '</div>'+
      '<div class="lp-footer"><span role="status" aria-live="polite"></span><button data-new>'+icon('reset-icon')+' New sample</button></div>'+
    '</div>'
  host.append(app)
  const one=s=>app.querySelector(s)
  const all=s=>[...app.querySelectorAll(s)]
  const select=one('[data-op]'),runtime=one('[data-runtime]'),lsp=one('[data-lsp]')
  const hints=one('[data-hints]'),jump=one('[data-jump]'),checks=all('[data-check]')
  const run=one('[data-run]'),server=one('[data-server]'),status=one('[role=status]')
  const fresh=()=>({runtime:0,server:0,online:false,hints:true,jump:false,op:'>',test:[true,true,true],tested:false})
  const profiles=packs.map(fresh)
  let active=0,current,pack,job=null
  function view(page){
    for(const tab of all('.lp-tabs button'))tab.setAttribute('aria-pressed',String(tab.textContent===page))
    for(const el of all('[data-view]'))el.hidden=el.dataset.view!==page
  }
  function openLine(){
    view('Overview')
    select.focus({preventScroll:true})
  }
  function refresh(note){
    const checked=current.test.filter(Boolean).length
    const busy=job!==null
    const tested=current.tested
    let failed=0
    app.dataset.language=active
    app.dataset.running=busy
    one('.lp-state').textContent=pack.runtimes[current.runtime]+(current.online?' · Connected':'')
    server.textContent=current.online?'Stop server':'Start server'
    server.disabled=busy || current.server===1
    run.innerHTML=busy?'Cancel':icon('play')+' Run tests'
    run.disabled=!checked
    for(const field of all('select,input,[data-pack],[data-new]'))field.disabled=busy
    hints.disabled=busy||!pack.hint
    one('.lp-hint').textContent=current.online&&current.hints&&pack.hint?' → '+pack.hint:''
    all('[data-height]').forEach((button,i)=>{
      const height=heights[i],actual=rules[current.op](height),enabled=current.test[i]
      const pass=actual===expected(height)
      if(enabled&&!pass)failed++
      const result=!enabled?'Skipped':busy?'Running…':tested?(pass?'Passed':'Failed'):expected(height)?'Can enter':'Must wait'
      button.dataset.result=enabled&&tested?(pass?'pass':'fail'):''
      button.querySelector('small').textContent=result
      button.setAttribute('aria-label',height+' cm, '+result+'. Go to line 2')
    })
    const result=failed?failed+' failed · Open a failed check to edit the rule.':checked+' passed · All selected heights match.'
    status.textContent=note||(!checked?'Choose at least one check in Tests.':tested?result:'Run the tests to check the height rule.')
  }
  function load(index){
    active=index
    current=profiles[index]
    pack=packs[index]
    all('[data-pack]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===active)))
    runtime.replaceChildren(...pack.runtimes.map(x=>new Option(x)))
    runtime.selectedIndex=current.runtime
    lsp.options[0].textContent=pack.server
    lsp.selectedIndex=current.server
    hints.checked=Boolean(pack.hint)&&current.hints
    one('[data-view=Editor] p').textContent=pack.hint
      ? 'The simulated server supplies type hints. You can edit line 2 with the server off.'
      : 'Pyright offers type information on hover in Atlas. It does not provide inlay hints.'
    jump.checked=current.jump
    select.value=current.op
    one('.lp-filename span').textContent=pack.file
    one('[data-start]').textContent=pack.start
    one('[data-indent]').textContent=pack.indent
    one('[data-end]').hidden=!pack.end
    one('[data-view=Tests] code').textContent=pack.command
    checks.forEach((el,i)=>el.checked=current.test[i])
    view('Overview')
    refresh()
  }
  all('[data-pack]').forEach((b,i)=>{b.onclick=()=>load(i)})
  for(const b of all('.lp-tabs button'))b.onclick=()=>view(b.textContent)
  one('[data-open]').onclick=openLine
  one('[data-new]').onclick=()=>{
    Object.assign(current,{op:'>',tested:false})
    load(active)
    refresh('Fresh sample opened. Pack settings kept.')
  }
  lsp.onchange=runtime.onchange=()=>{
    current.runtime=runtime.selectedIndex
    current.server=lsp.selectedIndex
    current.online=current.tested=false
    refresh(current.server?'Server off. Tests can still run.':'Tools changed. Start the server when ready.')
  }
  hints.onchange=()=>{current.hints=hints.checked;refresh()}
  jump.onchange=()=>{current.jump=jump.checked;refresh()}
  server.onclick=()=>{
    current.online=!current.online
    refresh(current.online?pack.server+' connected.':'Server stopped.')
  }
  checks.forEach((el,i)=>{el.onchange=()=>{
    current.test[i]=el.checked
    current.tested=false
    refresh()
  }})
  all('[data-height]').forEach((button,i)=>{button.onclick=()=>{
    const h=heights[i]
    openLine()
    status.textContent=h+' cm · Expected '+answer(expected(h))+' · Current rule gives '+answer(rules[current.op](h))+'.'
  }})
  select.onchange=()=>{
    current.op=select.value
    current.tested=false
    refresh('Rule changed. Run the tests again.')
  }
  run.onclick=()=>{
    if(job!==null){
      clearTimeout(job)
      job=null
      refresh('Run cancelled.')
      return
    }
    current.tested=false
    view('Overview')
    // Safari leaves mouse-clicked buttons unfocused. Track focus so a
    // subsequent deliberate move can still suppress the editor jump.
    run.focus({preventScroll:true})
    job=setTimeout(()=>{
      job=null
      current.tested=true
      refresh()
      if(current.jump&&one('[data-result=fail]')&&document.activeElement===run)openLine()
    },800)
    refresh('Running '+pack.command+' in the simulation…')
  }
  load(0)
  return ()=>clearTimeout(job)
}}
