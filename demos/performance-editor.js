// Small, local examples only. Never evaluate the contents of the editor.
export default {mount(host){
  const app=document.createElement('div')
  app.className='fast59'
  app.innerHTML=
    '<div class="f59-row"><b>Beacon Relay</b><span>Simulation</span>'+
    '<div class="f59-tabs"><button aria-pressed="true">Editor</button><button aria-pressed="false">Large log</button></div></div>'+
    '<section><div class="f59-row"><strong></strong><span>3 linked views</span></div>'+
    '<div class="f59-splits">'+[1,2,3].map(i=>'<label>View '+i+'<textarea rows="5" maxlength="2048" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea></label>').join('')+'</div>'+
    '<div class="f59-row"><label>Project search <input type="search" maxlength="32" value="route" placeholder="Find text"></label><button data-speed aria-expanded="false">Speed</button></div>'+
    '<div class="f59-settings" hidden><div class="f59-profiles"><button>Economy</button><button>Balanced</button><button>Fast</button></div><label><input type="checkbox" checked> Index files</label>'+
    '<label>Workers <select>'+Array.from({length:8},(_,i)=>'<option>'+ (i+1) +'</option>').join('')+'</select></label>'+
    '<label>Delay <input type="range" min="0" max="250" step="5" value="20"><output></output></label>'+
    '<p>Search is case-sensitive. Workers divide the sample into batches in this tab without starting threads.</p></div>'+
    '<p role="status"></p><div class="f59-hits"></div></section>'+
    '<section hidden><div class="f59-row"><strong>relay.log</strong><span>4 MiB · Read-only</span></div>'+
    '<div class="f59-row"><label>Page <select data-size>'+[16,32,64,128].map(n=>'<option value="'+n+'">'+n+' KiB</option>').join('')+'</select></label>'+
    '<label>Style <select data-style><option>Glass</option><option>Graphite</option><option>Paper</option></select></label>'+
    '<label><input type="checkbox" data-wrap checked> Wrap</label></div>'+
    '<form class="f59-row"><select aria-label="Jump method"><option>Find</option><option>Line</option><option>Byte</option></select>'+
    '<input value="timeout" maxlength="64" aria-label="Find text"><button class="primary">Find next</button></form>'+
    '<p role="status"></p><pre tabindex="0" aria-label="Current page"></pre>'+
    '<input type="range" data-seek aria-label="Seek in log" min="0" max="65535" value="0">'+
    '<div class="f59-row"><button data-prev>Previous</button><output></output><button data-next>Next</button></div></section>'
  host.append(app)
  const one=s=>app.querySelector(s)
  const all=s=>Array.from(app.querySelectorAll(s))
  const sections=all('section')
  const tabs=all('.f59-tabs button')
  const views=all('textarea')
  const files=[
    ['relay.py','def route(key):\n  if key:\n    return "west"\n  return "east"'],
    ['server.py','from relay import route\n\ndef send(key):\n  return route(key)'],
    ['test.py','from relay import route\n\nassert route(1) == "west"\nassert route(0) == "east"'],
    ['config.py','origin = "west"\nbackup = "east"\ntimeout = 30'],
    ['events.py','def record(event):\n  print(event)']
  ]
  const field=one('[type=search]'),speed=one('[data-speed]'),settings=one('.f59-settings')
  const indexed=one('.f59-settings [type=checkbox]'),delay=one('.f59-settings [type=range]'),workers=one('.f59-settings select')
  const status=one('section p[role]'),hits=one('.f59-hits')
  let current=0,timer
  const triples=s=>Array.from({length:s.length-2},(_,i)=>s.slice(i,i+3))
  const signatures=files.map(([,value])=>new Set(triples(value)))
  function open(i,start,end){
    current=i
    one('section strong').textContent=files[i][0]
    views.forEach(v=>{v.value=files[i][1]})
    if(start!=null){
      views[0].focus({preventScroll:true})
      views[0].setSelectionRange(start,end)
      const row=views[0].value.slice(0,start).split('\n').length-1
      views[0].scrollTop=Math.max(0,row-1)*parseFloat(getComputedStyle(views[0]).lineHeight)
    }
  }
  views.forEach(view=>view.oninput=()=>{
    for(const other of views)if(other!==view)other.value=view.value
    files[current][1]=view.value
    signatures[current]=new Set(triples(view.value))
    schedule()
  })
  function search(){
    clearTimeout(timer)
    hits.replaceChildren()
    const term=field.value
    const grams=indexed.checked?triples(term):[]
    const candidates=files.map((_,i)=>i).filter(i=>grams.every(g=>signatures[i].has(g)))
    const lanes=Math.min(+workers.value,candidates.length)
    const found=[]
    for(let batch=0;batch<lanes;batch++){
      for(let n=batch;n<candidates.length;n+=lanes){
        const i=candidates[n]
        const start=files[i][1].indexOf(term)
        if(start>=0)found.push({i,start})
      }
    }
    status.textContent=found.length+' of '+files.length+' files · '+candidates.length+' scanned · '+lanes+(lanes===1?' batch':' batches')
    for(const {i,start} of found.sort((a,b)=>a.i-b.i)){
      const b=document.createElement('button')
      b.textContent=files[i][0]+(term?' · '+files[i][1].slice(0,start).split('\n').length:'')
      b.onclick=()=>open(i,start,start+term.length)
      hits.append(b)
    }
  }
  function schedule(){
    clearTimeout(timer)
    hits.replaceChildren()
    status.textContent='Waiting for typing to pause…'
    timer=setTimeout(search,+delay.value)
  }
  all('.f59-profiles button').forEach((b,i)=>b.onclick=()=>{
    workers.value=String([2,6,8][i])
    delay.value=String([120,20,0][i])
    delay.oninput()
  })
  workers.value='6'
  indexed.onchange=workers.onchange=search
  delay.oninput=()=>{one('.f59-settings output').value=delay.value+' ms';search()}
  speed.onclick=()=>{
    settings.hidden=!settings.hidden
    speed.setAttribute('aria-expanded',String(!settings.hidden))
  }
  field.oninput=schedule
  open(0)
  delay.oninput()

  // Each line is 63 ASCII bytes plus LF. Generate only one page per render.
  const count=65536
  const record=n=>('req-'+String(n+1).padStart(5,'0')+
    ((n+1)%487===0?'  504  timeout  retry queued':'  200  success  route online')+
    '  /relay/'+(n%2?'west':'east')).padEnd(63)
  const size=one('[data-size]'),style=one('[data-style]'),wrap=one('[data-wrap]')
  const seek=one('[data-seek]'),prev=one('[data-prev]'),next=one('[data-next]')
  const pre=one('pre'),form=one('form'),mode=one('form select'),jump=one('form input')
  const feedback=sections[1].querySelector('p')
  const pageRows=()=>Number(size.value)*16
  let row=0
  function show(target){
    row=Math.max(0,Math.min(count-1,target))
    seek.value=String(row)
    const length=pageRows(),start=Math.floor(row/length)*length
    const lines=Array.from({length},(_,i)=>record(start+i))
    const mark=document.createElement('mark')
    mark.textContent=lines[row-start]
    const offset=row-start
    pre.replaceChildren(lines.slice(0,offset).join('\n')+(offset?'\n':''),mark,'\n'+lines.slice(offset+1).join('\n'))
    pre.dataset.surface=style.value
    pre.style.whiteSpace=wrap.checked?'pre-wrap':'pre'
    pre.scrollTop=mark.offsetTop-20
    pre.scrollLeft=0
    prev.disabled=start===0
    next.disabled=start+length>=count
    feedback.textContent='Line '+(row+1)+' of '+count+' · Starts at byte '+row*64
    sections[1].querySelector('output').value=(1+start/length)+' / '+count/length
  }
  prev.onclick=()=>show((Math.floor(row/pageRows())-1)*pageRows())
  next.onclick=()=>show((Math.floor(row/pageRows())+1)*pageRows())
  seek.oninput=()=>show(+seek.value)
  wrap.onchange=size.onchange=style.onchange=()=>show(row)
  size.value='32'
  mode.onchange=()=>{
    const find=mode.value==='Find'
    jump.value=find?'timeout':mode.value==='Line'?'4096':'65536'
    jump.setAttribute('aria-label',find?'Find text':mode.value+' number')
    jump.inputMode=find?'text':'numeric'
    one('form button').textContent=find?'Find next':'Go'
  }
  form.onsubmit=e=>{
    e.preventDefault()
    if(mode.value==='Find'){
      const term=jump.value.trim()
      if(!term){feedback.textContent='Enter text to find.';return}
      for(let i=1;i<=count;i++){
        const at=(row+i)%count
        if(record(at).includes(term)){show(at);return}
      }
      feedback.textContent='No matching line found.'
      return
    }
    const line=mode.value==='Line',min=line?1:0,max=line?count:count*64-1
    if(!/^\d+$/.test(jump.value)||+jump.value<min||+jump.value>max){
      feedback.textContent='Enter a number from '+min+' to '+max+'.'
      return
    }
    show(line?+jump.value-1:Math.floor(+jump.value/64))
  }
  tabs.forEach((button,i)=>button.onclick=()=>{
    sections.forEach((s,j)=>{s.hidden=i!==j;tabs[j].setAttribute('aria-pressed',String(i===j))})
    if(i===1)show(row)
  })
  return ()=>{clearTimeout(timer);app.remove()}
}}
