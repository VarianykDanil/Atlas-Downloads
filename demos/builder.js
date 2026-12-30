// All edits stay in the demo. Source excerpts are text, never injected HTML.
const presets=[['Mint','#76f2d4'],['Sky','#87cfff'],['Iris','#b8a3ff'],['Rose','#ff9db7'],['Apricot','#ffbb84']]
const original={
  title:'Today’s orbit',subtitle:'Daily habits',field:'New habit',action:'Add habit',
  habits:['Morning walk','Read 10 pages','Practice guitar'],
  accent:0,radius:14
}
const names={title:'App title',subtitle:'Subtitle',field:'Placeholder',action:'Button label'}
const icon=key=>'<svg aria-hidden="true" class="icon"><use href="#'+key+'"/></svg>'
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')

function snippets(d){
  return [
    ':root {',
    '  --accent: '+presets[d.accent][1]+';',
    '  --radius: '+d.radius+'px;',
    '}',
    '<h1>'+escape(d.title)+'</h1>',
    '<p>'+escape(d.subtitle)+'</p>',
    ...d.habits.map((s,i)=>'<label><input type="checkbox"'+(i===0?' checked':'')+'>'+escape(s)+'</label>'),
    '<input placeholder="'+escape(d.field)+'">',
    '<button>'+escape(d.action)+'</button>'
  ]
}

function mount(host){
  const lab=document.createElement('div')
  lab.className='orb-lab'
  lab.innerHTML=[
    '<div class="orb-bar">',
    '<div class="orb-tabs" role="group" aria-label="Builder mode">',
    '<button class="orb-design">'+icon('app-builder')+'Design</button>',
    '<button class="orb-play">'+icon('play')+'Play</button></div>',
    '<button class="orb-size" aria-label="Narrow preview" title="Narrow preview" aria-pressed="false">',
    '<svg aria-hidden="true" class="icon" viewBox="0 0 24 24"><rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18.5h2"/></svg></button>',
    '<button class="orb-undo" aria-label="Undo design change" title="Undo design change" disabled>'+icon('reset-icon')+'</button>',
    '</div>',
    '<div class="orb-grid">',
    '<div class="orb-canvas"><div class="orb-app">',
    '<div class="orb-head"><div class="orb-titles"><button data-key="title"></button><button data-key="subtitle"></button></div>',
    '<div class="orb-meter" role="progressbar" aria-label="Daily progress" aria-valuemin="0"><svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="26"/><circle class="orb-arc" cx="30" cy="30" r="26" pathLength="100"/></svg><span></span></div></div>',
    '<div class="orb-list"></div>',
    '<div class="orb-compose"><button data-key="field"></button><input aria-label="Add a new habit" maxlength="28" autocomplete="off" hidden><button data-key="action"></button></div>',
    '</div></div>',
    '<div class="orb-panel">',
    '<div class="orb-tabs" role="group" aria-label="Inspector">',
    '<button class="orb-inspect">Layer</button><button class="orb-code">Source</button><button class="orb-diff">Changes</button></div>',
    '<div class="orb-settings">',
    '<label><span class="orb-label"></span><input class="orb-text" type="text" autocomplete="off" spellcheck="false"></label>',
    '<div><div class="orb-caption">Theme accent <code class="orb-hex"></code></div>',
    '<div class="orb-colors" role="group" aria-label="App accent">'+presets.map(([name,color])=>
      '<button title="'+name+'" aria-label="'+name+'" style="--chip:'+color+'">'+icon('check')+'</button>').join('')+'</div></div>',
    '<label><span class="orb-caption">Corner radius <code class="orb-value"></code></span><input class="orb-radius" type="range" min="0" max="24" step="1"></label>',
    '</div>',
    '<div class="orb-source" hidden><p class="orb-summary"></p><pre tabindex="0" aria-label="Generated CSS and HTML excerpts"></pre></div>',
    '</div>',
    '<div class="orb-test" hidden><div>'+icon('play')+'<strong>Play mode</strong></div><p>Add a habit or tick a row. Return to Design to leave this trial and edit your app.</p><p role="status" class="orb-status"></p><button class="orb-restart">Restart trial</button></div>',
    '</div>'
  ].join('')
  host.append(lab)
  const q=s=>lab.querySelector(s),all=s=>Array.from(lab.querySelectorAll(s))
  const get=name=>q('.orb-'+name)
  const trial=q('.orb-compose input'),text=get('text'),slider=get('radius')
  const undo=get('undo'),submit=q('[data-key="action"]')
  const base=snippets(original),history=[]
  let state={...original,habits:original.habits.slice()},selected='title',playing=false
  let habits=[],done=[],editing='',panel='inspect'

  function updateSource(){
    const pre=q('.orb-source pre')
    pre.replaceChildren()
    let count=0
    function line(content,kind){
      const row=document.createElement('span')
      row.className=kind
      row.textContent=content
      pre.append(row)
    }
    snippets(state).forEach((s,i)=>{
      if(s===base[i]){
        if(panel==='code')line(s,'')
      }
      else{
        ++count
        if(panel==='code')line(s,'')
        else{
          line('− '+base[i],'orb-old')
          line('+ '+s,'orb-new')
        }
      }
    })
    get('summary').textContent=panel==='code'?'CSS and HTML excerpts':
      count===0?'No changes yet. Select a label or change the theme in Layer.':
      count===1?'1 changed line':count+' changed lines'
    pre.hidden=panel==='diff'&&count===0
    pre.scrollTop=0
  }

  function inspector(tab){
    editing=''
    panel=tab
    get('settings').hidden=panel!=='inspect'
    get('source').hidden=panel==='inspect'
    for(const key of ['inspect','code','diff'])get(key).setAttribute('aria-pressed',panel===key)
    if(panel!=='inspect')updateSource()
  }

  function value(key){
    return key in state ? state[key] : state.habits[+key]
  }
  function select(key){
    selected=key
    inspector('inspect')
    all('[data-key]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.key===key))
    get('label').textContent=names[key]||'Habit '+(+key+1)
    text.maxLength=key==='action'?10:28
    text.value=value(key)
  }

  function draw(){
    const color=presets[state.accent][1]
    lab.style.setProperty('--orb-accent',color)
    lab.style.setProperty('--orb-radius',state.radius+'px')
    slider.value=state.radius
    slider.setAttribute('aria-valuetext',state.radius+' pixels')
    get('value').textContent=state.radius+'px'
    get('hex').textContent=color
    all('.orb-colors button').forEach((el,i)=>el.setAttribute('aria-pressed',i===state.accent))
    all('[data-key]').forEach(el=>{
      const key=el.dataset.key
      const label=value(key)||original[key]||original.habits[+key]
      if(key in names)el.textContent=label
      else el.querySelector('span').textContent=label
      if(playing)el.removeAttribute('aria-label')
      else el.setAttribute('aria-label','Edit '+(names[key]||'habit '+(+key+1))+' · '+label)
    })
    undo.disabled=playing||!history.length
    if(panel!=='inspect')updateSource()
  }

  function change(prop,next,group=false){
    if(playing||next===value(prop))return
    if(!group||editing!==prop){
      history.push({state,selected})
      if(history.length>40)history.shift()
    }
    editing=group?prop:''
    state={...state,habits:state.habits.slice()}
    if(prop in state)state[prop]=next
    else state.habits[+prop]=next
    draw()
  }
  // Commit a fallback when the label has been emptied during typing.
  function editLabel(){
    change(selected,text.value.trim()||original[selected]||original.habits[+selected],true)
  }
  text.oninput=editLabel
  text.onblur=()=>{text.value=value(selected);editing=''}
  text.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)text.blur()}
  slider.oninput=()=>change('radius',+slider.value,true)
  slider.onchange=()=>{editing=''}
  all('.orb-colors button').forEach((el,i)=>el.onclick=()=>change('accent',i))
  undo.onclick=()=>{
    if(!history.length||playing)return
    const entry=history.pop()
    state=entry.state
    const previous=panel
    select(entry.selected)
    if(previous!=='inspect')inspector(previous)
    draw()
  }
  get('size').onclick=()=>{
    const narrow=lab.classList.toggle('orb-narrow')
    get('size').setAttribute('aria-pressed',narrow)
  }
  for(const key of ['inspect','code','diff'])get(key).onclick=()=>inspector(key)

  function progress(){
    const n=done.filter(Boolean).length,total=done.length
    get('arc').style.strokeDashoffset=100-100*n/total
    get('meter').setAttribute('aria-valuemax',total)
    get('meter').setAttribute('aria-valuenow',n)
    q('.orb-meter span').textContent=n+'/'+total
    get('status').textContent=(n===total?'All done! ':n+' of '+total+' complete. ')+(total>=8?'Trial limited to eight habits.':'')
  }
  function addRow(label,i){
    const row=document.createElement('button')
    row.innerHTML='<i>'+icon('check')+'</i><span></span>'
    row.querySelector('span').textContent=label
    row.classList.toggle('orb-done',done[i])
    if(playing){
      row.setAttribute('role','checkbox')
      row.setAttribute('aria-checked',done[i])
      row.onclick=()=>{
        done[i]=!done[i]
        row.classList.toggle('orb-done',done[i])
        row.setAttribute('aria-checked',done[i])
        progress()
      }
    }else row.dataset.key=i
    get('list').append(row)
  }
  function addHabit(){
    const label=trial.value.trim()
    if(!playing||!label||habits.length>=8)return
    const index=habits.push(label)-1
    done.push(false)
    addRow(label,index)
    trial.value=''
    trial.disabled=habits.length>=8
    submit.disabled=true
    progress()
    if(!trial.disabled)trial.focus({preventScroll:true})
    else get('list').lastChild.focus({preventScroll:true})
  }
  function mode(on){
    playing=on
    lab.classList.toggle('orb-playing',on)
    get('play').setAttribute('aria-pressed',on)
    get('design').setAttribute('aria-pressed',!on)
    get('panel').hidden=on
    get('test').hidden=!on
    q('[data-key="field"]').hidden=on
    trial.hidden=!on
    trial.value=''
    trial.placeholder=state.field
    trial.disabled=false
    submit.disabled=on
    habits=state.habits.slice()
    done=habits.map((_,i)=>i===0)
    get('list').replaceChildren()
    habits.forEach(addRow)
    all('[data-key]').forEach(el=>{
      el.removeAttribute('aria-pressed')
      el.disabled=on
    })
    if(!on)select(selected)
    draw()
    progress()
  }
  get('app').onclick=e=>{
    const el=e.target.closest('button[data-key]')
    if(!el)return
    if(!playing)select(el.dataset.key)
    else if(el===submit)addHabit()
  }
  trial.oninput=()=>{submit.disabled=!trial.value.trim()||habits.length>=8}
  trial.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)addHabit()}
  get('play').onclick=()=>{if(!playing)mode(true)}
  get('restart').onclick=()=>mode(true)
  get('design').onclick=()=>{if(playing)mode(false);else inspector('inspect')}
  mode(false)
}

export default [{
  id:'50',name:'Visual App Builder',
  description:'Select a label in Orbit. Edit it in Layer, compare the code in Changes and press Play to try your habit tracker.',
  mount
}]
