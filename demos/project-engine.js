// Every session owns its buffers. The demo never visits a repository or runs code.
export default {mount(host){
  const app=document.createElement('div')
  app.className='pe60'
  app.innerHTML=
    '<div class="pe-bar"><b><svg aria-hidden="true" class="icon"><use href="#project-engine"/></svg>Relay Maps</b>'+
    '<div class="pe-tabs" role="group" aria-label="Search mode"><button aria-pressed="true">Text</button>'+
    '<button aria-pressed="false">Workspace</button></div>'+
    '<button data-engine aria-expanded="false">Engine</button></div>'+
    '<div class="pe-options" hidden>'+
    '<label><input type="checkbox" data-ignore checked>Git ignores</label>'+
    '<label><input type="checkbox" data-case checked>Match case</label>'+
    '<label><input type="checkbox" data-word checked>Whole word</label>'+
    '<label>Scope <select><option value="">Project</option><option>src/</option><option>test/</option><option>vendor/</option></select></label>'+
    '<p><code>/.gitignore</code> excludes <code>vendor/</code>. <code>src/.gitignore</code> excludes <code>*.generated.ts</code> and keeps <code>!pin.generated.ts</code>.</p></div>'+
    '<div class="pe-fields"><label>Find<input type="search" spellcheck="false" maxlength="36" value="locatePin" placeholder="Find text"></label>'+
    '<label>Replace<input type="text" maxlength="36" spellcheck="false" value="resolvePin" placeholder="Empty deletes"></label></div>'+
    '<div class="pe-summary"><span></span><select data-layout aria-label="Preview layout"><option value="inline">Inline</option><option value="split">Before &amp; after</option></select><label><input type="checkbox" data-all> Select all</label></div>'+
    '<div class="pe-review"></div>'+
    '<div class="pe-footer"><p role="status"></p><button data-undo disabled>Undo batch</button>'+
    '<button data-apply class="primary">Apply selected</button><button data-back hidden>Show matches</button></div>'
  host.append(app)
  const one=s=>app.querySelector(s)
  const tabs=[...app.querySelectorAll('.pe-tabs button')]
  const [find,replace]=app.querySelectorAll('.pe-fields input')
  const panel=one('.pe-options'),engine=one('[data-engine]'),ignore=one('[data-ignore]')
  const word=one('[data-word]'),sensitive=one('[data-case]'),scope=one('select')
  const all=one('[data-all]'),apply=one('[data-apply]'),undo=one('[data-undo]'),back=one('[data-back]')
  const layout=one('[data-layout]')
  const summary=one('.pe-summary span'),review=one('.pe-review'),status=one('[role=status]')
  const samples=[
    ['src/pin.ts','export function locatePin(id: string) {\n  return pins.get(id)\n}'],
    ['src/route.ts','export function route(start, end) {\n  return [locatePin(start), locatePin(end)]\n}'],
    ['test/route.ts','function testRoute() {\n  expect(locatePin("port")).toBeDefined()\n  expect(locatePinLabel("port")).toBe("Port")\n}'],
    ['src/pin.generated.ts','export const home = locatePin("home")'],
    ['src/cache.generated.ts','export const cached = locatePin("station")'],
    ['vendor/tiles.ts','export function tile(key) {\n  return locatePin(key)\n}']
  ]
  const files=samples.map(([path,original])=>({path,original,text:original}))
  // Model only the two displayed sample rule files, including the nested exception.
  function ignored(path){
    if(path.startsWith('vendor/'))return true
    return path.startsWith('src/')&&path.endsWith('.generated.ts')&&path!=='src/pin.generated.ts'
  }
  const node=(tag,text,cls)=>{
    const el=document.createElement(tag)
    if(text!==undefined)el.textContent=text
    if(cls)el.className=cls
    return el
  }
  const count=(n,noun)=>n+' '+noun+(n===1?'':noun==='match'?'es':'s')
  let workspace=false,previous=null,results=[],message='',terms=['locatePin','']
  function selectMode(symbols){
    terms[Number(workspace)]=find.value
    workspace=symbols
    tabs.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===Number(workspace))))
    find.value=terms[Number(workspace)]
    find.placeholder=workspace?'Symbol name':'Find text'
    replace.parentElement.hidden=word.parentElement.hidden=workspace
    render()
  }
  function title(file){
    const row=node('span',undefined,'pe-path')
    row.append(node('span',file.path))
    if(file.text!==file.original)row.append(node('em','Unsaved'))
    return row
  }
  function symbolList(filtered){
    for(const file of filtered){
      for(const match of file.text.matchAll(/^(?:export )?(?:function|const) ([$\w]+)/gm)){
        const name=match[1]
        if(!fold(name).includes(fold(find.value)))continue
        const button=node('button',undefined,'pe-symbol')
        const kind=match[0].includes('function ')?'ƒ':'C'
        button.append(node('i',kind),node('code',name),title(file))
        button.setAttribute('aria-label','Find uses of '+name+' in project, defined in '+file.path)
        button.onclick=()=>{
          terms[0]=name
          replace.value=name
          selectMode(false)
          replace.select()
        }
        review.append(button)
      }
    }
    const n=review.childElementCount
    summary.textContent=count(n,'declaration')
    status.textContent=message||(n?'Choose a declaration to find its uses.':'Try a shorter name or change the scope.')
    if(!n)review.append(node('p','No declarations found.','pe-empty'))
  }
  // ASCII folding preserves the offsets used by preview and apply.
  const fold=s=>sensitive.checked?s:s.replace(/[A-Z]/g,c=>c.toLowerCase())
  function update(){
    const chosen=results.filter(h=>h.check.checked)
    all.disabled=!results.length
    all.checked=chosen.length===results.length&&chosen.length>0
    all.indeterminate=chosen.length>0&&!all.checked
    const changed=chosen.filter(h=>h.original!==replace.value)
    apply.disabled=!changed.length
    status.textContent=message||(changed.length
      ?count(changed.length,'edit')+' across '+count(new Set(changed.map(h=>h.file)).size,'file')
      :chosen.length?'Enter a different replacement.':results.length?'Select matches to change.':'')
  }
  function hit(file,line,n,column,offset){
    const check=node('input')
    check.type='checkbox'
    check.checked=true
    check.setAttribute('aria-label',file.path+', line '+n+', column '+(column+1))
    check.onchange=()=>{message='';update()}
    const end=column+find.value.length
    const original=line.slice(column,end)
    const row=node('label',undefined,'pe-hit')
    const change=node('code')
    const left=line.slice(0,column),right=line.slice(end)
    if(layout.value==='split'){
      const before=node('span'),after=node('span')
      before.append(left,node('del',original),right)
      after.append(left,node('ins',replace.value),right)
      change.className='pe-diff'
      change.append(before,after)
    }else{
      change.append(left,node('del',original))
      if(replace.value)change.append(node('ins',replace.value))
      change.append(right)
    }
    row.append(check,node('small',String(n)),change)
    results.push({check,file,original,start:offset+column})
    return row
  }
  function textList(filtered){
    const query=fold(find.value)
    for(const file of filtered){
      if(!query)break
      const group=node('div',undefined,'pe-group')
      let offset=0,n=0
      for(const line of file.text.split('\n')){
        n++
        const value=fold(line)
        let from=0
        while(results.length<100){
          const at=value.indexOf(query,from)
          if(at===-1)break
          from=at+query.length
          if(word.checked&&(/[$\w]/.test(line[at-1]||'')||/[$\w]/.test(line[from]||'')))continue
          group.append(hit(file,line,n,at,offset))
        }
        offset+=line.length+1
      }
      if(group.childElementCount){
        group.prepend(title(file))
        review.append(group)
      }
    }
    const limit=results.length===100
    summary.textContent=(limit?'First ':'')+count(results.length,'match')+' · '+count(review.childElementCount,'file')
    if(!results.length)review.append(node('p',query?'No matching text in this scope.':'Enter a search term.','pe-empty'))
    update()
  }
  function render(note=''){
    message=note
    results=[]
    review.replaceChildren()
    review.scrollTop=0
    undo.disabled=!previous
    back.hidden=true
    layout.hidden=apply.hidden=all.parentElement.hidden=workspace
    const filtered=files.filter(f=>f.path.startsWith(scope.value)&&(!ignore.checked||!ignored(f.path)))
    if(workspace)symbolList(filtered)
    else textList(filtered)
  }
  apply.onclick=()=>{
    const edits=results.filter(h=>h.check.checked&&h.original!==replace.value)
    if(!edits.length||workspace)return
    const before=files.map(f=>f.text)
    // Apply from the right to preserve offsets when the replacement length changes.
    for(const h of edits.reverse()){
      const s=h.file.text
      h.file.text=s.slice(0,h.start)+replace.value+s.slice(h.start+h.original.length)
    }
    if(files.some(f=>f.text.length>4096)){
      files.forEach((f,i)=>f.text=before[i])
      render('Sample size exceeded. Try a shorter replacement.')
      return
    }
    previous=before
    const n=new Set(edits.map(h=>h.file)).size
    render(count(edits.length,'edit')+' applied · '+count(n,'unsaved file'))
    review.replaceChildren()
    summary.textContent='Changed buffers'
    layout.hidden=apply.hidden=all.parentElement.hidden=true
    back.hidden=false
    for(const [i,f] of files.entries()){
      if(f.text===before[i])continue
      review.append(title(f),node('pre',f.text))
    }
  }
  back.onclick=()=>render()
  undo.onclick=()=>{
    if(!previous)return
    files.forEach((f,i)=>f.text=previous[i])
    previous=null
    render('Batch undone. Previous text restored.')
  }
  all.onchange=()=>{
    for(const h of results)h.check.checked=all.checked
    message=''
    update()
  }
  engine.onclick=()=>{
    panel.hidden=!panel.hidden
    engine.setAttribute('aria-expanded',String(!panel.hidden))
  }
  for(const control of [ignore,word,sensitive,scope])control.onchange=()=>render()
  tabs.forEach((button,i)=>{button.onclick=()=>selectMode(i===1)})
  find.oninput=()=>render()
  replace.oninput=layout.onchange=()=>{
    // Keep the selection while trying a different replacement.
    const selected=results.map(h=>h.check.checked)
    const scroll=review.scrollTop
    render()
    results.forEach((h,i)=>h.check.checked=selected[i])
    review.scrollTop=scroll
    update()
  }
  render()
  return ()=>app.remove()
}}
