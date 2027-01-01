// The dial shows the ratio of measured times, not a score. A standalone
// operation switches the entire instrument to milliseconds.
const ns = 'http://www.w3.org/2000/svg'
const ms = v => v.toFixed(v<.1?3:2)
const ratio = v => v.toFixed(v>=100?1:2)
const degrees = f => -120 + 240*f
const stat = (test, tail) => tail?[test.p95,test.otherP95]:[test.atlas,test.other]

function gauge(panel) {
  const marks=panel.querySelector('.tick-marks')
  const labels=panel.querySelector('.gauge-labels')
  const needle=panel.querySelector('.needle')
  const arc=panel.querySelector('.lit-arc')
  const number=panel.querySelector('#readout')
  const unit=panel.querySelector('#gauge-unit')
  const ticks=80
  for(let n=0;n<=ticks;n++){
    const tick=document.createElementNS(ns,'path')
    const angle=degrees(n/ticks)
    const major=n%10===0
    tick.setAttribute('d','M250 18v'+(major?18:n%5===0?12:7))
    tick.setAttribute('transform','rotate('+angle+' 250 230)')
    tick.setAttribute('stroke-width',major?'3':'1.5')
    marks.append(tick)
    if(!major)continue
    const text=document.createElementNS(ns,'text')
    const radian=angle*Math.PI/180
    text.setAttribute('x',250+170*Math.sin(radian))
    text.setAttribute('y',236-170*Math.cos(radian))
    labels.append(text)
  }
  let reading=0, seen=false
  function sweep(){
    needle.style.transform='rotate('+degrees(reading)+'deg)'
    arc.style.strokeDashoffset=1-reading
  }
  const observer=new IntersectionObserver(([e])=>{
    if(!e.isIntersecting)return
    seen=true
    sweep()
    observer.disconnect()
  },{threshold:.24})
  observer.observe(panel)
  return (time,other)=>{
    const value=other===null?time:other/time
    // Nine major ticks with equal spacing, including zero. Keep labels
    // short even on sub-millisecond samples and large cached speedups.
    // Keep the common comparisons on a 16× dial and zoom in near parity.
    const step=other===null
      ? [.125,.25,.5,1,2,5,10,20].find(n=>n*8>=value)
      : [.25,2,5,10,20,25,50,100,200,250,500,1000].find(n=>n*8>=value)
    const interval=step || Math.ceil(value/8)
    reading=value/(interval*8)
    Array.from(labels.children).forEach((label,i)=>{
      label.textContent=interval<=.125 && i%2?'':(interval*i).toString()
    })
    number.textContent=other===null?ms(time):ratio(value)+'×'
    unit.textContent=other===null?'MILLISECONDS':'RELATIVE SPEED'
    if(seen)sweep()
  }
}

export async function dashboard({motion,toast,desktop}){
  const root=document.querySelector('#performance')
  const get=s=>root.querySelector(s)
  const panel=get('.instruments')
  const select=get('#bench-choice')
  const switches=[...get('.metric-title').querySelectorAll('button')]
  const shortcuts=[...panel.querySelectorAll('[data-test]')]
  const lines=[...panel.querySelectorAll('.timing')]
  const table=get('tbody')
  const all=get('#bench-all')
  const response=await fetch(new URL('./benchmarks/results.json?v=74.1',import.meta.url))
  if(!response.ok)throw new Error('Benchmark data unavailable')
  const {tests}=await response.json()
  const featuredId={mac:'tsx-import',win:'tsx-import-windows',linux:'tsx-import-linux'}[desktop]
  const featured=tests.find(item=>item.id===featuredId) || tests[0]
  const updateGauge=gauge(get('.tach'))
  let test=featured, tail=false

  function shareURL(){
    const url=new URL(location.href)
    url.hash='performance/'+test.id+(tail?'/p95':'')
    return url
  }
  function render(){
    const [a,b]=stat(test,tail)
    const times=[a,b]
    const metric=tail?'P95':'Median'
    select.value=test.id
    get('#build').textContent=test.group+'　/　'+test.version
    switches.forEach((key,i)=>key.setAttribute('aria-pressed',String(Boolean(i)===tail)))
    shortcuts.forEach(key=>key.setAttribute('aria-pressed',String(key.dataset.test===test.id)))
    updateGauge(a,b)
    lines.forEach((line,i)=>{
      line.hidden=times[i]===null
      if(line.hidden)return
      line.querySelector('span').textContent=i?test.baseline:'Atlas '+test.version
      line.querySelector('strong').textContent=ms(times[i])+' ms'
      line.querySelector('i').style.transform='scaleX('+times[i]/Math.max(a,b)+')'
    })
    get('.sr-bench').textContent=b===null?'':('Relative speed of Atlas is '+ratio(b/a)+' times the comparison speed.')
    const delta=Math.abs(a-b)
    get('#summary-time').textContent=b===null?
      metric+' time for Atlas alone. No paired comparison.':
      a===b?metric+' times were equal.':
      metric+' response took '+ms(delta)+' ms less in '+(a<b?'Atlas':test.baseline)+'.'
    get('#context').textContent=test.detail
    get('#bench-source').href=test.source
    get('#bench-source').textContent=test.source.endsWith('.json')?'Raw samples':'Test details'
    all.querySelector('summary span').textContent=tests.length+' · '+metric
    for(const [i,row] of Array.from(table.rows).entries()){
      const [t1,t2]=stat(tests[i],tail)
      row.cells[1].textContent=ms(t1)
      row.cells[3].textContent=t2===null?'—':ms(t2)
      row.querySelector('button').setAttribute('aria-pressed',String(test===tests[i]))
    }
  }
  function choose(target,percentile=tail){
    test=target
    tail=percentile
    render()
    history.replaceState(history.state,'',shareURL())
  }
  const groups=new Map()
  for(const item of tests){
    if(!groups.has(item.group)){
      const group=document.createElement('optgroup')
      group.label=item.group
      groups.set(item.group,group)
      select.append(group)
    }
    // Keep both historical filename runs distinguishable in the selector and table.
    const name=item.id==='first-local'||item.id==='first-paths'?item.name+' · '+item.version:item.name
    groups.get(item.group).append(new Option(name,item.id))
    const row=table.insertRow()
    const key=document.createElement('button')
    key.textContent=name
    key.onclick=()=>{
      choose(item)
      select.focus({preventScroll:true})
      panel.scrollIntoView({behavior:motion.paused?'instant':'smooth'})
    }
    row.insertCell().append(key)
    row.insertCell()
    row.insertCell().textContent=item.baseline||'—'
    row.insertCell()
  }
  select.onchange=()=>choose(tests.find(item=>item.id===select.value))
  switches.forEach((key,i)=>key.onclick=()=>choose(test,Boolean(i)))
  shortcuts.forEach(key=>key.onclick=()=>choose(tests.find(item=>item.id===key.dataset.test)))
  get('#bench-copy').onclick=async()=>{
    const url=shareURL()
    history.replaceState(history.state,'',url)
    try{await navigator.clipboard.writeText(url.href);toast('Benchmark link copied')}
    catch{toast('Copy the benchmark link from the address bar')}
  }
  function deepLink(){
    const [name,id,pctl]=location.hash.split('/')
    if(name!=='#performance')return
    test=tests.find(item=>item.id===id)||featured
    tail=pctl==='p95'
    render()
    if(id)panel.scrollIntoView({behavior:'instant'})
  }
  window.addEventListener('hashchange',deepLink)
  // Reopening the selected result doesn't cause another hashchange.
  for(const card of root.querySelectorAll('.platform-time')){
    card.addEventListener('click',event=>{
      if(card.hash!==location.hash||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return
      event.preventDefault()
      deepLink()
    })
  }
  // If a visitor has already followed a link below the dashboard, preserve
  // their reading position even when benchmark data arrives after navigation.
  const next=document.querySelector('#playground')
  const before=next.getBoundingClientRect().top
  panel.hidden=false
  get('.bench-fallback').hidden=true
  render()
  if(before<innerHeight/2 && !location.hash.startsWith('#performance')){
    const offset=next.getBoundingClientRect().top-before
    if(offset)scrollBy({top:offset,behavior:'instant'})
  }
  deepLink()
}
