// Offline rehearsal. A fresh mount owns the entire example, including the review.
const files=['route.js','tests/route.test.js']
const tabs=['Overview','Files','Checks','Conversation']
const route=[
  [' ',8,'function showRoute(route) {'],
  ['−',9,'  const stops = route.slice(0, -1)'],
  ['+',9,'  const stops = route.slice()'],
  [' ',10,'  draw(stops)']
]
const tests=[
  ['+',24,"it('shows the last stop', () => {"],
  ['+',25,"  showRoute(['Pier', 'Market', 'Summit'])"],
  ['+',26,"  expect(lastStop()).toBe('Summit')"],
  ['+',27,'})']
]

function mount(host){
  const root=document.createElement('div')
  root.className='pr55'
  root.innerHTML=`
    <div class="pr-top">
      <b><svg class="icon" aria-hidden="true"><use href="#pull-studio"/></svg> Beacon Maps</b>
      <span>Simulation</span>
      <button class="pr-gear" aria-expanded="false">Options</button>
    </div>
    <div class="pr-settings" hidden>
      <b>Require before approval</b>
      <label><input type="checkbox" name="files" checked> Review every file</label>
      <label><input type="checkbox" name="checks" checked> Pass all checks</label>
      <b>Display</b>
      <label><input type="checkbox" name="solid"> Solid panels</label>
      <label><input type="checkbox" name="large"> Large code</label>
    </div>
    <div class="pr-header">
      <span>Open</span><b>Keep the last stop on the route <small>#128</small></b>
      <div>@maya <code>main ← last-stop</code> <code class="pr-sha"></code></div>
    </div>
    <div class="pr-tabs" role="group" aria-label="Pull request sections"></div>
    <section class="pr-page" aria-label="Pull request details"></section>
    <div class="pr-foot"><span class="pr-progress"></span>
      <button class="pr-review primary">Write review</button>
    </div>
    <div class="pr-status" role="status"></div>
    <form class="pr-compose" hidden>
      <div class="pr-edit">
        <div class="pr-choices">
          <b>Review #128</b>
          <select aria-label="Review action"><option>Request changes</option><option>Comment</option><option>Approve</option></select>
        </div>
        <textarea aria-label="Review message" maxlength="1000" placeholder="What should change?" rows="3"></textarea>
        <div class="pr-guide" role="status"></div>
      </div>
      <div class="pr-preview" hidden>
        <b></b>
        <p></p>
        <pre></pre>
        <button class="pr-next" type="button">Simulate new commit</button>
      </div>
      <div class="pr-controls">
        <button class="pr-cancel" type="button">Close</button>
        <button class="pr-back" type="button">Edit</button>
        <button class="primary pr-continue" type="submit">Preview review</button>
      </div>
    </form>`
  host.append(root)
  const q=s=>root.querySelector(s)
  const page=q('.pr-page'),form=q('form'),action=q('select'),text=q('textarea')
  const seen=new Set(),messages=[]
  let tab='Overview',file=0,fixed=false,before=false,preview=null
  const revision=()=>fixed?'643dc1a':'e9fb12f'
  const say=message=>q('.pr-status').textContent=message
  const button=(element,label,click,pressed)=>{
    const b=document.createElement('button')
    b.type='button'
    b.textContent=label
    if(pressed!==undefined)b.setAttribute('aria-pressed',String(pressed))
    b.onclick=click
    element.append(b)
    return b
  }
  const tabsList=tabs.map(label=>button(q('.pr-tabs'),label,()=>show(label)))
  q('.pr-gear').onclick=event=>{
    q('.pr-settings').hidden=!q('.pr-settings').hidden
    event.currentTarget.setAttribute('aria-expanded',String(!q('.pr-settings').hidden))
  }
  q('.pr-settings').onchange=()=>{
    root.classList.toggle('solid',q('[name=solid]').checked)
    root.classList.toggle('large',q('[name=large]').checked)
    if(preview)edit()
    guard()
  }

  function overview(){
    page.innerHTML=`
      <div class="pr-map">
        <svg viewBox="0 0 300 91" role="img" aria-label="Map of three stops">
          <path d="M245 95Q195 53 246 30T284 -6H720V95" fill="#7ddaff" opacity=".09"/>
          <g fill="#142a40" stroke="#8aeece" stroke-width="3">
            <path d="M42 56H70Q83 56 92 41T113 26H145" fill="none"/>
            <g class="pr-last"><path d="M145 26H170Q186 26 198 42T219 56H260" fill="none"/><circle cx="260" cy="56" r="6"/></g>
            <circle cx="42" cy="56" r="5"/><circle cx="145" cy="26" r="5"/>
          </g>
          <g fill="currentColor" font-size="12" text-anchor="middle" font-weight="500">
            <text x="42" y="78">Pier</text><text x="145" y="14">Market</text><text x="260" y="78">Summit</text>
          </g>
        </svg>
      </div>
      <div class="pr-map-tools"><div></div><span aria-live="polite"></span></div>
      <div class="pr-summary"></div>`
    function compare(old){
      before=old
      q('.pr-last').style.opacity=before?'.14':'1'
      q('.pr-map svg').setAttribute('aria-label',before?'Pier to Market':'Pier to Market to Summit')
      q('.pr-map-tools span').textContent=before?'2 stops · Summit missing':'3 stops · Summit included'
      switcher.forEach((b,i)=>b.setAttribute('aria-pressed',String((i===0)===before)))
    }
    const switcher=['Before','After'].map((s,i)=>button(q('.pr-map-tools div'),s,()=>compare(i===0)))
    compare(before)
    const links=q('.pr-summary')
    button(links,files.length+' files changed',()=>show('Files'))
    button(links,fixed?'✓ 3 checks passed':'× 1 check failed',()=>show('Checks')).className=fixed?'pr-pass':'pr-fail'
    button(links,!messages.length?'1 comment':(messages.length+1)+' messages',()=>show('Conversation'))
  }

  function patch(){
    page.innerHTML=`<div class="pr-files"></div><div class="pr-diff"></div><div class="pr-actions"></div>`
    files.forEach((path,index)=>{
      button(q('.pr-files'),(seen.has(index)?'✓ ':'')+path,()=>{
        file=index
        show('Files')
        q('.pr-files [aria-pressed=true]').focus({preventScroll:true})
      },file===index)
    })
    const lines=file?tests:[...route,...(fixed?[['+',11,'  enableKeyboardFocus(stops)']]:[]),[' ',fixed?12:11,'}']]
    for(const [sign,n,code] of lines){
      const row=document.createElement('code')
      row.dataset.sign=sign
      row.textContent=n+' '+sign+' '+code
      q('.pr-diff').append(row)
    }
    if(!file)button(q('.pr-actions'),'Line 9 · 1 note',()=>show('Conversation'))
    button(q('.pr-actions'),seen.has(file)?'Unmark reviewed':'Mark reviewed',()=>{
      if(seen.has(file))seen.delete(file)
      else seen.add(file)
      show('Files')
      q('.pr-actions button:last-child').focus({preventScroll:true})
    })
  }

  function checks(){
    page.innerHTML=`
      <div class="pr-runs">
        <div>Route accessibility <b class="${fixed?'pr-pass':'pr-fail'}">${fixed?'Passed':'Failed'}</b></div>
        <div>Unit tests <b class="pr-pass">Passed</b></div>
        <div>Build preview <b class="pr-pass">Passed</b></div>
      </div>
      <p>${fixed?'The last stop now accepts keyboard focus.':'The route reaches Summit, but pressing Tab skips the last stop.'}</p>
      <div class="pr-actions"></div>`
    button(q('.pr-actions'),'Inspect route.js',()=>{file=0;show('Files')})
    if(!fixed)button(q('.pr-actions'),'Simulate fix',update)
  }
  function conversation(){
    page.innerHTML=`
      <article><b>@leo</b><p>Can we make sure keyboard focus reaches the last stop too?</p></article>`
    button(q('article'),'route.js · Line 9',()=>{file=0;show('Files')})
    for(const m of messages){
      const item=document.createElement('article')
      const by=document.createElement('b'),body=document.createElement('p')
      by.textContent='@you · '+m.action+' · '+m.sha
      body.textContent=m.body
      item.append(by,body)
      page.append(item)
    }
    if(messages.length)page.scrollTop=page.scrollHeight
  }

  function show(label){
    tab=label
    say('')
    q('.pr-sha').textContent=revision()
    tabsList.forEach((b,i)=>b.setAttribute('aria-pressed',String(tabs[i]===tab)))
    page.scrollTop=0
    const render={Overview:overview,Files:patch,Checks:checks,Conversation:conversation}
    render[tab]()
    q('.pr-progress').textContent=seen.size+' / 2 reviewed · '+(fixed?'Checks passed':'1 failed check')
  }
  function update(){
    fixed=true
    seen.clear()
    file=0
    show('Files')
    if(!form.hidden)close()
    page.scrollIntoView({block:'nearest'})
    say('New commit 643dc1a. Review the updated route before continuing.'+(text.value?' Your draft is still here.':''))
  }
  function guard(){
    const warnings=[]
    if(action.value==='Approve'){
      if(q('[name=files]').checked&&seen.size<files.length)warnings.push('Mark both files reviewed.')
      if(q('[name=checks]').checked&&!fixed)warnings.push('Wait for passing checks.')
    }else if(!text.value.trim())warnings.push('Enter a message.')
    q('.pr-guide').textContent=warnings.join(' ')||'This simulation stays in your browser.'
    q('.pr-continue').disabled=warnings.length>0
    return !warnings.length
  }
  function edit(){
    preview=null
    form.hidden=false
    q('.pr-foot').hidden=true
    q('.pr-preview').hidden=q('.pr-back').hidden=true
    q('.pr-edit').hidden=false
    q('.pr-continue').textContent='Preview review'
    guard()
    form.scrollIntoView({block:'nearest'})
    text.focus({preventScroll:true})
  }
  function close(){
    preview=null
    form.hidden=true
    q('.pr-foot').hidden=false
    q('.pr-review').textContent=text.value?'Resume review':'Write review'
    q('.pr-review').focus()
  }
  q('.pr-review').onclick=()=>{say('');edit()}
  q('.pr-back').onclick=edit
  q('.pr-cancel').onclick=close
  q('.pr-next').onclick=update
  action.onchange=text.oninput=guard
  form.onsubmit=event=>{
    event.preventDefault()
    if(!guard()){edit();return}
    if(!preview){
      preview={sha:revision(),body:text.value.trim(),action:action.value}
      q('.pr-edit').hidden=true
      q('.pr-preview').hidden=q('.pr-back').hidden=false
      q('.pr-preview b').textContent='@you · '+preview.action
      q('.pr-preview p').textContent='beacon/maps #128 · '+preview.sha+' · Simulation'
      q('.pr-preview pre').textContent=preview.body
      q('.pr-preview pre').hidden=!preview.body
      q('.pr-next').hidden=fixed
      q('.pr-continue').textContent='Confirm simulation'
      form.scrollIntoView({block:'nearest'})
      q('.pr-continue').focus({preventScroll:true})
      return
    }
    if(preview.sha!==revision()){edit();say('Revision changed. Recheck the files.');return}
    messages.push(preview)
    text.value=''
    action.selectedIndex=0
    close()
    show('Conversation')
    page.scrollIntoView({block:'nearest'})
    say('Added to the sample conversation. Nothing was sent to GitHub.')
  }
  show('Overview')
}

export default [{
  id:'55',name:'Pull Request Studio',
  description:'Try a GitHub review offline. Compare the route in Beacon Maps, investigate a failed check and preview your feedback.',
  mount
}]
