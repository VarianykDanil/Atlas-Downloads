// A mounted demo owns all of its profile data. No account, storage or IDE connection.
const tools={
  explorer:['Code Explorer','Visual Code Explorer','code','#72c9ff'],
  intelligence:['Intelligence','Atlas Intelligence','intelligence','#d4abff'],
  database:['Database','Database Studio Pro','db','#8af1ce'],
  api:['API Studio','API Studio','network','#ffb699'],
  tests:['Test Lab','Test Lab','check','#98bfff'],
  pair:['Multiplayer','Multiplayer Workspace','multiplayer','#ffabd2'],
  runtime:['Runtime','Runtime Explorer','pulse','#87edff'],
  travel:['Time Travel','Time Travel Debugger','reset-icon','#d4abff'],
  logs:['Log Studio','Log Studio','menu','#ffbf94'],
  traces:['Trace Studio','Trace Studio','trace','#85c6ff'],
  speed:['Performance','Performance Studio','speed','#8af1ce'],
  infra:['Infra Studio','Infrastructure Studio','infra','#96e7ff'],
  monitor:['Live Monitor','Live Monitor','pulse','#8af1ce'],
  metrics:['Metrics','Metrics Studio','speed','#ffbf94'],
  reliability:['Reliability','Reliability Studio','check','#96bbff'],
  coverage:['Coverage','Coverage Studio','trace','#d4abff'],
  bridge:['Project Bridge','Project Bridge','link','#ffabd2'],
  inspector:['UI Inspector','Live UI Inspector','zoom','#ffbf94']
}
const profiles=[
  ['Build',['explorer','intelligence','database','api','tests','pair']],
  ['Debug',['runtime','travel','tests','logs','traces','speed']],
  ['Deliver',['infra','monitor','metrics','reliability','coverage','bridge']]
]
const icon=id=>'<svg class="icon" aria-hidden="true"><use href="#'+id+'"/></svg>'
const button=label=>{
  const node=document.createElement('button')
  node.type='button'
  node.setAttribute('aria-label',label)
  node.title=label
  return node
}

function mount(host){
  const box=document.createElement('div')
  box.className='atlas-home'
  box.innerHTML=`
    <div class="ah-head">
      <div class="ah-profiles" role="group" aria-label="Starter profiles"></div>
      <select class="ah-custom" aria-label="Saved profiles" hidden></select>
      <div class="ah-modes" role="group" aria-label="View">
        <button aria-label="Grid view" title="Grid view">${icon('engine')}</button>
        <button aria-label="List view" title="List view">${icon('menu')}</button>
      </div>
    </div>
    <div class="ah-panes">
      <div class="ah-board">
        <div class="ah-heading"><strong>Pinned tools</strong><span class="ah-count"></span></div>
        <div class="ah-pinned" role="group" aria-label="Select a pinned tool"></div>
        <div class="ah-edit">
          <span class="ah-selected"></span>
          <button class="ah-up" title="Move earlier" aria-label="Move earlier">${icon('next')}</button>
          <button class="ah-down" title="Move later" aria-label="Move later">${icon('next')}</button>
          <button class="ah-remove">Unpin</button>
        </div>
      </div>
      <div class="ah-directory">
        <label>${icon('search')}<input class="ah-search" type="search" placeholder="Search ${Object.keys(tools).length} tools" aria-label="Search sample tools" autocomplete="off"></label>
        <div class="ah-catalog" role="group" aria-label="Pin or unpin a sample tool"></div>
      </div>
    </div>
    <div class="ah-foot">
      <form class="ah-form">
        <input class="ah-name" aria-label="New profile name" maxlength="24" placeholder="New profile name" autocomplete="off">
        <button class="primary ah-save">Save as</button>
      </form>
      <div class="ah-actions">
        <button class="ah-restore" title="Restore the selected profile">${icon('reset-icon')} Restore</button>
        <button class="ah-undo">Undo</button>
      </div>
    </div>
    <p class="ah-status" role="status"></p>`
  host.append(box)
  const get=s=>box.querySelector('.ah-'+s)
  const pinned=get('pinned'),custom=get('custom'),catalog=get('catalog'),search=get('search')
  const name=get('name'),status=get('status'),up=get('up'),down=get('down'),remove=get('remove')
  const history=[]
  let active=0,saved=profiles.map(([name,pins])=>({name,pins,mode:'grid'}))
  let draft=structuredClone(saved[active]),selected=draft.pins[0]

  function remember(){
    history.push({active,saved,draft:structuredClone(draft),selected})
    if(history.length>32)history.shift()
  }
  function selectProfile(index){
    if(index===active)return
    search.value=''
    search.oninput()
    remember()
    active=index
    draft=structuredClone(saved[active])
    selected=draft.pins[0]
    render('Opened '+draft.name+'. Undo returns to the previous setup.')
  }
  profiles.forEach(([title],i)=>{
    const b=button(title)
    b.textContent=title
    b.onclick=()=>selectProfile(i)
    get('profiles').append(b)
  })
  custom.onchange=()=>selectProfile(Number(custom.value))
  function save(event){
    event.preventDefault()
    const value=name.value.trim()
    if(!value||saved.some(p=>p.name.toLowerCase()===value.toLowerCase())){
      status.textContent=value?'That name is taken. Choose a different name.':'Enter a name for this profile.'
      name.focus()
      return
    }
    if(saved.length>=12){
      status.textContent='All 12 profile slots are full in this example. Undo a save or reset the demo.'
      return
    }
    remember()
    draft.name=value
    active=saved.length
    saved=[...saved,structuredClone(draft)]
    name.value=''
    render('Saved '+value+' in this demo. Reopen it from Saved or use Restore after an edit.')
  }
  get('form').onsubmit=save
  get('undo').onclick=()=>{
    if(!history.length)return
    const previous=history.pop()
    active=previous.active
    saved=previous.saved
    draft=previous.draft
    selected=previous.selected
    render('Undid the last change. '+draft.name+' is active.')
  }
  get('restore').onclick=()=>{
    remember()
    draft=structuredClone(saved[active])
    selected=draft.pins[0]
    render('Restored '+draft.name+'. Undo brings your changes back.')
  }
  const modes=['grid','list']
  Array.from(get('modes').children).forEach((b,i)=>b.onclick=()=>{
    if(draft.mode===modes[i])return
    remember()
    draft.mode=modes[i]
    render('Showing '+draft.name+' in '+draft.mode+' view.')
  })
  function move(by){
    const pos=draft.pins.indexOf(selected),to=pos+by
    if(pos<0||to<0||to>=draft.pins.length)return
    remember()
    draft.pins.splice(pos,1)
    draft.pins.splice(to,0,selected)
    render('Moved '+tools[selected][1]+' to position '+(to+1)+'.')
  }
  up.onclick=()=>move(-1)
  down.onclick=()=>move(1)
  remove.onclick=()=>toggle(selected)
  function toggle(key){
    if(!key)return
    const pos=draft.pins.indexOf(key)
    if(pos<0&&draft.pins.length>=12){
      status.textContent='This profile has 12 tools. Unpin one to make room.'
      return
    }
    remember()
    if(pos>=0){
      draft.pins.splice(pos,1)
      if(selected===key)selected=draft.pins[Math.min(pos,draft.pins.length-1)]
    }else{
      draft.pins.push(key)
      selected=key
    }
    render((pos<0?'Pinned ':'Unpinned ')+tools[key][1]+'.')
  }

  function actionState(){
    const pos=draft.pins.indexOf(selected)
    up.disabled=pos<1
    down.disabled=pos<0||pos===draft.pins.length-1
    remove.disabled=pos<0
    get('selected').textContent=selected?tools[selected][0]:''
    for(const b of pinned.children)b.setAttribute('aria-pressed',String(b.dataset.tool===selected))
  }
  const toolButtons=Object.entries(tools).sort((a,b)=>a[1][1].localeCompare(b[1][1])).map(([key,[,title,glyph,tint]])=>{
    const b=button(title)
    b.dataset.tool=key
    b.style.setProperty('--tone',tint)
    b.innerHTML=icon(glyph)+'<span>'+title+'</span><b aria-hidden="true"></b>'
    b.onclick=()=>toggle(key)
    catalog.append(b)
    return b
  })
  const none=document.createElement('p')
  none.textContent='No matching tools. Try “Studio”.'
  catalog.append(none)
  search.oninput=()=>{
    const terms=search.value.trim().toLowerCase().split(/\s+/)
    for(const b of toolButtons)b.hidden=!terms.every(term=>b.title.toLowerCase().includes(term))
    none.hidden=toolButtons.some(b=>!b.hidden)
    catalog.scrollTop=0
  }
  function render(message){
    const focused=document.activeElement
    const original=saved[active]
    const changed=original.mode!==draft.mode||original.pins.join()!==draft.pins.join()
    box.dataset.mode=draft.mode
    get('count').textContent=(changed?'Edited · ':'')+draft.pins.length+' / 12'
    get('undo').disabled=!history.length
    get('restore').disabled=!changed
    Array.from(get('profiles').children).forEach((b,i)=>b.setAttribute('aria-pressed',String(active===i)))
    Array.from(get('modes').children).forEach((b,i)=>b.setAttribute('aria-pressed',String(draft.mode===modes[i])))
    custom.hidden=saved.length===profiles.length
    custom.replaceChildren(new Option('Saved',''))
    custom.options[0].disabled=true
    saved.forEach((profile,i)=>{if(i>=profiles.length)custom.append(new Option(profile.name,i))})
    custom.value=active>=profiles.length?String(active):''
    pinned.replaceChildren(...draft.pins.map(key=>{
      const [short,title,glyph,tint]=tools[key]
      const b=button(title)
      b.dataset.tool=key
      b.style.setProperty('--tone',tint)
      b.innerHTML=icon(glyph)+'<span>'+short+'</span>'
      b.setAttribute('aria-keyshortcuts','Alt+ArrowUp Alt+ArrowDown')
      b.onkeydown=event=>{
        if(!event.altKey||!['ArrowUp','ArrowDown'].includes(event.key))return
        event.preventDefault()
        selected=key
        actionState()
        move(event.key==='ArrowUp'?-1:1)
      }
      b.onclick=()=>{
        selected=key
        actionState()
        status.textContent=title+' selected. Use the arrows to reorder this tool.'
      }
      return b
    }))
    if(!draft.pins.length)pinned.textContent='Choose a tool to pin it here.'
    actionState()
    const item=pinned.querySelector('[aria-pressed=true]')
    if(item){
      const y=item.offsetTop
      if(y<pinned.scrollTop)pinned.scrollTop=y
      else if(y+item.offsetHeight>pinned.scrollTop+pinned.clientHeight)pinned.scrollTop=y+item.offsetHeight-pinned.clientHeight
    }
    for(const b of toolButtons){
      const on=draft.pins.includes(b.dataset.tool)
      b.setAttribute('aria-pressed',String(on))
      b.setAttribute('aria-label','Pin '+tools[b.dataset.tool][1])
      b.lastElementChild.textContent=on?'✓':'+'
    }
    if((box.contains(focused)&&focused.disabled)||(selected&&focused?.dataset?.tool===selected&&!focused.isConnected)){
      const target=item||search
      target.focus({preventScroll:true})
    }
    status.textContent=message
  }
  search.onkeydown=event=>{
    if(event.key==='Escape'&&search.value){
      event.preventDefault()
      search.value=''
      search.oninput()
    }
  }
  search.oninput()
  render('Select a tool to reorder it, or pin one from the library.')
}

export default [{
  id:'45',name:'Atlas Home',
  description:'Choose a starter profile, pin tools and save your own setup. This simulation uses sample tools and keeps profiles only while the demo is open.',
  mount
}]
