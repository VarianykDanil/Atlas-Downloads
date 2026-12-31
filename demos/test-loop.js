// All values in Weekend Pass are fixtures. Typing can only filter the fixed
// suggestion lists. No page input is evaluated as Python or sent to a server.
const members=[
  ['weekday()', 'Monday is 0', day=>day+4],
  ['isoweekday()', 'Monday is 1', day=>day+5],
  ['day', 'Day of the month', day=>day+2],
  ['month', 'Month number', ()=>1]
]
const strings={
  Python:['upper()','lower()','strip()','title()'],
  TypeScript:['toUpperCase()','toLowerCase()','trim()','length'],
  Swift:['uppercased()','lowercased()','isEmpty','count'],
  Java:['toUpperCase()','toLowerCase()','strip()','length()'],
  Ruby:['upcase','downcase','strip','size'],
  Rust:['to_uppercase()','to_lowercase()','trim()','len()']
}
const days=['Friday','Saturday','Sunday']
const icon=name=>'<svg aria-hidden="true" class="icon"><use href="#'+name+'"/></svg>'
const result=n=>n>=6
const truth=x=>x?'True':'False'

// Keep the value on the source line and the accessible keyboard selection
// in sync, including when the user opens a list, types and presses Escape.
function picker(root, receiver, options, onSelect) {
  const field=root.querySelector('input'),list=root.querySelector('[role=listbox]')
  let selected=0,index=0,visible=[]
  function close(){
    field.value=receiver+'.'+options[selected][0]
    field.setAttribute('aria-expanded','false')
    field.removeAttribute('aria-activedescendant')
    list.hidden=true
  }
  function highlight(i){
    index=i
    const rows=list.querySelectorAll('[role=option]')
    rows.forEach((row,j)=>row.setAttribute('aria-selected',String(i===j)))
    if(rows[i])field.setAttribute('aria-activedescendant',rows[i].id)
    else field.removeAttribute('aria-activedescendant')
  }
  function accept(i){
    if(field.disabled||!visible[i])return
    selected=options.indexOf(visible[i])
    close()
    field.blur()
    onSelect(selected)
  }
  function filter(query){
    visible=options.filter(([key])=>key.toLowerCase().startsWith(query.toLowerCase()))
    list.replaceChildren(...visible.map(([key,help],i)=>{
      const row=document.createElement('button')
      row.type='button'
      row.id=list.id+'-'+i
      row.setAttribute('role','option')
      row.tabIndex=-1
      const value=document.createElement('code'),detail=document.createElement('small')
      value.textContent=key
      detail.textContent=help
      row.append(value,detail)
      row.onmousedown=e=>e.preventDefault()
      row.onclick=()=>accept(i)
      return row
    }))
    if(!visible.length)list.textContent='No match. Clear the prefix or press Escape.'
    field.setAttribute('aria-expanded','true')
    list.hidden=false
    highlight(0)
  }
  function open(){
    if(field.disabled)return
    field.focus({preventScroll:true})
    field.value=receiver+'.'
    filter('')
  }
  field.onfocus=()=>field.select()
  field.onclick=()=>{if(list.hidden)open()}
  field.oninput=()=>{
    const value=field.value
    const query=value.slice(value.lastIndexOf('.')+1)
    field.value=receiver+'.'+query
    filter(query)
  }
  field.onkeydown=e=>{
    if(e.key==='Escape'){e.preventDefault();close();return}
    if(!['ArrowDown','ArrowUp','Enter','Tab'].includes(e.key))return
    if(list.hidden){
      if(e.key!=='Tab'){e.preventDefault();open()}
      return
    }
    if(e.key==='Enter'||e.key==='Tab'){
      if(visible.length){e.preventDefault();accept(index)}
      else if(e.key==='Tab')close()
      return
    }
    e.preventDefault()
    if(visible.length)highlight((index+(e.key==='ArrowDown'?1:-1)+visible.length)%visible.length)
  }
  root.onfocusout=e=>{if(!root.contains(e.relatedTarget))close()}
  root.querySelector('[data-suggest]').onclick=open
  close()
  return {close,open,configure(next){options=next;selected=0;close()}}
}

function editor(id,label){
  return '<span class="tl-field"><input type="text" role="combobox" aria-label="'+label+'" aria-controls="'+id+'" aria-expanded="false" aria-autocomplete="list" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="36">'+
    '<button data-suggest aria-label="Show '+label+'">'+icon('next')+'</button></span>'+
    '<span class="tl-options" role="listbox" aria-label="'+label+'" hidden id="'+id+'"></span>'
}

export default {mount(host){
  const app=document.createElement('div')
  app.className='tl62'
  app.innerHTML=
    '<div class="tl-shell">'+
      '<div class="tl-tools">'+
        '<div class="tl-file"><b>Py</b><div><strong>weekend.py</strong><small>Weekend Pass</small></div></div>'+
        '<div class="tl-controls"><button data-debug>'+icon('debugger')+'Debug</button><button class="primary" data-run></button></div>'+
      '</div>'+
      '<div class="tl-code">'+
        '<div><span>1</span><code><em>def</em> <b>weekend</b>(day):</code></div>'+
        '<div><span>2</span><code>start = <i>6</i></code></div>'+
        '<div data-source><span>3</span><code>n = <span class="tl-picker">'+editor('tl-dates','date members')+'</span></code></div>'+
        '<div data-stop><button data-point aria-label="Breakpoint on line 4" title="Toggle breakpoint on line 4" aria-pressed="true">4</button><code><em>return</em> n &gt;= start</code></div>'+
      '</div>'+
      '<div class="tl-aux"><button data-show>Try a dot'+icon('next')+'</button><label><input type="checkbox" data-watch>Watch saves</label><label><input type="checkbox" checked data-cover>Coverage</label></div>'+
      '<div class="tl-results">'+
        '<div class="tl-head"><strong>Weekend tests</strong><small data-summary></small></div>'+
        '<div class="tl-days" role="group" aria-label="Select the test to debug">'+days.map((day,i)=>'<button data-day="'+i+'"><b>'+day+'</b><small></small></button>').join('')+'</div>'+
        '<div class="tl-locals" hidden><b>Locals</b><code data-local></code></div>'+
      '</div>'+
      '<p class="tl-note" role="status" aria-live="polite"></p>'+
    '</div>'+
    '<details class="tl-langs"><summary>Try string members in six languages</summary>'+
      '<div><select aria-label="Member example language">'+Object.keys(strings).map(x=>'<option>'+x+'</option>').join('')+'</select>'+
      '<span class="tl-picker">'+editor('tl-text','string members')+'</span></div>'+
      '<p>Type a dot after <code>title</code> and filter the sample list. Use ↑ or ↓, then Enter to insert.</p>'+
    '</details>'
  host.replaceChildren(app)
  const one=s=>app.querySelector(s), all=s=>[...app.querySelectorAll(s)]
  const run=one('[data-run]'),debug=one('[data-debug]'),point=one('[data-point]')
  const watch=one('[data-watch]'),cover=one('[data-cover]'),locals=one('.tl-locals')
  const summary=one('[data-summary]'),status=one('.tl-note'),buttons=all('[data-day]')
  let member=0,chosen=1,pause=true,stage='idle',timer,last,ran=false,measured=false,inspected=-1
  const dayValue=i=>members[member][2](i)
  const passed=i=>result(dayValue(i))===(i>0)

  function refresh(note){
    const busy=stage!=='idle',paused=stage==='paused'
    app.dataset.stage=stage
    const showCoverage=cover.checked&&ran&&measured
    app.dataset.covered=String(showCoverage)
    run.innerHTML=busy?'Cancel':icon('play')+(ran?'Rerun':'Run tests')
    debug.innerHTML=paused?icon('play')+'Continue':icon('debugger')+'Debug'
    debug.disabled=busy&&!paused
    point.setAttribute('aria-pressed',String(pause))
    for(const el of all('.tl-shell input, .tl-shell [data-suggest], [data-point], [data-show], [data-day]'))el.disabled=busy
    const count=days.filter((_,i)=>passed(i)).length
    summary.textContent=busy?(paused?'Paused · Line 4':'Running…'):ran?
      count+'/3 passed'+(showCoverage?' · 3/3 lines':''):inspected>=0?'1 test debugged':'January 2–4, 2026'
    buttons.forEach((b,i)=>{
      b.setAttribute('aria-pressed',String(i===chosen))
      const checked=ran||inspected===i
      b.dataset.state=checked?(passed(i)?'ok':'fail'):'ready'
      b.querySelector('small').textContent=checked?(passed(i)?'✓ Passed':'× Failed'):(i?'Weekend':'Workday')
    })
    if(note)status.textContent=note
  }

  function finish(){
    stage='idle'
    ran=true
    measured=cover.checked
    const bad=days.findIndex((_,i)=>!passed(i))
    if(bad>=0)chosen=bad
    refresh(bad<0?'Passed. Both Saturday and Sunday now count as weekends.':
      days[bad]+' returned '+truth(result(dayValue(bad)))+'. Expected '+truth(bad>0)+'. Try day.isoweekday() on line 3.')
  }
  function finishDebug(){
    stage='idle'
    inspected=chosen
    refresh(days[chosen]+' returned '+truth(result(dayValue(chosen)))+'. '+
      (passed(chosen)?'Test passed. Run the suite to check the other days.':'Expected '+truth(chosen>0)+'. Try day.isoweekday() on line 3.'))
  }
  function launch(inspect=false){
    if(stage!=='idle')return
    date.close()
    name.close()
    locals.hidden=true
    ran=false
    inspected=-1
    stage='running'
    refresh(inspect?'Debugging test_'+days[chosen].toLowerCase()+'…':'Checking Friday, Saturday and Sunday…')
    timer=setTimeout(()=>{
      if(!inspect){finish();return}
      if(!pause){finishDebug();return}
      stage='paused'
      const value=dayValue(chosen)
      const changed=last?.day===chosen&&last.number!==value
      one('[data-local]').textContent='n = '+(changed?last.number+' → ':'')+value+'   start = 6'
      last={day:chosen,number:value}
      locals.hidden=false
      refresh('Paused before return. '+days[chosen]+' has n = '+value+'. The comparison will return '+truth(result(value))+'.')
    },510)
  }
  run.onclick=()=>{
    if(stage==='idle'){launch();return}
    clearTimeout(timer)
    stage='idle'
    locals.hidden=true
    refresh('Stopped. The rule is unchanged.')
  }
  debug.onclick=()=>{
    if(stage!=='paused'){launch(true);return}
    stage='running'
    refresh('Continuing '+days[chosen]+'…')
    timer=setTimeout(finishDebug,330)
  }
  point.onclick=()=>{
    pause=!pause
    refresh(pause?'Debug will pause on line 4.':'Breakpoint off. Debug will finish without pausing.')
  }
  buttons.forEach((b,i)=>b.onclick=()=>{
    chosen=i
    locals.hidden=true
    refresh('Debug '+days[i]+' to inspect the value. Expected '+truth(i>0)+'.')
  })
  cover.onchange=()=>refresh(cover.checked&&ran&&!measured?'Rerun the tests to collect line coverage.':'')
  watch.onchange=()=>refresh(watch.checked?'Choosing a date member will save the example and rerun the tests.':'Run tests when you’re ready.')
  const date=picker(one('[data-source] .tl-picker'),'day',members,i=>{
    member=i
    ran=false
    inspected=-1
    locals.hidden=true
    if(watch.checked)launch()
    else refresh('Saved day.'+members[i][0]+'. Run tests or debug to check the change.')
  })
  one('[data-show]').onclick=date.open
  const choices=lang=>strings[lang].map(value=>[value,value.includes('(')?'Method':'Property'])
  const name=picker(one('.tl-langs .tl-picker'),'title',choices('Python'),()=>{})
  one('select').onchange=e=>{name.configure(choices(e.target.value));name.open()}
  refresh('Debug Saturday to inspect its weekday number, or choose a member on line 3.')
  return ()=>clearTimeout(timer)
}}
