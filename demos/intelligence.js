// Beacon is a simulation. Use only the three bundled examples and evaluate the
// displayed boundary directly. No file access, test processes or model calls.
const tests=[
  {name:'test_monday',day:0,hour:9,label:'Monday',expected:'online',line:8},
  {name:'test_closing_time',day:4,hour:17,label:'Friday',expected:'offline',line:11},
  {name:'test_weekend',day:5,hour:11,label:'Saturday',expected:'offline',line:14}
]
function result(test,limit){
  return test.day<limit && test.hour>=9 && test.hour<17?'online':'offline'
}
function icon(name){
  return '<svg aria-hidden="true" class="icon"><use href="#'+name+'"/></svg>'
}
function condition(limit){
  return '<span>if </span>weekday &lt; <b>'+limit+'</b><span> and 9 &lt;= hour &lt; 17:</span>'
}
const stages=[
  ['Saturday counts as a weekday','Monday is day 0, so Saturday is 5. The check accepts 5 and returns online at 11 am.','Review patch'],
  ['Keep only Monday to Friday','Change the day limit. Keep the hours and tests intact.','Apply patch'],
  ['One line changed','Rerun all three tests to check weekends, opening time and closing time.','Rerun 3 tests'],
  ['The weekend check passes','Saturday now returns offline. The service still opens on Monday at 9 am and closes on Friday at 5 pm.','Undo patch']
]
function mount(host){
  const box=document.createElement('div')
  box.className='intelligence'
  box.innerHTML=`
    <div class="ai-head">
      <strong>${icon('intelligence')}Beacon <span>· Simulation</span></strong>
      <span class="ai-mode">Local analysis</span>
      <button class="ai-context" aria-expanded="false" aria-controls="ai-evidence">${icon('code')}Context</button>
    </div>
    <div id="ai-evidence" hidden>
      <p>Only the example code and test results are used here. This simulation never contacts a model.</p>
      <strong>test_beacon.py · <span></span></strong><code></code>
      <strong>beacon.py · Line 6</strong><code></code>
    </div>
    <div class="ai-grid">
      <div class="ai-tests">
        <div class="ai-count"></div>
        <div class="ai-list" role="group" aria-label="Inspect a test">${tests.map(t=>
          '<button><span></span>'+t.name+'</button>').join('')}</div>
        <div class="ai-detail" aria-live="polite"></div>
      </div>
      <div class="ai-analysis">
        <div class="ai-notes" aria-live="polite" aria-atomic="true">
          <strong></strong>
          <p></p>
        </div>
        <div class="ai-code">
          <div>${icon('code')}beacon.py · Line 6</div>
          <code class="ai-old"></code>
          <code class="ai-new"></code>
        </div>
        <div class="ai-actions">
          <button class="ai-back"></button>
          <button class="ai-primary primary"></button>
        </div>
      </div>
    </div>`
  host.append(box)
  const get=s=>box.querySelector(s)
  const toggle=get('.ai-context'),context=get('#ai-evidence')
  const rows=Array.from(box.querySelectorAll('.ai-list button'))
  const action=get('.ai-primary'),back=get('.ai-back')
  let step=0,selected=2,restored=false
  function inspect(index){
    selected=index
    const test=tests[index]
    const received=result(test,step===3?5:6)
    const status=step===2?'pending':received===test.expected?'pass':'fail'
    const call='availability('+test.day+', '+test.hour+')'
    rows.forEach((row,i)=>row.setAttribute('aria-pressed',String(index===i)))
    get('.ai-detail').innerHTML=`
      <strong>${test.label} · ${String(test.hour).padStart(2,'0')}:00</strong>
      <code>${call}</code>
      <div>Expected <span>${test.expected}</span></div>
      <div>Received <span class="ai-${status}">${step===2?'Pending':received}</span></div>`
    get('#ai-evidence strong span').textContent='Line '+test.line
    get('#ai-evidence code').textContent='self.assertEqual('+call+', "'+test.expected+'")'
    get('#ai-evidence code:last-child').innerHTML=condition(step<2?6:5)
  }
  function show(index){
    step=index
    const [title,summary,label]=stages[index]
    const pending=step===2
    const limit=step===3?5:6
    const failures=tests.filter(t=>result(t,limit)!==t.expected).length
    box.dataset.step=String(step)
    get('.ai-count').textContent=pending?'3 tests pending':(tests.length-failures)+' passed'+(failures?' · '+failures+' failed':'')
    rows.forEach((row,i)=>{
      const test=tests[i],status=pending?'pending':result(test,limit)===test.expected?'pass':'fail'
      row.setAttribute('aria-label',test.name+' · '+status)
      const badge=row.querySelector('span')
      badge.className='ai-'+status
      badge.innerHTML=pending?'–':icon(status==='pass'?'check':'close')
    })
    get('.ai-notes strong').textContent=restored&&step===0?'Original code restored':title
    get('.ai-notes p').textContent=restored&&step===0?'The original limit includes Saturday again. You’re seeing the first test run.':summary
    get('.ai-old').hidden=step>=2
    get('.ai-old').innerHTML=(step===1?'− ':'')+condition(6)
    get('.ai-new').hidden=step===0
    get('.ai-new').innerHTML=(step===1?'+ ':'')+condition(5)
    back.hidden=step!==1&&!pending
    back.textContent=pending?'Undo':'Cancel'
    action.textContent=label
    inspect(2)
  }
  rows.forEach((row,i)=>row.onclick=()=>inspect(i))
  toggle.onclick=()=>{
    context.hidden=!context.hidden
    toggle.setAttribute('aria-expanded',String(!context.hidden))
  }
  back.onclick=()=>{restored=step===2;show(0);action.focus({preventScroll:true})}
  action.onclick=()=>{restored=step===3;show(restored?0:step+1)}
  show(0)
}
export default [{
  id:'41',name:'Atlas Intelligence',
  description:'Why does Beacon open on Saturday? Inspect a failed Python test, review a local fix and rerun the suite.',
  mount
}]
