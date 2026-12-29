// Mirror Beacon's three examples locally. The input only changes a number in
// this model. No user-supplied source or native project commands are executed.
const tests=[
  {day:0,hour:9,online:true},
  {day:4,hour:17,online:false},
  {day:5,hour:11,online:false}
]
const days=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']
const available=(limit,day,hour)=>day<limit&&hour>=9&&hour<17
const state=online=>online?'online':'offline'

function mount(host){
  const panel=document.createElement('div')
  panel.className='fix-lab'
  panel.innerHTML=`
    <div class="fix-head">
      <strong><svg class="icon" aria-hidden="true"><use href="#fix-check"/></svg>Beacon</strong>
      <span class="fix-status" role="status"></span>
    </div>
    <div class="fix-canvas">
      <div class="fix-clock">Weekly hours <span>09:00 – 17:00</span></div>
      <ol class="fix-week" aria-label="Beacon schedule at 11:00">
        ${days.map(day=>`<li><span>${day.slice(0,3)}</span><b aria-hidden="true"></b></li>`).join('')}
      </ol>
      <div class="fix-failure">
        <strong>Saturday at 11:00</strong>
        <code>availability(5, 11)</code>
        <div>Expected <b>offline</b> · Received <b>online</b></div>
      </div>
      <div class="fix-review" hidden>
        <div class="fix-file"><strong>beacon.py</strong> · Line 6</div>
        <div class="fix-diff">
          <div><small>− Original</small>
            <code>if weekday &lt; <b>6</b> <span>and 9 &lt;= hour &lt; 17:</span></code>
          </div>
          <div><small class="fix-label">+ Suggestion</small>
            <code>if weekday &lt; <input class="fix-limit" aria-label="First closed day, 0 to 7" aria-describedby="fix-hint" inputmode="numeric" value="5" autocomplete="off"> <span>and 9 &lt;= hour &lt; 17:</span></code>
          </div>
        </div>
        <div class="fix-hint" id="fix-hint" aria-live="polite"></div>
        <code class="fix-command" hidden>python3 -m unittest test_beacon</code>
      </div>
      <div class="fix-report" hidden>
        <div class="fix-file"><strong>test_beacon.py</strong> · Simulation</div>
        <ol class="fix-tests" aria-label="Test results">
          ${tests.map(({day,hour})=>`<li>${days[day]} ${String(hour).padStart(2,'0')}:00 <span></span></li>`).join('')}
        </ol>
        <div class="fix-verdict"></div>
      </div>
    </div>
    <div class="fix-actions">
      <span>Browser simulation</span>
      <button class="fix-cancel" hidden>Cancel</button>
      <button class="fix-undo" hidden>Undo</button>
      <button class="fix-next primary">Inspect source</button>
    </div>`
  host.append(panel)
  const get=name=>panel.querySelector('.fix-'+name)
  const status=get('status'),input=get('limit'),next=get('next'),undo=get('undo'),cancel=get('cancel')
  const original=6
  let step,limit=original

  function schedule(value){
    Array.from(get('week').children).forEach((tile,i)=>{
      const open=available(value,i,11)
      tile.dataset.state=open!==(i<5)?'error':state(open)
      tile.setAttribute('aria-label',days[i]+', '+state(open)+(tile.dataset.state==='error'?', unexpected':''))
      tile.querySelector('b').textContent=open?'On':'Off'
    })
  }
  function preview(){
    const valid=/^[0-7]$/.test(input.value)
    const value=Number(input.value)
    next.disabled=!valid||value===original
    input.setAttribute('aria-invalid',String(!valid))
    get('hint').textContent=!valid?'Enter one number from 0 to 7.':
      value===original?'This matches the original. Saturday is day 5.':
      'Monday is 0 and Saturday is 5. Edit the number to preview the week.'
    schedule(valid?value:original)
  }
  function show(stage){
    step=stage
    get('failure').hidden=stage!=='failure'
    get('review').hidden=stage!=='review'&&stage!=='applied'
    get('report').hidden=stage!=='report'
    undo.hidden=stage==='failure'||stage==='review'
    cancel.hidden=stage!=='review'
    get('command').hidden=stage!=='applied'
    next.hidden=stage==='report'
    next.disabled=false
    input.readOnly=stage!=='review'
    panel.dataset.stage=stage
    schedule(limit)
    if(stage==='failure'){
      status.textContent='1 failed · 2 passed'
      next.textContent='Inspect source'
    }else if(stage==='review'){
      input.value='5'
      status.textContent='Preview'
      next.textContent='Apply edit'
      get('label').textContent='+ Suggestion'
      preview()
    }else if(stage==='applied'){
      status.textContent='Unverified'
      next.textContent='Verify 3 tests'
      get('label').textContent='+ Applied'
      get('hint').textContent='Review the sample command before verifying. This demo simulates the result.'
    }else{
      let passed=0
      tests.forEach(({day,hour,online},i)=>{
        const actual=available(limit,day,hour)
        const row=get('tests').children[i]
        row.dataset.pass=String(actual===online)
        if(actual===online)passed++
        row.querySelector('span').textContent=(actual===online?'✓ ':'✕ ')+state(actual)
      })
      status.textContent=passed+' / 3 passed'
      panel.dataset.stage=passed<3?'fail':limit===5?'pass':'warning'
      get('verdict').textContent=passed!==3?'A check failed. Undo the edit and try a different day.':
        limit===5?'All three checks passed. Beacon opens Monday through Friday.':
        'All three tests pass, but Beacon closes too early in the week. Undo and try 5.'
    }
  }
  input.oninput=preview
  input.onkeydown=event=>{
    if(step!=='review')return
    if(event.key==='Escape')cancel.click()
    if(event.key==='Enter')next.click()
  }
  next.onclick=()=>{
    if(step==='failure'){
      show('review')
      input.focus()
      input.select()
    }else if(step==='review'){
      preview()
      if(next.disabled)return
      limit=Number(input.value)
      show('applied')
      next.focus()
    }else if(step==='applied'){
      show('report')
      undo.focus()
    }
  }
  cancel.onclick=undo.onclick=()=>{
    limit=original
    show('failure')
    next.focus()
  }
  show('failure')
}

export default [{
  id:'47',name:'Fix & Verify',
  description:'Beacon should close on weekends. Inspect the Saturday failure, edit the cutoff and verify three simulated tests.',
  mount
}]
