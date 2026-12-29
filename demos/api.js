// The playground never makes API calls. Each sample has one in-memory fixture.
// A different URL, variable or frame must miss even if the ID exists elsewhere.
const oslo={id:'HBR-204',port:'Oslo',status:'in_transit'}
const lisbon={id:'HBR-208',port:'Lisbon',status:'delivered'}
// Keep each delivery legible in narrow side-by-side panes.
const row=({id,port,status})=>`    { "id": "${id}",
      "port": "${port}",
      "status": "${status}" }`
const samples=[
  {
    protocol:'REST',name:'Harbor deliveries',method:'GET',field:'Port',choices:['All ports','Oslo only'],
    request:filtered=>({
      url:'https://api.harbor.example/v1/deliveries'+(filtered?'?port=Oslo':''),
      text:'Headers\nAccept: application/json\n\nParameters\n'+(filtered?'port = Oslo':'None')
    }),
    response:'{\n  "deliveries": [\n'+[oslo,lisbon].map(row).join(',\n')+'\n  ]\n}'
  },
  {
    protocol:'GraphQL',name:'Delivery detail',method:'POST',field:'Variable $id',choices:[oslo.id,lisbon.id],
    request:other=>({
      url:'https://api.harbor.example/graphql',
      text:'query DeliveryStatus($id: ID!) {\n  delivery(id: $id) {\n    id port status\n  }\n}\n\n'+JSON.stringify({id:other?lisbon.id:oslo.id})
    }),
    response:JSON.stringify({data:{delivery:oslo}},null,2)
  },
  {
    protocol:'WebSocket',name:'Track live',method:'WSS',field:'Delivery',choices:[oslo.id,lisbon.id],
    request:other=>{
      const id=other?lisbon.id:oslo.id
      return {url:'wss://api.harbor.example/events',text:frames([{subscribe:id},{status:id}])}
    },
    response:frames([{subscribed:oslo.id},{id:oslo.id,status:oslo.status}])
  }
]
function frames(messages){
  return messages.map((m,i)=>'Frame '+(i+1)+'\n'+JSON.stringify(m)).join('\n\n')
}
const fixtures=new Map(samples.map(sample=>[JSON.stringify(sample.request(false)),sample.response]))
const icon=id=>'<svg aria-hidden="true" class="icon"><use href="#'+id+'"/></svg>'

function colorCode(pre,text){
  pre.replaceChildren(...text.split(/("[^"]*"|Headers|Parameters|Frame [12]|\$id|\bquery\b)/g).map((part,i,all)=>{
    if(i%2===0)return part
    const span=document.createElement('span')
    span.className=all[i+1].startsWith(':')?'hb-key':'hb-value'
    span.textContent=part
    return span
  }))
}
function mount(host){
  const panel=document.createElement('div')
  panel.className='harbor'
  panel.innerHTML=`
    <div class="hb-head">
      <strong>${icon('network')} Harbor <span>· Simulation</span></strong>
      <button class="hb-share" aria-expanded="false" aria-controls="hb-preview">${icon('link')} Share preview</button>
    </div>
    <div class="hb-tabs" role="group" aria-label="Harbor requests">
      ${samples.map((s,i)=>`<button data-sample="${i}"><i aria-hidden="true"></i>${s.protocol}</button>`).join('')}
    </div>
    <div class="hb-endpoint"><b></b><code></code></div>
    <div class="hb-grid">
      <div class="hb-request">
        <strong></strong>
        <label><span></span><select></select></label>
        <pre></pre>
      </div>
      <div class="hb-output">
        <div class="hb-result"><strong>Response</strong><span></span></div>
        <pre></pre>
        <div class="hb-hint"><p></p><button>Restore example</button></div>
      </div>
    </div>
    <div class="hb-foot">
      <p role="status"></p>
      <div><button class="hb-all">Replay all</button><button class="primary hb-run">${icon('play')} Replay</button></div>
    </div>
    <div id="hb-preview" hidden>
      <strong>${icon('check')} Collection preview</strong>
      <ul></ul>
      <p>Credentials and responses stay out of the file. Atlas can recreate the original examples on another Mac. This preview sends nothing.</p>
    </div>`
  host.append(panel)
  const get=s=>panel.querySelector(s)
  const select=get('select'),reset=get('.hb-hint button'),share=get('.hb-share'),preview=get('#hb-preview')
  const tabs=Array.from(panel.querySelectorAll('[data-sample]'))
  const entries=samples.map(sample=>({sample,changed:false,result:null}))
  let current=0,runs=0
  function replay(entry){
    const request=entry.sample.request(entry.changed)
    entry.result=fixtures.get(JSON.stringify(request))??false
  }
  function render(message){
    const {sample,changed,result}=entries[current]
    const request=sample.request(changed)
    const status=result===null?'Ready':result===false?'No match':sample.method==='WSS'?'2 frames':'200 OK'
    get('.hb-endpoint b').textContent=sample.method
    const {origin,pathname,search}=new URL(request.url)
    get('.hb-endpoint code').replaceChildren(origin,document.createElement('wbr'),pathname,document.createElement('wbr'),search)
    get('.hb-request strong').textContent=sample.name
    get('.hb-request label span').textContent=sample.field
    select.replaceChildren(...sample.choices.map((name,i)=>new Option(name,String(i))))
    select.value=changed?'1':'0'
    colorCode(get('.hb-request pre'),request.text)
    get('.hb-result span').textContent=status
    panel.dataset.state=result===false?'missing':result?'matched':'ready'
    const output=get('.hb-output pre')
    output.hidden=!result
    colorCode(output,result||'')
    get('.hb-hint').hidden=!!result
    get('.hb-hint p').textContent=result===false?
      'No fixture matches this input. Restore the saved request and replay it.':
      'Replay this request to check for a saved response.'
    reset.hidden=!changed
    tabs.forEach((b,i)=>{
      const state=entries[i].result
      b.setAttribute('aria-pressed',String(i===current))
      b.dataset.state=state===null?'ready':state===false?'missing':'matched'
      b.setAttribute('aria-label',samples[i].protocol+({matched:', matched',missing:', no fixture',ready:', ready'})[b.dataset.state])
    })
    get('.hb-foot p').textContent=message||sample.protocol+' · '+status+' · Offline'
    // Allowlist the only fields shown in the illustrative shared collection.
    get('#hb-preview ul').replaceChildren(...entries.map(({sample,changed})=>{
      const line=document.createElement('li')
      line.textContent=sample.protocol+' · '+sample.method+' · '+(changed?'Template with placeholders':'Built-in example')
      return line
    }))
  }
  tabs.forEach((b,i)=>b.onclick=()=>{current=i;render()})
  select.onchange=()=>{
    entries[current].changed=select.value==='1'
    entries[current].result=null
    render()
  }
  reset.onclick=()=>{
    select.value='0'
    select.onchange()
    get('.hb-run').focus({preventScroll:true})
  }
  get('.hb-run').onclick=()=>{
    replay(entries[current])
    render('Run '+(++runs)+(entries[current].result?' · Fixture matched':' · No fixture matched'))
  }
  get('.hb-all').onclick=()=>{
    entries.forEach(replay)
    const missing=entries.filter(e=>!e.result)
    if(missing.length)current=entries.indexOf(missing[0])
    render('Run '+(++runs)+' · '+(entries.length-missing.length)+' of 3 matched')
  }
  share.onclick=()=>{
    preview.hidden=!preview.hidden
    share.setAttribute('aria-expanded',String(!preview.hidden))
    if(!preview.hidden)preview.scrollIntoView({block:'nearest'})
  }
  panel.onkeydown=e=>{
    if(e.key==='Escape'&&!preview.hidden){
      share.click()
      share.focus()
    }
  }
  replay(entries[0])
  render('Sample response · Offline')
}
export default [{
  id:'38',name:'API Studio',
  description:'Try REST, GraphQL and WebSocket. Change a request, replay it offline and preview a collection without credentials.',
  mount
}]
