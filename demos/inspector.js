// The preview is real DOM. The generated-code locations and their mappings
// are fixed examples, so the demo never reaches into a visitor's project.
const parts=[
  {id:'ridge-brand', tag:'span', name:'Ridgeline', text:'△  RIDGELINE', line:18},
  {id:'ridge-theme', tag:'button', name:'Night view', text:'Night view', line:19},
  {id:'ridge-title', tag:'h1', name:'Blue hour', text:'Blue hour', line:23},
  {id:'ridge-trail', tag:'p', name:'Find your next trail', text:'Find your next trail.', line:24}
]
const icon=id=>'<svg class="icon" aria-hidden="true"><use href="#'+id+'"/></svg>'
const ridge=`
<svg class="ui-peaks" viewBox="0 0 800 540" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <circle cx="478" cy="169" r="86" fill="#fff1b3" opacity=".23"/>
  <circle cx="478" cy="169" r="61" fill="#fff1b3"/>
  <path fill="#aa7f97" d="M0 306 119 154 181 231 298 103 419 246 469 194 543 242 712 92 800 237V540H0Z"/>
  <path fill="#fff4e3" opacity=".75" d="m237 170 61-67 62 73-56-33-4 12-15-19zM656 142l56-50 36 60-40-29z"/>
  <path fill="#604971" d="M0 226 79 181 250 279 349 222 441 281 552 240 666 277 800 180V540H0Z"/>
  <path fill="#192744" d="M0 283 77 230 246 321 361 303 449 343 633 250 711 262 800 175V540H0Z"/>
</svg>`

function mount(host){
  const root=document.createElement('div')
  root.className='ui-demo'
  const pick=i=>{
    const {id,tag,text,name}=parts[i]
    const role=tag==='button'?'type="button"':'role="button" tabindex="0"'
    return `<${tag} id="${id}" ${role} aria-label="Inspect ${name}" data-inspect="${i}">${text}</${tag}>`
  }
  root.innerHTML=`
    <div class="ui-bar">
      <strong>${icon('zoom')} Ridgeline · Simulation</strong>
      <div>
        <label><input type="checkbox" checked class="ui-guides">Guides</label>
        <button type="button" class="ui-shade" aria-label="Change outline color" title="Change outline color"></button>
        <label><input type="checkbox" checked class="ui-map">Source map</label>
      </div>
    </div>
    <div class="ui-grid">
      <div class="ui-preview" role="group" aria-label="Select an element in the preview">
        ${ridge}
        <div>${pick(0)}${pick(1)}</div>
        <div>${pick(2)}${pick(3)}</div>
      </div>
      <div class="ui-info">
        <div class="ui-controls">
          <strong aria-live="polite"><span class="ui-tag"></span><span class="ui-selector"></span></strong>
          <button type="button" title="Copy selector" class="ui-copy" aria-label="Copy selector">${icon('copy')}</button>
        </div>
        <dl>
          <div><dt>Size</dt><dd class="ui-size"></dd></div>
          <div><dt>Type</dt><dd class="ui-font"></dd></div>
          <div><dt>Padding</dt><dd class="ui-padding"></dd></div>
          <div><dt>Text color</dt><dd><i></i><span class="ui-color"></span></dd></div>
        </dl>
        <button type="button" class="ui-jump" aria-controls="ui-source" aria-expanded="false"><span></span>${icon('external')}</button>
      </div>
    </div>
    <div class="ui-message" role="status"></div>
    <div class="ui-message ui-feedback" role="status"></div>
    <div id="ui-source" hidden>
      <div class="ui-controls">
        <strong>${icon('code')} <span></span></strong>
        <button type="button" class="ui-close" aria-label="Close source">${icon('close')}</button>
      </div>
      <div class="ui-lines"></div>
    </div>`
  host.append(root)
  const get=s=>root.querySelector(s)
  const preview=get('.ui-preview'),map=get('.ui-map'),guides=get('.ui-guides')
  const jump=get('.ui-jump'),panel=get('#ui-source'),message=get('.ui-message'),feedback=get('.ui-feedback')
  const targets=[...preview.querySelectorAll('[data-inspect]')]
  let selected,shade=0
  const colors=[['Ice','#83eaff'],['Mint','#65ffd1'],['Rose','#ffb6d8']]
  function updateShade(){
    const [name,color]=colors[shade]
    root.style.setProperty('--ui-accent',color)
    get('.ui-shade').setAttribute('aria-label',name+' outline. Switch to '+colors[(shade+1)%colors.length][0])
  }
  function measure(){
    const element=targets[selected],css=getComputedStyle(element),box=element.getBoundingClientRect()
    const color=css.color.match(/\d+/g).slice(0,3).map(n=>Number(n).toString(16).padStart(2,'0')).join('')
    const size=Math.round(box.width)+' × '+Math.round(box.height)
    element.dataset.box=size
    get('.ui-size').textContent=size+' px'
    get('.ui-font').textContent=Math.round(parseFloat(css.fontSize))+' px / '+css.fontWeight
    get('.ui-padding').textContent=css.padding
    get('.ui-color').textContent='#'+color.toUpperCase()
    get('.ui-info i').style.backgroundColor=css.color
  }
  const observer=new ResizeObserver(measure)
  function source(show){
    const part=parts[selected]
    const mapped=map.checked
    feedback.textContent=''
    jump.disabled=!mapped
    panel.hidden=!show||!mapped
    get('.ui-jump span').textContent=!mapped?'No source map':panel.hidden?'Jump to Hero.tsx · '+part.line:'Hide source'
    jump.setAttribute('aria-expanded',String(!panel.hidden))
    message.textContent=!mapped?'The generated bundle has no map. Enable Source map to resolve the original component.':
      panel.hidden?'Select a label or use Tab and Enter to inspect it.':''
    if(panel.hidden)return
    get('#ui-source strong span').textContent='src/Hero.tsx · '+part.line
    const start=selected<2?17:22
    const container=selected<2?'header':'article'
    const rows=['<'+container+'>',...parts.filter(p=>p.line>start&&p.line<start+3).map(p=>
      '  <'+p.tag+' id="'+p.id+'">'+p.text+'</'+p.tag+'>'),'</'+container+'>']
    get('.ui-lines').replaceChildren(...rows.map((text,i)=>{
      const row=document.createElement('div'),code=document.createElement('code')
      if(start+i===part.line)row.setAttribute('aria-current','true')
      code.textContent=text
      row.append(String(start+i),code)
      return row
    }))
  }
  function choose(i){
    selected=i
    targets.forEach((element,n)=>element.setAttribute('aria-pressed',String(i===n)))
    get('.ui-tag').textContent=parts[i].tag
    get('.ui-selector').textContent='#'+parts[i].id
    source(!panel.hidden)
    measure()
    observer.disconnect()
    observer.observe(targets[i])
  }
  targets.forEach((element,i)=>{
    element.onclick=()=>choose(i)
    if(element.tagName!=='BUTTON')element.onkeydown=e=>{
      if(e.key===' '||e.key==='Enter'){e.preventDefault();choose(i)}
    }
  })
  get('.ui-shade').onclick=()=>{shade=(shade+1)%colors.length;updateShade()}
  guides.onchange=()=>preview.classList.toggle('ui-guided',guides.checked)
  map.onchange=()=>source(false)
  jump.onclick=()=>{
    source(panel.hidden)
    if(!panel.hidden){
      const rect=panel.getBoundingClientRect()
      if(rect.bottom>innerHeight)panel.scrollIntoView({block:'nearest'})
    }
  }
  const closeSource=()=>{source(false);jump.focus({preventScroll:true})}
  get('.ui-close').onclick=closeSource
  root.onkeydown=e=>{if(e.key==='Escape'&&!panel.hidden)closeSource()}
  get('.ui-copy').onclick=async()=>{
    const selector=get('.ui-selector').textContent
    try{
      await navigator.clipboard.writeText(selector)
      if(get('.ui-selector').textContent===selector)feedback.textContent='Copied '+selector
    }catch{
      if(get('.ui-selector').textContent===selector)feedback.textContent='Select and copy '+selector
    }
  }
  updateShade()
  guides.onchange()
  choose(1)
  return ()=>{observer.disconnect();root.remove()}
}

export default [{
  id:'36',name:'Live UI Inspector',
  description:'Pick an element in the preview. Check its size and styles, then follow the simulated source map to the matching line.',
  mount
}]
