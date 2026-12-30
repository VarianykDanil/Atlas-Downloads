// Local practice data only. Run 248's failure is deterministic at this SHA.
// The fix is a different commit, not an effect of rerunning the failed test.
const jobs=['Lint','Build','Unit tests','Deploy']
const starts=[0,1,42,101]
const ids=['timeline','logs','tests','artifacts']
const failure='Expected £0.00 for an order of £50.00, received £5.00'
const source='tests/shipping.test.ts:18:23'
const runs={
  248:{sha:'e3bb1d7',duration:[29,40,57,0],tests:[true,false,true]},
  249:{sha:'f031a4e',duration:[29,40,57,22],tests:[true,true,true]}
}
const states=['Passed','Failed','Skipped']
const signs=['✓','×','–']
const scenarios=['Below £50 · delivery fee applies','Exactly £50 · free delivery','Above £50 · free delivery']
const scope=['Failed jobs','Selected job','Entire workflow']

function mount(host){
  const root=document.createElement('div')
  root.className='ac56'
  root.innerHTML=`
    <div class="ac-toolbar">
      <b><svg class="icon" aria-hidden="true"><use href="#actions-studio"/></svg> Orbit Checkout</b>
      <span>Simulation</span>
      <button type="button" class="ac-gear" aria-expanded="false">Options</button>
    </div>
    <div class="ac-preferences" hidden>
      <label><input type="checkbox" name="ice"> Ice palette</label>
      <label><input type="checkbox" name="solid"> Solid panel</label>
      <label><input type="checkbox" name="large"> Large logs</label>
      <label><input type="checkbox" name="wrap" checked> Wrap logs</label>
      <label><input type="checkbox" name="times" checked> Timestamps</label>
      <label><input type="checkbox" name="duration" checked> Durations</label>
    </div>
    <div class="ac-meta">
      <select aria-label="Select sample run" class="ac-run">
        <option value="248">Checkout CI #248</option>
        <option value="249">Checkout CI #249</option>
      </select>
      <span class="ac-badge"></span>
      <code>fix/shipping</code><code class="ac-sha"></code>
      <span class="ac-attempt"></span>
    </div>
    <div class="ac-inspect">
      <div class="ac-tabs" role="group" aria-label="Run details"></div>
      <div class="ac-page"></div>
      <div class="ac-foot">
        <button type="button" class="ac-compare"></button>
        <button type="button" class="ac-rerun primary">Preview rerun…</button>
      </div>
    </div>
    <div class="ac-confirm" hidden>
      <b>Preview a simulated rerun</b>
      <div class="ac-source"></div>
      <label>Scope <select class="ac-scope"></select></label>
      <p class="ac-impact"></p>
      <p>This exercise stays in your tab. A real rerun may deploy code or use billable minutes.</p>
      <div class="ac-foot">
        <button type="button" class="ac-cancel">Back</button>
        <button type="button" class="ac-stale">Simulate newer attempt</button>
        <button type="button" class="ac-start primary">Confirm simulation</button>
      </div>
    </div>
    <div class="ac-note" role="status"></div>`
  host.append(root)
  const q=s=>root.querySelector(s)
  const page=q('.ac-page'),chooser=q('.ac-run')
  const attempt={248:1,249:1}
  let n=248,job=2,tab=0,preview=null,onlyFailures=false
  const run=()=>runs[n]
  const status=i=>run().duration[i]===0?2:i===2&&!run().tests[1]?1:0
  const note=text=>q('.ac-note').textContent=text
  const toggle=(button,on)=>button.setAttribute('aria-pressed',String(on))
  const focus=el=>el.focus({preventScroll:true})
  const chip=s=>`<span class="ac-status ac-s${s}"><i aria-hidden="true">${signs[s]}</i> ${states[s]}</span>`
  const button=(parent,label,click)=>{
    const el=document.createElement('button')
    el.type='button'
    el.textContent=label
    el.onclick=click
    parent.append(el)
    return el
  }
  const tabs=['Timeline','Logs','Tests','Artifacts'].map((label,i)=>button(q('.ac-tabs'),label,()=>show(i)))
  q('.ac-gear').onclick=e=>{
    const box=q('.ac-preferences')
    box.hidden=!box.hidden
    e.currentTarget.setAttribute('aria-expanded',String(!box.hidden))
  }
  q('.ac-preferences').onchange=({target})=>{
    root.classList.toggle('ac-opt-'+target.name,target.checked!==target.defaultChecked)
  }
  function changeRun(){
    n=Number(chooser.value)
    job=2
    onlyFailures=false
    preview=null
    q('.ac-inspect').hidden=false
    q('.ac-confirm').hidden=true
    show(0)
    note(n===249?'The new commit includes £50 in the free shipping rule. All tests pass.':'')
  }
  chooser.onchange=changeRun
  q('.ac-compare').onclick=()=>{
    chooser.value=n===248?'249':'248'
    changeRun()
  }
  function updateHeader(){
    q('.ac-sha').textContent=run().sha
    q('.ac-badge').innerHTML=chip(status(2))
    q('.ac-attempt').textContent='Attempt '+attempt[n]
    q('.ac-compare').textContent=n===248?'Compare fix #249 →':'← See failure #248'
  }
  function show(index){
    tab=index
    updateHeader()
    note('')
    tabs.forEach((b,i)=>toggle(b,i===tab))
    page.dataset.view=ids[index]
    page.replaceChildren()
    page.scrollTop=0
    const render=[timeline,logs,tests,artifacts][index]
    render()
  }
  function openLog(index,term=''){
    job=index
    show(1)
    const input=q('.ac-search')
    if(input){
      input.value=term
      input.oninput()
      focus(input)
    }else focus(q('.ac-job'))
  }

  function timeline(){
    const length=run().duration
    const total=Math.max(...length.map((duration,i)=>duration?starts[i]+duration:0))
    page.innerHTML='<div class="ac-grid"></div><div class="ac-hint"></div>'
    const grid=q('.ac-grid')
    for(const [i,title] of jobs.entries()){
      const s=status(i)
      const b=button(grid,title,()=>openLog(i))
      const dur=length[i]
      b.className='ac-lane ac-s'+s
      b.title=title+' · '+states[s]+' · Inspect log'
      b.setAttribute('aria-label',b.title+(dur?' · '+dur+' seconds':''))
      b.innerHTML=`<span><i aria-hidden="true">${signs[s]}</i>${title}</span>
        <span class="ac-track"><span style="margin-left:${starts[i]/total*100}%;width:${dur/total*100}%"></span></span>
        <span class="ac-duration">${dur?dur+'s':'Skipped'}</span>`
    }
    const axis=document.createElement('div')
    axis.className='ac-axis'
    axis.innerHTML=`<span>0s</span><span>${total/2}s</span><span>${total}s</span>`
    grid.append(axis)
    const failed=status(2)===1
    const hint=q('.ac-hint')
    hint.classList.toggle('ac-fixed',!failed)
    hint.innerHTML=failed?'<span><b>1 failed test</b> · Shipping at £50</span>':'<span><b>3 tests passed</b> · Checkout deployed</span>'
    button(hint,failed?'Find failure →':'Inspect tests →',()=>{onlyFailures=failed;show(2);focus(q('.ac-tests button'))})
  }

  function tests(){
    page.innerHTML=`
      <div class="ac-tools"><b>Shipping</b><button type="button" class="ac-only">Failures only</button></div>
      <div class="ac-tests"></div>`
    const list=q('.ac-tests')
    function render(){
      list.replaceChildren()
      toggle(q('.ac-only'),onlyFailures)
      run().tests.forEach((passed,i)=>{
        if(passed&&onlyFailures)return
        const row=document.createElement('div')
        row.className='ac-test'
        row.innerHTML=`<div>${chip(passed?0:1)}<span>${scenarios[i]}</span></div>`
        if(!passed){
          const p=document.createElement('p')
          p.textContent=failure
          row.append(p)
          button(row,source+' →',()=>openLog(2,'Expected'))
        }
        list.append(row)
      })
      if(!list.childElementCount)list.textContent='No failures in this run.'
      button(list,'View test log',()=>openLog(2))
    }
    q('.ac-only').onclick=()=>{onlyFailures=!onlyFailures;render()}
    render()
  }

  function artifacts(){
    page.innerHTML=`
      <div class="ac-artifact"><b>storefront-build</b><span>3.3 MB · Build</span></div>
      <div class="ac-artifact"><b>coverage-report</b><span>548 KB · Unit tests</span></div>
      <p>Sample artifact metadata only. A completed build is available even if a later test fails.</p>`
    button(page,'Open test report →',()=>{onlyFailures=false;show(2);focus(q('.ac-only'))})
  }

  function logs(){
    page.innerHTML=`<div class="ac-tools">
      <select class="ac-job" aria-label="Job log"></select>
      <input type="search" class="ac-search" placeholder="Search log" aria-label="Search sample log">
      </div>
      <div class="ac-lines" tabindex="0" aria-label="Job output" role="region"></div>
      <div class="ac-tail"><span></span></div>`
    const failed=status(2)===1
    const select=q('.ac-job')
    jobs.forEach((label,i)=>select.add(new Option(label,String(i))))
    select.value=String(job)
    select.onchange=()=>{job=Number(select.value);show(1);focus(q('.ac-job'))}
    const messages=[
      ['Run lint','Checking 28 files','0 warnings · 0 errors'],
      ['Compile checkout','Bundle application','Upload storefront-build','Build complete'],
      ['Run unit tests','TOKEN=••••••','PASS · Below £50',failed?'FAIL · Exactly £50':'PASS · Exactly £50',
       failed?failure:'Expected £0.00, received £0.00',source,'PASS · Above £50',failed?'Process exited with code 1':'Process exited with code 0'],
      [failed?'Skipped because Unit tests failed.':'Publish storefront-build',...(failed?[]:['Deployment complete'])]
    ][job]
    const input=q('.ac-search'),lines=q('.ac-lines')
    input.oninput=()=>{
      const needle=input.value.trim().toLowerCase()
      lines.replaceChildren()
      messages.forEach((text,i)=>{
        if(!text.toLowerCase().includes(needle))return
        const line=document.createElement('div')
        if(job===2&&failed&&[3,4,5,7].includes(i))line.className='ac-error'
        const t=document.createElement('time')
        const seconds=starts[job]+i
        t.textContent='23:'+String(50+Math.floor(seconds/60))+':'+String(seconds%60).padStart(2,'0')
        line.append(t,text)
        lines.append(line)
      })
      if(!lines.childElementCount)lines.textContent='No matching lines.'
      lines.scrollTop=lines.scrollLeft=0
      q('.ac-tail span').textContent=lines.childElementCount+' / '+messages.length+' lines'
    }
    input.oninput()
    if(failed)button(q('.ac-tail'),'Failed test →',()=>{onlyFailures=true;show(2);focus(q('.ac-only'))})
    else button(q('.ac-tail'),'All tests →',()=>{onlyFailures=false;show(2);focus(q('.ac-only'))})
  }

  function close(){
    preview=null
    q('.ac-inspect').hidden=false
    q('.ac-confirm').hidden=true
    focus(q('.ac-rerun'))
  }
  function chooseScope(){
    const i=Number(q('.ac-scope').value)
    preview={n,attempt:attempt[n],sha:run().sha,job,scope:i}
    const impact=['Unit tests and dependent jobs',jobs[job]+' and any dependent jobs','All four jobs']
    q('.ac-impact').textContent=impact[i]+' will use the same revision. '+(n===248?'Retrying won’t fix the £50 rule.':'The sample deployment may run again.')
    q('.ac-source').textContent='@you · orbit/checkout · #'+n+' · '+preview.sha+' · Attempt '+attempt[n]+' → '+(attempt[n]+1)
  }
  q('.ac-rerun').onclick=()=>{
    const select=q('.ac-scope')
    select.disabled=false
    q('.ac-stale').disabled=false
    select.replaceChildren()
    scope.forEach((name,i)=>{
      const option=new Option(i===1?name+' · '+jobs[job]:name,String(i))
      option.disabled=(i===0&&status(2)!==1)||(i===1&&status(job)===2)
      select.add(option)
    })
    select.value=tab===1&&status(job)!==2?'1':status(2)===1?'0':'2'
    select.onchange=chooseScope
    chooseScope()
    note('')
    q('.ac-inspect').hidden=true
    q('.ac-confirm').hidden=false
    focus(select)
  }
  q('.ac-cancel').onclick=()=>{close();note('')}
  q('.ac-stale').onclick=()=>{
    attempt[n]++
    updateHeader()
    q('.ac-scope').disabled=true
    q('.ac-stale').disabled=true
    note('Another attempt started elsewhere. This preview is out of date.')
  }
  q('.ac-start').onclick=()=>{
    const valid=preview && preview.n===n && preview.attempt===attempt[n] && preview.sha===run().sha &&
      preview.job===job && preview.scope===Number(q('.ac-scope').value)
    close()
    if(!valid){
      note('Rerun blocked. Review the new attempt and preview again.')
      return
    }
    attempt[n]++
    show(0)
    note('Attempt '+attempt[n]+' simulated. '+(n===248?'Same commit, same failure. Compare the fix in #249.':'The corrected commit passed.')+' Nothing ran on GitHub.')
  }
  changeRun()
}

export default {mount}
