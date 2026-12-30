// A diff3 exercise in a single tab. No repository or filesystem access.
const blocks=[
  {name:'delivery_hour',line:3,base:8,ours:9,theirs:11},
  {name:'story_limit',line:15,base:5,ours:8,theirs:3}
]
const body=n=>'    return '+n
const source={ours:'main',theirs:'weekend',base:'Base',both:'Both',reverse:'Both',custom:'Custom'}

function original({ours,base,theirs}){
  return ['<<<<<<< HEAD',body(ours),'||||||| base',body(base),'=======',body(theirs),'>>>>>>> weekend'].join('\n')
}

function mount(host){
  const root=document.createElement('div')
  root.className='ms53'
  root.innerHTML=`
    <div class="ms-top">
      <b><svg aria-hidden="true" class="icon"><use href="#merge-studio"/></svg>Aurora Mail</b>
      <span>Simulation</span>
      <div class="ms-history">
        <button class="ms-undo">Undo</button><button class="ms-redo">Redo</button>
      </div>
    </div>
    <div class="ms-work">
      <div class="ms-tabs" role="group" aria-label="Select conflict">
        <button>Delivery hour <span></span></button>
        <button>Story limit <span></span></button>
      </div>
      <div class="ms-sides">
        <button data-pick="ours"><strong>Current <span>main</span></strong><code></code></button>
        <button data-pick="theirs"><strong>Incoming <span>weekend</span></strong><code></code></button>
      </div>
      <div class="ms-choices">
        <button data-pick="base"></button>
        <button data-pick="both" title="Current then incoming"></button>
        <button data-pick="reverse" title="Incoming then current"></button>
        <button class="ms-edit">Custom…</button>
      </div>
    </div>
    <div class="ms-custom" hidden>
      <label>Replace the lines inside <code></code>
        <textarea rows="3" maxlength="400" autocapitalize="off" autocomplete="off" spellcheck="false"></textarea>
      </label>
      <div class="ms-actions"><button class="ms-cancel">Cancel</button><button class="ms-apply primary">Apply edit</button></div>
    </div>
    <div class="ms-output">
      <div class="ms-caption"><b>digest.py</b><span></span></div>
      <pre><code class="ms-context" hidden># Aurora Mail · Daily digest</code><code>def delivery_hour():</code><span></span><code class="ms-context" hidden>def headline(name):
    return f"Good morning, {name}"</code><code class="ms-context" hidden>def summary(stories):
    return stories[:story_limit()]</code><code>def story_limit():</code><span></span><code class="ms-context" hidden>def ready(hour):
    return hour >= delivery_hour()</code></pre>
    </div>
    <div class="ms-bottom">
      <span role="status"></span>
      <div class="ms-actions"><button class="ms-back"></button><button class="ms-next primary"></button></div>
    </div>`
  host.append(root)
  const q=s=>root.querySelector(s)
  const tabs=[...root.querySelectorAll('.ms-tabs button')]
  const picks=[...root.querySelectorAll('[data-pick]')]
  const rows=root.querySelectorAll('pre span')
  const field=q('textarea'),back=q('.ms-back'),next=q('.ms-next')
  const undo=[],redo=[]
  let selected=0,choices=[null,null],phase='choose'

  function codes(){
    const {base,ours,theirs}=blocks[selected]
    return {base:body(base),ours:body(ours),theirs:body(theirs),
      both:body(ours)+'\n'+body(theirs),reverse:body(theirs)+'\n'+body(ours)}
  }
  function choose(kind,text){
    const last=choices[selected]
    if(last?.kind===kind&&last.text===text)return
    undo.push({choices,selected})
    redo.length=0
    choices=choices.slice()
    choices[selected]={kind,text}
    const pending=choices.indexOf(null)
    if(pending!==-1)selected=pending
    render()
  }
  function move(from,to){
    to.push({choices,selected})
    const prior=from.pop()
    choices=prior.choices
    selected=prior.selected
    render()
  }
  function go(step){
    phase=step
    render()
    if(step==='custom')field.focus()
    else if(step==='choose')tabs[selected].focus({preventScroll:true})
    else next.focus({preventScroll:true})
  }
  function render(){
    const editing=phase==='custom',working=phase==='choose',restoring=phase==='restore'
    const hasMarkers=/^(?:<{7}|>{7}|={7}|\|{7})/m.test(field.value)
    const count=choices.filter(Boolean).length
    const returns=choices.some(c=>c?.kind==='both'||c?.kind==='reverse')
    const code=codes()
    q('.ms-work').hidden=!working
    q('.ms-history').hidden=!working
    q('.ms-custom').hidden=!editing
    q('.ms-undo').disabled=!undo.length
    q('.ms-redo').disabled=!redo.length
    tabs.forEach((tab,i)=>{
      tab.setAttribute('aria-pressed',String(i===selected))
      tab.querySelector('span').textContent=choices[i]?'✓ '+source[choices[i].kind]:'L'+blocks[i].line
      tab.classList.toggle('done',!!choices[i])
      const draft=editing&&i===selected
      if(restoring){
        rows[i].textContent=original(blocks[i])
        rows[i].dataset.kind='open'
        return
      }
      rows[i].textContent=draft?field.value:choices[i]?.text??'    # Unresolved'
      rows[i].dataset.kind=draft?'custom':choices[i]?.kind||'open'
    })
    for(const btn of picks){
      const k=btn.dataset.pick
      if(k==='ours'||k==='theirs'){
        btn.querySelector('code').textContent='def '+blocks[selected].name+'():\n'+code[k]
      }else{
        btn.textContent=(k==='base'?'Base ':'Both ')+code[k].replaceAll('    return ','').replace('\n',' → ')
      }
      btn.setAttribute('aria-pressed',String(choices[selected]?.kind===k))
    }
    q('.ms-edit').setAttribute('aria-pressed',String(choices[selected]?.kind==='custom'))
    q('.ms-apply').disabled=!field.value.trim()||hasMarkers
    for(const context of root.querySelectorAll('.ms-context'))context.hidden=working||editing
    q('.ms-caption span').textContent=working||editing?'Preview · '+count+'/2 resolved':{
      review:'Review changes',saved:'Saved · unstaged',restore:'Original conflicts',stage:'Review staging',done:'Staged'
    }[phase]
    const hint={
      choose:count===2?'Ready to review.':count?'One left. Choose the '+(choices[0]?'story limit':'delivery hour')+'.':'Choose a version for each block.',
      custom:hasMarkers?'Remove the Git conflict markers before applying this edit.':'The preview updates as you type.',
      review:'Check the whole file before saving.',
      saved:'Saved in this demo. Staging is optional.',
      restore:'Restore both conflicts? This discards your choices.',
      stage:'Stage all of digest.py? This leaves the commit to you.',
      done:'Staged in this demo. No commit was made.'
    }[phase]
    q('.ms-bottom span').textContent=returns&&(working||phase==='review')?
      'The second return won’t run. Use Custom to combine the logic.':hint
    back.hidden=working||editing||phase==='done'
    back.textContent={review:'Edit choices',saved:'Restore original',restore:'Cancel',stage:'Cancel'}[phase]||''
    next.hidden=editing
    next.disabled=working&&count!==2
    next.textContent={choose:'Review file',review:'Save file',saved:'Review staging',restore:'Restore file',stage:'Stage file',done:'Try again'}[phase]||''
  }

  tabs.forEach((tab,i)=>tab.onclick=()=>{selected=i;render()})
  for(const btn of picks)btn.onclick=()=>choose(btn.dataset.pick,codes()[btn.dataset.pick])
  q('.ms-undo').onclick=()=>move(undo,redo)
  q('.ms-redo').onclick=()=>move(redo,undo)
  q('.ms-edit').onclick=()=>{
    field.value=choices[selected]?.text??codes().ours
    q('.ms-custom code').textContent=blocks[selected].name+'()'
    go('custom')
  }
  field.oninput=render
  field.onkeydown=e=>{if(e.key==='Escape'){e.stopPropagation();go('choose')}}
  q('.ms-apply').onclick=()=>{choose('custom',field.value);go('choose')}
  q('.ms-cancel').onclick=()=>go('choose')
  back.onclick=()=>go({review:'choose',saved:'restore',restore:'saved',stage:'saved'}[phase])
  next.onclick=()=>{
    if(phase==='done'||phase==='restore'){
      choices=[null,null]
      selected=0
      undo.length=redo.length=0
    }
    go({choose:'review',review:'saved',saved:'stage',restore:'choose',stage:'done',done:'choose'}[phase])
  }
  render()
}

export default [{
  id:'53',name:'Merge Studio',
  description:'Resolve two Git conflicts in Aurora Mail. Pick Current for a 9 am delivery, then Incoming for a three-story digest. Review the file before staging.',
  mount
}]
