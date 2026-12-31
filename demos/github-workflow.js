// Disposable fixtures only. Every ref, local check and review lives inside this mount.
const branch='fix/free-shipping',base='8ea41c3'
const checks=[4999,5000,5001]
const icon=id=>'<svg aria-hidden="true" class="icon"><use href="#'+id+'"/></svg>'
const button=(action,label,primary=false,disabled=false)=>
  '<button type="button" data-gw="'+action+'"'+(primary?' class="primary"':'')+(disabled?' disabled':'')+'>'+label+'</button>'

export default {mount(host){
  const root=document.createElement('div')
  root.className='gw63'
  host.append(root)
  let tab='ship',current=branch,fix=base,origin=base,tracking=base,tree=null,verified=null
  let operation=null,uncertain=false,reviewed=false,adding=null,notice='The revised rule includes orders worth exactly £50.'
  let message='Include £50 orders in free delivery'
  const notes=new Map()
  const head=()=>current==='main'?base:fix
  const staged=()=>fix===base
  const fee=(n,patched)=>n>5000||(patched&&n===5000)?0:500
  const money=pence=>'£'+(pence/100).toFixed(2)
  const tabs={ship:'Fix & push',branches:'Branches',review:'Line review'}
  const prompt=()=>{
    if(current==='main')return 'Return to '+branch+' to continue.'
    if(staged())return 'The one-line fix is staged.'
    if(uncertain)return 'Delivery unknown. Check origin before trying another push.'
    if(origin===fix)return 'Origin has '+fix+'. Review the changed line.'
    if(verified!==fix)return 'Verify '+fix+' before pushing.'
    return 'All three checks passed on '+fix+'.'
  }
  function preview(){
    const {action,sha,target,title,description}=operation
    return '<section class="gw-confirm"><strong>'+title+'</strong><small>'+description+'</small>'+
      (action==='commit'?'<code data-message></code>':'')+
      (action==='review'?'<blockquote data-preview></blockquote>':'')+
      '<div class="gw-row"><code>'+sha+' → '+target+'</code></div>'+
      '<div class="gw-row">'+button('confirm','Confirm '+action,true)+button('cancel','Cancel')+
      (action==='push'?button('advance','Simulate new commit')+button('timeout','Simulate lost reply'):'')+'</div></section>'
  }
  function diff(){
    const old=current==='main'
    return '<div class="gw-diff"><div class="gw-row"><strong>delivery.py</strong><small>'+
      (old?'On main':staged()?'Staged · 1 file':'Committed · '+fix)+'</small></div>'+
      '<code>  1    def delivery_fee(subtotal):</code>'+
      '<code class="'+(old?'':'gw-remove')+'">  2  '+(old?' ':'−')+'   return 0 if subtotal <b>&gt;</b> 5000 else 500</code>'+
      (old?'':'<code class="gw-add">  2  +   return 0 if subtotal <b>&gt;=</b> 5000 else 500</code>')+'</div>'
  }
  function shipping(){
    let commands
    if(current==='main')commands=button('switch','Review switch to fix',true)
    else if(staged())commands='<label>Commit message<input data-title maxlength="88" autocomplete="off"></label>'+button('commit','Review commit',true)
    else if(uncertain)commands=button('inspect','Check origin',true)
    else if(origin===fix)commands=button('open','Review line 2',true)
    else commands=button('verify',verified===fix?'Verify again':'Verify commit',verified!==fix)+button('push','Review push',verified===fix,verified!==fix)
    const passed=verified===head()
    const results=checks.map(n=>{
      const expected=n>=5000?0:500
      const result=fee(n,current!=='main')
      const valid=result===expected
      return '<div><small>'+money(n)+' order</small><strong>'+money(result)+'</strong><small class="'+(valid?'gw-good':'gw-warn')+'">'+
        (!valid?'Expected £0':passed?'✓ Passed':'Shipping')+'</small></div>'
    }).join('')
    return diff()+'<div class="gw-checks">'+results+'</div>'+
      '<div class="gw-row gw-controls">'+commands+'</div>'
  }
  function branches(){
    const row=(ref,sha)=>'<div class="gw-row"><code>'+ref+'</code><code>'+sha+'</code></div>'
    return '<section class="gw-refs">'+row('main',base)+row(branch,fix)+row('origin/main',base)+
      (tracking!==base?row('origin/'+branch,tracking):'')+
      (tree?row('review/fees · ../parcels-review',tree):'')+'</section>'+
      '<p>'+ (staged()?'Commit the staged change before switching. A sibling worktree leaves it untouched.':
        'Switch between clean branches or check out a new branch in a sibling folder.')+'</p>'+
      '<div class="gw-row">'+button('fetch','Review fetch')+button('switch','Switch to '+(current==='main'?branch:'main'),false,staged())+
      button('worktree',tree?'Worktree created':'New worktree',false,!!tree)+'</div>'
  }
  function discussion(){
    if(origin===base||uncertain)return '<p>Push the verified fix and check its receipt to open the sample pull request.</p>'+button('back','Go to fix',true)
    return '<div class="gw-row"><strong>#18 · Free delivery</strong><code>'+origin+'</code></div>'+
      '<div class="gw-diff"><code class="gw-add">2  +   return 0 if subtotal <b>&gt;=</b> 5000 else 500</code></div>'+
      (adding!==null?'<label>New line 2 · delivery.py<textarea maxlength="240" rows="3" data-editor></textarea></label>'+
        '<div class="gw-row">'+button('save','Keep draft',true)+button('discard','Cancel')+'</div>':
        (notes.has(origin)?'<blockquote><small>'+(reviewed?'Example comment':'Draft on line 2')+'</small><span data-note></span></blockquote>':'')+
        (reviewed?button('back','View commit'):
          '<div class="gw-row">'+button('edit',notes.has(origin)?'Edit draft':'+ Comment on line 2',!notes.has(origin))+
          (notes.has(origin)?button('submit','Preview review',true)+button('remove','Remove draft'):'')+'</div>'))
  }
  function render(focus){
    const currentSHA=head()
    const at=tab==='review'?origin:currentSHA
    root.innerHTML='<div class="gw-card"><div class="gw-row gw-top">'+icon('github-workflow')+
      '<div><strong>Parcels</strong><small>Local simulation</small></div><div class="gw-ref"><code>'+
      (tab==='review'?branch:current)+'</code><small>'+at+'</small></div></div>'+
      '<div class="gw-row gw-tabs" role="group" aria-label="Parcels views">'+Object.entries(tabs).map(([key,label])=>
        '<button type="button" data-gw="'+key+'" aria-pressed="'+(tab===key)+'">'+label+'</button>').join('')+'</div>'+
      '<div class="gw-body">'+(operation?preview():tab==='ship'?shipping():tab==='branches'?branches():discussion())+'</div>'+
      '<div role="status" tabindex="-1" class="gw-status">'+icon('git-studio')+'<span></span></div></div>'
    root.querySelector('.gw-status span').textContent=notice||prompt()
    const value=(selector,text)=>{const el=root.querySelector(selector);if(el)el.textContent=text}
    value('[data-note]',notes.get(origin))
    value('[data-message]',message)
    value('[data-preview]',notes.get(origin))
    const title=root.querySelector('[data-title]'),editor=root.querySelector('[data-editor]')
    if(title)title.value=message
    if(editor)editor.value=adding
    if(focus) (editor||root.querySelector('.gw-status')).focus({preventScroll:true})
  }
  function plan(action,target,title,description){
    operation={action,sha:tab==='review'?origin:head(),target,title,description}
    notice='Review this simulated operation. Cancel to leave everything as it was.'
  }
  function confirm(){
    const {action,sha,target}=operation
    operation=null
    if(sha!==(action==='review'?origin:head()) || (action==='push' && (verified!==sha || uncertain))){
      notice='Blocked. This revision changed. Verify the new commit and preview again.'
      return
    }
    switch(action){
      case 'commit':
        fix='bc51d27'
        notice='Committed on '+branch+'. Verify the new revision.'
        break
      case 'push':
        origin=tracking=sha
        notice='Pushed '+sha+' to local origin. The line review is ready.'
        break
      case 'switch':
        current=target
        tab='ship'
        notice='Switched to '+current+'. '+prompt()
        break
      case 'worktree':
        tree=sha
        notice='Created ../parcels-review at '+sha+'. Your current checkout is unchanged.'
        break
      case 'fetch':
        tracking=origin
        notice='Fetched '+target+' at '+origin+'. Local files are unchanged.'
        break
      case 'review':
        reviewed=true
        notice='Example review added on line 2. Nothing was sent to GitHub.'
    }
  }
  root.oninput=e=>{
    if(e.target.hasAttribute('data-title'))message=e.target.value
    if(e.target.hasAttribute('data-editor'))adding=e.target.value
  }
  root.onclick=e=>{
    const control=e.target.closest('[data-gw]')
    if(!control||control.disabled)return
    const action=control.dataset.gw
    notice=''
    if(Object.hasOwn(tabs,action)){
      operation=null
      tab=action
      if(tab==='review')notice='Comments follow the reviewed commit in this tab.'
      if(tab==='branches')notice='Each action has a separate preview.'
    }else switch(action){
      case 'commit':
        if(!message.trim()){notice='Enter a commit message first.';break}
        plan(action,branch,'Commit one staged file','delivery.py · Include the exact £50 boundary.')
        break
      case 'verify':
        verified=checks.every(n=>fee(n,true)===(n>=5000?0:500))?fix:null
        break
      case 'push':
        plan(action,'origin/'+branch,'Push one commit','Local origin · 3 checks passed · New remote branch')
        break
      case 'advance':
        fix='aecfd98'
        verified=null
        notice='Another commit moved HEAD. Confirm to see the stale push blocked.'
        break
      case 'timeout':
        if(operation.sha!==fix){confirm();break}
        origin=fix
        uncertain=true
        operation=null
        notice='Receipt missing. No automatic retry. Check the remote before continuing.'
        break
      case 'inspect':
        tracking=origin
        uncertain=false
        notice='Origin already has '+origin+'. No second push needed.'
        break
      case 'switch':
        plan(action,current==='main'?branch:'main','Switch branch','Use the existing checkout. The working tree is clean.')
        break
      case 'worktree':
        plan(action,'review/fees','Create a new worktree','Check out a new branch in ../parcels-review.')
        break
      case 'fetch':
        plan(action,origin===base?'origin/main':'origin/'+branch,'Fetch one branch','Update the tracking reference from local origin.')
        break
      case 'confirm':confirm();break
      case 'cancel':operation=null;notice='Cancelled. No changes applied.';break
      case 'open':tab='review';break
      case 'back':tab='ship';break
      case 'edit':adding=notes.get(origin)||'Can we keep the test for exactly £50?';break
      case 'discard':adding=null;break
      case 'save':
        if(!adding.trim()){notice='Write a comment before keeping this draft.';break}
        notes.set(origin,adding)
        adding=null
        notice='Draft kept on '+origin+' until you reset or leave this demo.'
        break
      case 'remove':notes.delete(origin);notice='Draft removed.';break
      case 'submit':plan('review','Parcels #18','Post example review','delivery.py · New line 2 · Only visible in this simulation.');break
    }
    render(true)
  }
  render(false)
  return ()=>{root.onclick=root.oninput=null}
}}
