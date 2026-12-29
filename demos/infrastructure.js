// Disposable, tab-local example. This demo has no Docker or cluster connection.
function mount(host){
  const box=document.createElement('div')
  box.className='infra'
  box.innerHTML=`
    <div class="if-head">
      <svg aria-hidden="true" class="icon"><use href="#infra"/></svg>
      <div><strong>summit-api</strong><span>Docker simulation</span></div>
      <span class="if-status"></span>
    </div>
    <div class="if-body">
      <div class="if-config">
        <div class="if-switch" role="group" aria-label="Service view">
          <button class="if-show">Topology</button>
          <button class="if-toggle">History</button>
        </div>
        <div class="if-graph">
          <div class="if-image">python:3.13-alpine</div>
          <div class="if-nodes"></div>
          <div class="if-totals"></div>
        </div>
        <div class="if-history" hidden><strong>Deployment log</strong><ol></ol></div>
      </div>
      <div class="if-resources">
        <strong class="if-title">Per replica</strong>
        <div class="if-inputs">
          <label>Replicas<select class="if-count" aria-label="Replica count"></select></label>
          <label>CPU (mCPU)<select class="if-cpu" aria-label="CPU per replica in millicores"></select></label>
          <label>RAM (MiB)<select class="if-ram" aria-label="Memory per replica in MiB"></select></label>
        </div>
        <div class="if-review" hidden></div>
        <button class="if-action primary">Preview</button>
      </div>
    </div>
    <div class="if-foot">
      <p role="status"></p>
      <div><button class="if-back">Roll back</button><button class="if-remove">Remove</button><button class="if-cancel" hidden>Cancel</button></div>
    </div>`
  host.append(box)
  const get=sel=>box.querySelector(sel)
  const action=get('.if-action'),back=get('.if-back'),remove=get('.if-remove'),cancel=get('.if-cancel')
  const topology=get('.if-show'),history=get('.if-toggle'),log=get('.if-history'),graph=get('.if-graph')
  const fields=[
    ['count','Replicas',[1,2,3,4],''],
    ['cpu','CPU',[100,250,500,1000],' mCPU'],
    ['ram','Memory',[128,256,512,1024],' MiB']
  ]
  let active={count:1,cpu:250,ram:128},draft={count:2,cpu:500,ram:256},revision=1
  let review=null,previous=null,showLog=false
  const records=['r1 · Started one replica on port 8080.']
  const same=(a,b)=>a&&b&&fields.every(([key])=>a[key]===b[key])
  const nodeCount=n=>n+(n===1?' replica':' replicas')
  for(const [key,,values] of fields){
    const field=get('.if-'+key)
    for(const v of values)field.add(new Option(v,v))
    field.onchange=()=>{
      draft[key]=Number(field.value)
      showLog=false
      render(same(draft,active)?'This matches the current revision. Change a value to preview a new one.':'The running service stays unchanged until you confirm.')
    }
  }
  function draw(plan){
    const nodes=get('.if-nodes')
    nodes.replaceChildren()
    nodes.style.setProperty('--n',plan.count)
    for(let i=0;i<plan.count;i++){
      const node=document.createElement('div')
      node.className='if-node'
      node.innerHTML=`<svg viewBox="0 0 64 67" aria-hidden="true">
        <path d="M1 46 32 31 63 46 32 63Z" fill="currentColor" opacity=".13"/>
        <path d="M6 19 32 6 58 19V45L32 59 6 45Z" fill="currentColor" opacity=".12"/>
        <path d="M6 19 32 6 58 19 32 33Z" fill="currentColor" opacity=".65"/>
        <path d="M32 33 58 19V45L32 59Z" fill="currentColor" opacity=".28"/>
        <path d="M6 19 32 6 58 19V45L32 59 6 45Z M6 19 32 33 58 19M32 33V59" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" fill="none"/>
        <path d="m13 32 11 6m-11 1 6 3" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
      </svg><span>0${i+1}</span>`
      nodes.append(node)
    }
    get('.if-totals').textContent=nodeCount(plan.count)+' · '+plan.cpu*plan.count+' mCPU · '+plan.ram*plan.count+' MiB'
    graph.setAttribute('aria-label',get('.if-totals').textContent)
  }
  function render(message){
    const mode=review?.mode
    const plan=review?review.plan:draft
    box.dataset.mode=mode||'edit'
    get('.if-status').textContent=active?'r'+revision+' · '+active.count+' running':'Stopped'
    get('.if-inputs').hidden=!!review
    get('.if-title').textContent=mode==='rollback'?'Restore r'+previous.revision:mode==='remove'?'Remove service':mode==='deploy'?'Review changes':'Configuration'
    for(const [key] of fields)get('.if-'+key).value=draft[key]
    const diff=get('.if-review')
    diff.hidden=!review
    if(review){
      diff.replaceChildren()
      for(const [key,title,,unit] of fields){
        const row=document.createElement('div')
        const before=active?active[key]:'–',after=plan?plan[key]:'–'
        row.innerHTML='<span>'+title+'</span><b>'+before+' → '+after+(plan?unit:'')+'</b>'
        row.classList.toggle('if-changed',before!==after)
        diff.append(row)
      }
    }
    action.disabled=!review&&!!same(active,draft)
    action.textContent=mode==='rollback'?'Confirm rollback':mode==='remove'?'Confirm removal':mode==='deploy'?'Deploy':'Preview'
    back.hidden=!!review||!previous
    remove.hidden=!!review||!active
    cancel.hidden=!review
    get('.if-foot p').textContent=message
    draw(plan||active)
    log.hidden=!showLog
    graph.hidden=showLog
    topology.setAttribute('aria-pressed',String(!showLog))
    history.setAttribute('aria-pressed',String(showLog))
    log.querySelector('ol').replaceChildren(...records.map(text=>{
      const row=document.createElement('li')
      row.textContent=text
      return row
    }))
  }
  function preview(mode,plan){
    review={mode,plan}
    showLog=false
    render(mode==='remove'?'Stop all running replicas? You can restore this revision.':
      mode==='rollback'?'Check the earlier limits before restoring them.':'Compare the running service with your draft, then choose Deploy.')
    action.focus({preventScroll:true})
  }
  action.onclick=()=>{
    if(!review){preview('deploy',{...draft});return}
    const {mode,plan}=review
    const source=previous?.revision
    if(active)previous={revision,plan:active}
    else previous=null
    active=plan
    review=null
    if(plan){
      draft={...plan}
      revision++
      records.unshift('r'+revision+(mode==='rollback'?' · Restored r'+source:' · Deployed')+' · '+nodeCount(plan.count)+' at '+plan.cpu+' mCPU and '+plan.ram+' MiB each.')
    }else records.unshift('Removed r'+revision+' · No replicas running.')
    records.length=Math.min(records.length,8)
    showLog=false
    render(mode==='remove'?'Service removed. Roll back to restore the last configuration.':
      mode==='rollback'?'Restored r'+source+' as r'+revision+'. Open History to trace the changes.':
      'Revision '+revision+' is running. Try a rollback or adjust the limits again.')
    const target=back.hidden?get('.if-count'):back
    target.focus({preventScroll:true})
  }
  back.onclick=()=>preview('rollback',previous.plan)
  remove.onclick=()=>preview('remove',null)
  cancel.onclick=()=>{
    review=null
    render('Review canceled. Your draft is still here.')
    get('.if-count').focus({preventScroll:true})
  }
  topology.onclick=()=>{showLog=false;render('The diagram shows the selected configuration.')}
  history.onclick=()=>{showLog=true;render('Only confirmed actions appear in the deployment log.')}
  render('Preview your draft to compare it with the running replica.')
}
export default [{
  id:'44',name:'Infrastructure Studio',
  description:'Scale a simulated Docker service, review the changes and roll back a revision. The Mac app can also export Kubernetes JSON.',
  mount
}]
