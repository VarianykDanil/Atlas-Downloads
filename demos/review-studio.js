// One in-memory notebook per mount. No requests, repository access or browser storage.
const files=[
  {path:'shipping.py',line:5,context:'4   def shipping(total):',before:'    return 5',after:[[5,'    return 0 if total > 50 else 5']]},
  {path:'checkout.py',line:4,context:'1   from shipping import estimate',after:[[4,'BANNER = "Free delivery from £50"']]},
  {path:'tests/test_shipping.py',line:9,after:[
    [4,'def test_regular_order():'],[5,'    assert shipping(35) == 5'],
    [8,'def test_large_order():'],[9,'    assert shipping(75) == 0']
  ]}
]
const note=(side,line,severity,body)=>({side,line,severity,body,closed:false,replies:[]})
const escapeMarkdown=text=>text.replace(/[\\!"#$%&'()*+,./:;<=>?@[\]^_`{|}~-]/g,'\\$&').replace(/\s+/g,' ')

function mount(host){
  const root=document.createElement('div')
  root.className='rv54'
  root.innerHTML=`
    <div class="rv-top">
      <b><svg aria-hidden="true" class="icon"><use href="#review-studio"/></svg> Harbor Cart</b>
      <span class="rv-badge">Simulation</span>
      <span class="rv-progress"></span>
    </div>
    <div class="rv-files" role="group" aria-label="Changed files"></div>
    <div class="rv-sheet">
      <div class="rv-toolbar">
        <code>main <span>←</span> free-shipping</code>
        <div class="rv-modes" role="group" aria-label="Diff layout">
          <button data-mode="Split">Split</button><button data-mode="Unified">Unified</button>
        </div>
      </div>
      <div class="rv-code" aria-label="Changed lines"></div>
      <div class="rv-tools">
        <button class="rv-add">+ Line note</button>
        <button class="rv-mark"></button>
      </div>
    </div>
    <form class="rv-compose" hidden>
      <div class="rv-tools"><b></b>
        <select aria-label="Note type"><option>Note</option><option>Suggestion</option><option>Blocker</option></select>
      </div>
      <textarea aria-label="Your review text" placeholder="Write a comment…" required maxlength="500" rows="2"></textarea>
      <div class="rv-controls"><button class="rv-cancel" type="button">Cancel</button>
        <button class="primary" type="submit">Add note</button>
      </div>
    </form>
    <div class="rv-notes" aria-label="File discussion"></div>
    <div class="rv-state" role="status"><b></b><span></span></div>
    <div class="rv-decisions">
      <button class="rv-report" aria-expanded="false">Markdown</button>
      <button class="rv-request">Request changes</button>
      <button class="rv-approve primary">Approve</button>
    </div>
    <div class="rv-export" hidden>
      <textarea aria-label="Markdown review" readonly rows="6" spellcheck="false"></textarea>
      <div class="rv-tools"><span role="status"></span><button>Copy Markdown</button></div>
    </div>`
  host.append(root)
  const q=s=>root.querySelector(s)
  const reviewed=new Set(),notes=files.map(()=>[])
  notes[0].push(note('New',5,'Blocker','The banner promises free shipping at £50. Cover the exact boundary.'))
  const form=q('form'),input=q('form textarea'),severity=q('select')
  let current=0,mode='Split',verdict='Draft',target=null
  const button=(parent,label,action)=>{
    const b=document.createElement('button')
    b.textContent=label
    b.onclick=action
    parent.append(b)
    return b
  }
  const tabs=files.map(({path},index)=>button(q('.rv-files'),path,()=>{
    if(index===current)return
    current=index
    render()
  }))
  function compose(side,line,thread){
    target={side,line,thread,file:current}
    q('form b').textContent=(thread?'Reply · ':'')+files[current].path+' · '+side+' L'+line
    severity.hidden=!!thread
    severity.value='Note'
    q('form .primary').textContent=thread?'Reply':'Add note'
    input.value=''
    input.setCustomValidity('')
    form.hidden=false
    input.focus()
  }
  function close(){
    target=null
    form.hidden=true
  }
  q('.rv-cancel').onclick=()=>{close();q('.rv-add').focus()}
  input.oninput=()=>input.setCustomValidity('')
  form.onsubmit=e=>{
    e.preventDefault()
    const text=input.value.trim()
    if(!text){
      input.setCustomValidity('Enter a comment.')
      input.reportValidity()
      return
    }
    if(target.thread){
      target.thread.replies.push(text)
      target.thread.closed=false
    }
    else notes[current].unshift(note(target.side,target.line,severity.value,text))
    const anchor=target.thread||notes[current][0]
    close()
    verdict='Draft'
    render()
    q('.rv-notes').children[notes[current].indexOf(anchor)].querySelector('.rv-toggle').focus()
  }
  for(const b of root.querySelectorAll('[data-mode]'))b.onclick=()=>{
    mode=b.dataset.mode
    diff()
  }
  q('.rv-add').onclick=()=>compose('New',files[current].line)
  q('.rv-mark').onclick=()=>{
    if(reviewed.has(current))reviewed.delete(current)
    else reviewed.add(current)
    verdict='Draft'
    render()
  }
  q('.rv-request').onclick=()=>{
    verdict=verdict==='Changes requested'?'Draft':'Changes requested'
    render()
  }
  q('.rv-approve').onclick=()=>{
    verdict=verdict==='Approved'?'Draft':'Approved'
    render()
  }
  const report=q('.rv-export'),output=q('.rv-export textarea')
  q('.rv-report').onclick=()=>{
    report.hidden=!report.hidden
    q('.rv-report').setAttribute('aria-expanded',String(!report.hidden))
    if(!report.hidden){updateReport();output.focus()}
  }
  q('.rv-export button').onclick=async()=>{
    const text=output.value
    try{
      await navigator.clipboard.writeText(text)
      if(output.value===text)q('.rv-export span').textContent='Copied'
    }catch{
      output.focus()
      output.select()
      q('.rv-export span').textContent='Selected for manual copy'
    }
  }
  function updateReport(){
    if(report.hidden)return
    const lines=['# Harbor Cart · Review simulation','','main ← free-shipping','',verdict,'']
    files.forEach(({path},i)=>{
      lines.push('- ['+(reviewed.has(i)?'x':' ')+'] '+path)
      for(const n of notes[i]){
        lines.push('  - '+[n.side+' L'+n.line,n.severity,n.closed?'Resolved':'Open',escapeMarkdown(n.body)].join(' · '))
        for(const reply of n.replies)lines.push('    - '+escapeMarkdown(reply))
      }
    })
    output.value=lines.join('\n')
    q('.rv-export span').textContent=''
  }
  function diff(){
    const box=q('.rv-code'),file=files[current]
    box.dataset.view=mode
    box.replaceChildren()
    for(const b of root.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mode===mode))
    for(const [side,sign] of [['Old','−'],['New','+']]){
      const pane=document.createElement('div')
      pane.dataset.side=side
      if(file.context&&(mode==='Split'||side==='Old')){
        const context=document.createElement('code')
        context.textContent=file.context
        pane.append(context)
      }
      if(side==='Old'&&!file.before){
        if(mode==='Split'){
          const empty=document.createElement('span')
          empty.textContent=file.context?'Inserted lines':'New test file'
          pane.append(empty)
        }
      }else{
        const rows=side==='Old'?[[file.line,file.before]]:file.after
        for(const [line,text] of rows){
          const b=button(pane,'',()=>compose(side,line))
          b.setAttribute('aria-label','Add note on '+side.toLowerCase()+' line '+line+' · '+text.trim())
          const gutter=document.createElement('span'),code=document.createElement('code')
          gutter.textContent=line+' '+sign
          code.textContent=text
          b.append(gutter,code)
        }
      }
      box.append(pane)
    }
  }
  function render(){
    const count=reviewed.size,blockers=notes.flat().filter(n=>!n.closed&&n.severity==='Blocker').length
    const ready=count===files.length&&!blockers
    q('.rv-progress').textContent=count+' / '+files.length+' reviewed'
    tabs.forEach((b,i)=>{
      b.textContent=(reviewed.has(i)?'✓ ':'')+files[i].path
      const hasBlocker=notes[i].some(n=>n.severity==='Blocker'&&!n.closed)
      b.classList.toggle('rv-flagged',hasBlocker)
      b.setAttribute('aria-label',b.textContent+(hasBlocker?' · Open blocker':''))
      b.setAttribute('aria-pressed',String(i===current))
    })
    q('.rv-mark').textContent=reviewed.has(current)?'✓ Reviewed':'Mark reviewed'
    q('.rv-mark').setAttribute('aria-pressed',String(reviewed.has(current)))
    if(target&&target.file!==current)close()
    diff()
    const threads=q('.rv-notes')
    threads.replaceChildren()
    for(const n of notes[current]){
      const card=document.createElement('article')
      card.dataset.type=n.closed?'Resolved':n.severity
      const tag=document.createElement('b'),body=document.createElement('p')
      tag.textContent=[card.dataset.type,n.side+' L'+n.line].join(' · ')
      body.textContent=n.body
      card.append(tag,body)
      for(const reply of n.replies){
        const p=document.createElement('p')
        p.textContent='↳ '+reply
        card.append(p)
      }
      const actions=document.createElement('div')
      button(actions,'Reply',()=>compose(n.side,n.line,n))
      const toggle=button(actions,n.closed?'Reopen':'Resolve',()=>{
        n.closed=!n.closed
        verdict='Draft'
        render()
        threads.children[notes[current].indexOf(n)].querySelector('.rv-toggle').focus({preventScroll:true})
      })
      toggle.className='rv-toggle'
      card.append(actions)
      threads.append(card)
    }
    q('.rv-state b').textContent=verdict
    q('.rv-state span').textContent=blockers
      ? blockers+' open blocker'+(blockers===1?'':'s')+' · Resolve to approve'
      : !ready?'Review all three files to approve':verdict==='Approved'?'Local decision only':'Ready for a decision'
    q('.rv-request').textContent=verdict==='Changes requested'?'Clear request':'Request changes'
    q('.rv-approve').disabled=!ready
    q('.rv-approve').textContent=verdict==='Approved'?'Undo approval':'Approve'
    updateReport()
  }
  render()
}

export default [{
  id:'54',name:'Review Studio',
  description:'Harbor Cart promises free shipping from £50. Select a changed line to leave a note, review each file and decide whether to request changes.',
  mount
}]
