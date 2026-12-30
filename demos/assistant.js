// A local Constellation walkthrough. Only the three marked tokens can change.
// Inputs stay in this panel and are never interpreted as code or sent anywhere.
const icon=id=>'<svg class="icon" aria-hidden="true"><use href="#'+id+'"/></svg>'
const stages=[['Scout','search'],['Builder','code'],['Reviewer','check']]
const references=[
  [0,5,'def ','(star: Star):'],
  [1,2,'from .guide import ',''],
  [1,11,'canvas[y][x] = ','(star)']
]
const reserved=new Set(('False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield marker render show position canvas stars star x y FAINT BRIGHT CUTOFF BORDER Star title legend rows len range').split(' '))

function mount(host){
  const lab=document.createElement('div')
  lab.className='ai2-lab'
  lab.innerHTML=[
    '<div class="ai2-top"><strong>'+icon('intelligence')+' Constellation</strong><span>Offline demo</span></div>',
    '<div class="ai2-goal"><label for="ai2-name">Rename <code>marker</code> to</label>',
    '<input id="ai2-name" value="glyph" maxlength="24" spellcheck="false" autocomplete="off" autocapitalize="off" aria-describedby="ai2-hint" aria-label="New Python function name"></div>',
    '<div class="ai2-roles" role="group" aria-label="Agent steps">',
    stages.map(([role,symbol])=>'<button>'+icon(symbol)+role+'</button>').join(''),
    '</div>',
    '<div class="ai2-body">',
    '<div class="ai2-context"><p>Allow edits in both files to keep the chart working.</p>',
    '<div class="ai2-files">'+['guide.py','chart.py'].map((file,i)=>
      '<div><label><input type="checkbox" checked aria-label="Allow edits in sky/'+file+'">sky/'+file+'</label>'+
      references.filter(([f])=>f===i).map(([,n,b,a])=>
        '<div class="ai2-line"><small>'+n+'</small><code>'+b+'<mark>marker</mark>'+a+'</code></div>').join('')+
      '</div>').join('')+
    '</div></div>',
    '<div class="ai2-plan" hidden><p>Edit the step labels or change the new name above.</p>'+
    ['Rename the definition','Update the import and call'].map((step,i)=>
      '<label><span>'+ (i+1) +'</span><input maxlength="64" value="'+step+'" aria-label="Plan step '+(i+1)+'"></label>').join('')+
    '<code>marker '+icon('arrow')+' <b></b></code></div>',
    '<div class="ai2-review" hidden>'+
    ['guide.py','chart.py'].map((file,i)=>
      '<div class="ai2-change"><strong>sky/'+file+'</strong><span></span></div>'+
      references.filter(([f])=>f===i).map(([,n,b,a])=>
        '<div class="ai2-line"><small>'+n+'</small><code>'+b+'<del>marker</del> <ins></ins>'+a+'</code></div>').join('')).join('')+
    '</div>',
    '<p role="status" id="ai2-hint"></p>',
    '</div>',
    '<div class="ai2-actions"><button class="ai2-back">Back</button><button class="primary ai2-next"></button></div>'
  ].join('')
  host.append(lab)
  const get=name=>lab.querySelector('.ai2-'+name)
  const all=selector=>Array.from(lab.querySelectorAll(selector))
  const name=lab.querySelector('#ai2-name'),hint=lab.querySelector('#ai2-hint')
  const files=all('.ai2-files input'),steps=all('.ai2-plan input'),roles=all('.ai2-roles button')
  const next=get('next'),back=get('back')
  let page=0

  function update(){
    const issue=!/^[A-Za-z_][A-Za-z0-9_]*$/.test(name.value)
      ?'Use letters, digits or underscores. Start with a letter or underscore.'
      :reserved.has(name.value)?'Choose a new name that is free in this example.':''
    const allowed=files.every(file=>file.checked)
    const planned=steps.every(step=>step.value.trim().length>0)
    const applied=page===3
    const message=issue||(!allowed?'This change needs permission to edit both files.':
      page===1&&!planned?'Give both steps a name.':'')
    lab.dataset.step=page
    name.readOnly=page>=2
    name.setAttribute('aria-invalid',String(!!issue))
    roles.forEach((button,i)=>{
      button.disabled=applied||i>page+1||(i>page&&!!message)
      button.setAttribute('aria-pressed',String(i===Math.min(2,page)))
    })
    get('context').hidden=page!==0
    get('plan').hidden=page!==1
    get('review').hidden=page<2
    if(page===1)get('plan').querySelector('b').textContent=issue?'…':name.value
    if(page>=2){
      all('.ai2-change span').forEach((label,i)=>label.textContent=steps[i].value.trim())
      all('.ai2-review ins').forEach(label=>label.textContent=name.value)
      all('.ai2-review del').forEach(label=>label.hidden=applied)
    }
    hint.textContent=message||[
      'Scout found a definition, an import and a call.',
      'Builder proposes three replacements across two files.',
      'Review the edits, then check test_sky.py on your Mac.',
      'Updated both sample files. No tests ran.'
    ][page]
    hint.classList.toggle('ai2-caution',!!message)
    back.hidden=page===0||applied
    next.disabled=!!message
    next.textContent=['Build plan','Review changes','Apply to both files','Undo changes'][page]
  }

  function go(index){
    page=index
    update()
    next.focus({preventScroll:true})
  }

  next.onclick=()=>go((page+1)%4)
  back.onclick=()=>go(page-1)
  roles.forEach((button,i)=>button.onclick=()=>go(i))
  lab.addEventListener('input',update)
  lab.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&page>0&&page<3){
      event.preventDefault()
      go(page-1)
    }else if(event.key==='Enter'&&!event.isComposing&&!event.target.readOnly&&event.target.matches('input[type=text],input:not([type])')){
      event.preventDefault()
      next.click()
    }
  })
  update()
}

export default [{
  id:'49',name:'Atlas Intelligence 2.0',
  description:'Plan a rename with three offline agents. Pick a new name, review the edits across two Python files and undo the change in this simulation.',
  mount
}]
