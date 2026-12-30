// This offline exercise uses abbreviated fixture digests and two tag ranges.
// Nothing is uploaded, persisted or sent to GitHub.
const files=[
  ['Orbit-macOS.zip',42,18420,'fcd160568acc','apple'],
  ['Orbit-Linux.tar.gz',38,7368,'dbab0712535d','linux'],
  ['Orbit-Windows.zip',48,4912,'c73b8be9fe03','windows']
]
const glyphs={
  apple:'<use href="#apple"/>',
  linux:'<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m6 9 3 3-3 3m6 0h5"/>',
  windows:'<path d="M3 5 21 2v20L3 19ZM11 4v16M3 12h18"/>'
}
const total=files.reduce((n,row)=>n+row[2],0)
const releases=[
  {base:'v2.3.0',tag:'v2.4.0',sha:'f26a381',commits:[
    ['feat: Remember canvas zoom','Sources/Canvas.swift','zoom = 1','zoom = savedZoom ?? 1'],
    ['fix: Match search terms across accents','Sources/Search.swift','name.contains(query)','name.localizedStandardContains(query)'],
    ['test: Cover accented queries','Tests/SearchTests.swift','','XCTAssertTrue(matches("Café", "cafe"))']
  ]},
  {base:'v2.4.0',tag:'v2.4.1',sha:'c83e573',commits:[
    ['fix: Keep selection when clearing search','Sources/Search.swift','selection = nil','selection = storedSelection']
  ]}
]
const labels={feat:'Features',fix:'Fixes',test:'Tests'}
function markdown(range,grouped){
  const sections=new Map()
  for(const [subject] of range.commits){
    const [type,title]=subject.split(': ')
    const group=grouped?labels[type]:'Changes'
    if(!sections.has(group))sections.set(group,[])
    sections.get(group).push('- '+title)
  }
  return [...sections].map(([name,lines])=>'## '+name+'\n'+lines.join('\n')).join('\n\n')
}

function mount(host){
  const root=document.createElement('div')
  root.className='rs57'
  root.innerHTML=`
    <div class="rs-top">
      <b><svg class="icon" aria-hidden="true"><use href="#release-studio"/></svg> Orbit Desktop</b>
      <span>Simulation</span>
      <button class="rs-options" aria-expanded="false">Options</button>
    </div>
    <div class="rs-options-panel" hidden>
      <label><input name="blue" type="checkbox"> Blue tint</label>
      <label><input name="compact" type="checkbox"> Compact</label>
      <label><input name="hide-bars" type="checkbox"> Hide bars</label>
      <label><input name="large" type="checkbox"> Larger notes</label>
    </div>
    <div class="rs-tabs" role="group" aria-label="Release tools">
      <button>Assets</button><button>Changes</button><button>Notes</button><button>Draft</button>
    </div>
    <div class="rs-view">
      <div class="rs-row">
        <b>Aurora <code>v2.4.0</code></b>
        <span class="rs-state">Published</span>
        <span class="rs-count"></span>
      </div>
      <div class="rs-files" role="group" aria-label="Pick an asset"></div>
      <div class="rs-row rs-confirm">
        <div><small>SHA-256 prefix</small><code class="rs-hash"></code></div>
        <select aria-label="Sample archive" class="rs-sample">
          <option value="original">Original file</option>
          <option value="changed">Altered file</option>
        </select>
        <button class="rs-verify primary">Verify sample</button>
      </div>
    </div>
    <div class="rs-view" hidden>
      <div class="rs-row">
        <select class="rs-range" aria-label="Compare two tags"></select>
        <span class="rs-stats"></span>
      </div>
      <div class="rs-files" aria-label="Changed files"></div>
      <div class="rs-row rs-right"><button class="rs-generate primary">Generate notes</button></div>
    </div>
    <div class="rs-view" hidden>
      <div class="rs-row">
        <label>Notes for
          <select class="rs-target"></select>
        </label>
        <label><input type="checkbox" class="rs-group" checked> Group by category</label>
      </div>
      <textarea class="rs-notes" aria-label="Release notes in Markdown" spellcheck="false" maxlength="2500"></textarea>
      <div class="rs-row">
        <button class="rs-restore">Regenerate</button>
        <button class="rs-next primary">Draft v2.4.1</button>
      </div>
    </div>
    <div class="rs-view" hidden>
      <div class="rs-row">
        <b class="rs-heading">Create a draft</b>
        <span class="rs-state">Existing tag</span>
      </div>
      <div class="rs-meta">orbit/desktop <code>v2.4.1</code> <code class="rs-sha"></code></div>
      <div class="rs-edit">
        <input class="rs-title" aria-label="Draft title" placeholder="Release title" value="Aurora patch" maxlength="100">
        <textarea class="rs-body" aria-label="Draft release notes" placeholder="Release notes" maxlength="2500"></textarea>
        <div class="rs-row">
          <button class="rs-edit-notes">Edit in Notes</button>
          <button class="rs-review primary">Review draft</button>
        </div>
      </div>
      <div class="rs-preview" hidden>
        <b></b><pre></pre>
        <div class="rs-row">
          <button class="rs-back">Back</button>
          <button class="rs-stale">Simulate moved tag</button>
          <button class="rs-create primary">Simulate creating draft</button>
        </div>
      </div>
    </div>
    <div class="rs-status" role="status"></div>`
  host.append(root)
  const q=s=>root.querySelector(s)
  const tabs=[...root.querySelectorAll('.rs-tabs button')]
  const views=[...root.querySelectorAll('.rs-view')]
  const sample=q('.rs-sample'),range=q('.rs-range'),target=q('.rs-target')
  const notes=q('.rs-notes'),body=q('.rs-body'),title=q('.rs-title')
  const press=(b,on)=>b.setAttribute('aria-pressed',String(on))
  const state=(message,tone='')=>{
    q('.rs-status').textContent=message
    q('.rs-status').dataset.tone=tone
  }
  const patchCommit=releases[1].sha
  let selected=0,sha=patchCommit,review=null,created=false
  releases.forEach(({base,tag},i)=>{
    range.add(new Option(base+' → '+tag,String(i)))
    target.add(new Option(tag,String(i)))
  })
  const staged=releases.map(r=>markdown(r,true))
  const help=[
    'Choose a build, then check the original or altered sample.',
    'Select a file to see its patch, or generate notes for these commits.',
    'Edits stay in this tab. Only the v2.4.1 notes feed the new draft.',
    'Draft only. No data is sent to GitHub.'
  ]
  function show(i,move=false){
    views.forEach((page,n)=>{page.hidden=i!==n;press(tabs[n],i===n)})
    if(i===2){
      notes.value=staged[target.value]
      q('.rs-restore').textContent=notes.value===markdown(releases[target.value],q('.rs-group').checked)?'Regenerate':'Replace edits'
    }
    if(i===3){
      body.value=staged[1]
      if(!created)compose()
    }
    state(created&&i===3?'Draft saved in this tab. Nothing was published.':help[i])
    if(move)tabs[i].focus({preventScroll:true})
  }
  tabs.forEach((button,i)=>button.onclick=()=>show(i))
  q('.rs-options').onclick=e=>{
    const panel=q('.rs-options-panel')
    panel.hidden=!panel.hidden
    e.currentTarget.setAttribute('aria-expanded',String(!panel.hidden))
  }
  q('.rs-options-panel').onchange=({target:t})=>root.classList.toggle('rs-'+t.name,t.checked)

  q('.rs-count').textContent=total.toLocaleString('en-US')+' downloads'
  const assets=views[0].querySelector('.rs-files')
  files.forEach(([name,size,count,,symbol],i)=>{
    const button=document.createElement('button')
    // All template values here and in the comparison below are static fixtures.
    button.innerHTML=`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${glyphs[symbol]}</svg>
      <span>${name}<small>${size} MB</small></span>
      <span class="rs-bar"><i style="width:${100*count/files[0][2]}%"></i></span>
      <span class="rs-number">${count.toLocaleString('en-US')}<small>${100*count/total}%</small></span>`
    button.onclick=()=>{
      selected=i
      Array.from(assets.children).forEach((b,k)=>press(b,k===i))
      q('.rs-hash').textContent=files[i][3]+'…'
      state(help[0])
    }
    assets.append(button)
  })
  assets.firstElementChild.click()
  sample.onchange=()=>state(help[0])
  q('.rs-verify').onclick=()=>{
    const [file,,,hash]=files[selected]
    const actual=sample.value==='original'?hash:['0c8a420d4ebe','bb5669d4af48','c87e6e900256'][selected]
    if(actual===hash)state(file+' matches the sample digest.','good')
    else state('Mismatch for '+file+'. Got '+actual+'… instead. Do not use this file.','bad')
  }

  const changed=views[1].querySelector('.rs-files')
  range.onchange=()=>{
    const {commits}=releases[range.value]
    const commit=range.value==='1'?sha:releases[0].sha
    q('.rs-stats').textContent=commit+' · '+commits.length+(commits.length===1?' commit · 1 file':' commits · 3 files')
    changed.innerHTML=commits.map(([subject,path,before,after])=>`
      <details>
        <summary>
          <span><code>${path}</code><small>${subject}</small></span>
          <span class="rs-diff">+1 <span>−${before?1:0}</span></span>
        </summary>
        <code class="rs-patch"><span>${before?'− '+before:''}</span>+ ${after}</code>
      </details>`).join('')
  }
  range.onchange()
  function refreshNotes(){
    const i=target.value
    const initial=markdown(releases[i],true)
    const simple=markdown(releases[i],false)
    const existing=staged[i]
    if(existing!==initial&&existing!==simple){
      notes.value=existing
      state('Your edited notes are preserved. Choose Replace edits to regenerate them.')
      q('.rs-restore').textContent='Replace edits'
      return
    }
    generate()
  }
  function generate(){
    notes.value=staged[target.value]=markdown(releases[target.value],q('.rs-group').checked)
    q('.rs-restore').textContent='Regenerate'
    state(help[2])
  }
  q('.rs-generate').onclick=()=>{target.value=range.value;show(2,true);refreshNotes()}
  target.onchange=refreshNotes
  q('.rs-group').onchange=refreshNotes
  q('.rs-restore').onclick=generate
  notes.oninput=()=>{staged[target.value]=notes.value;q('.rs-restore').textContent='Replace edits'}
  q('.rs-next').onclick=()=>show(3,true)
  q('.rs-edit-notes').onclick=()=>{target.value='1';show(2,true);refreshNotes()}
  function compose(){
    q('.rs-stale').disabled=false
    review=null
    q('.rs-heading').textContent='Create a draft'
    q('.rs-sha').textContent=sha
    q('.rs-edit').hidden=false
    q('.rs-preview').hidden=true
    state(help[3])
  }
  body.oninput=()=>{staged[1]=body.value}
  q('.rs-back').onclick=()=>{compose();q('.rs-review').focus()}
  q('.rs-review').onclick=()=>{
    if(!title.value.trim()||!body.value.trim()){
      state('Enter a title and release notes before review.','bad')
      const field=title.value.trim()?body:title
      field.focus()
      return
    }
    review={sha,title:title.value.trim(),notes:body.value}
    q('.rs-heading').textContent='Review draft'
    q('.rs-preview b').textContent=review.title
    q('.rs-preview pre').textContent=review.notes
    q('.rs-edit').hidden=true
    q('.rs-preview').hidden=false
    q('.rs-back').focus()
    state('Confirm the tag, commit and text to simulate saving a draft.')
  }
  q('.rs-stale').onclick=()=>{
    sha=sha===patchCommit?'ca4d911':patchCommit
    range.onchange()
    state('The tag moved to '+sha+'. Try confirming this older review.','bad')
    q('.rs-stale').disabled=true
  }
  q('.rs-create').onclick=()=>{
    if(!review||created)return
    if(review.sha!==sha){
      compose()
      q('.rs-review').focus()
      state('Tag changed. Review the new commit before trying again.','bad')
      return
    }
    created=true
    q('.rs-heading').textContent='Draft created'
    q('.rs-preview .rs-row').hidden=true
    q('.rs-next').textContent='View draft'
    help[2]='The simulated draft is saved. Further edits stay in this scratchpad.'
    q('.rs-heading').tabIndex=-1
    q('.rs-heading').focus({preventScroll:true})
    state('Draft saved in this tab. Nothing was published.','good')
  }
  show(0)
}
export default {mount}
