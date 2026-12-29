// A small, fixed slice of Prism. Each row carries its original source line.
// The reference results are illustrative. This page never starts a server.
const functions = {
  test_legend: ['test_prism.py', [
    [34, 'def test_legend(self):'],
    [35, '    from main import legend'],
    [36, '    self.assertEqual(len(legend("#00F").splitlines()), 3)'],
    [37, '    self.assertIn("text #000000", legend("#FFF"))']
  ]],
  legend: ['main.py', [
    [6, 'def legend(seed, mode="triad"):'],
    [7, '    lines = []'],
    [8, '    for color in palette(seed, mode):'],
    [9, '        lines.append(f"{color}   text {foreground(color)}")'],
    [10, '    return "\\n".join(lines)']
  ]],
  palette: ['palette.py', [
    [15, 'def palette(color, scheme="triad"):'],
    [16, '    if scheme == "triad":'],
    [17, '        angles = (0, 120, 240)'],
    [26, '    return [rotate(color, angle) for angle in angles]']
  ]],
  foreground: ['contrast.py', [
    [22, 'def foreground(background):'],
    [23, '    options = ("#000000", "#FFFFFF")'],
    [24, '    return max(options, key=lambda color: ratio(color, background))']
  ]],
  rotate: ['palette.py', [
    [7, 'def rotate(color, degrees):'],
    [8, '    rgb = parse(color)'],
    [9, '    hue, saturation, value = rgb_to_hsv(*(c / 255 for c in rgb))']
  ]],
  ratio: ['contrast.py', [
    [17, 'def ratio(left, right):'],
    [18, '    dark, light = sorted((luminance(left), luminance(right)))'],
    [19, '    return (light + 0.05) / (dark + 0.05)']
  ]],
  luminance: ['contrast.py', [
    [12, 'def luminance(color):'],
    [13, '    red, green, blue = map(linear, parse(color))'],
    [14, '    return 0.2126 * red + 0.7152 * green + 0.0722 * blue']
  ]],
  parse: ['colors.py', [
    [4, 'def parse(value):'],
    [5, '    text = value.strip().lstrip("#")'],
    [6, '    if len(text) == 3:'],
    [7, '        text = "".join(char * 2 for char in text)']
  ]]
}
const calls = [
  ['test_legend','legend','verified',[36,37]],
  ['legend','palette','verified',[8]],
  ['legend','foreground','inferred',[9]],
  ['palette','rotate','verified',[26]],
  ['foreground','ratio','verified',[24]],
  ['rotate','parse','inferred',[8]],
  ['ratio','luminance','verified',[18]],
  ['luminance','parse','verified',[13]]
].map(([from,to,kind,lines])=>({from,to,kind,lines}))

function neighborhood(root, direction, depth, evidence) {
  const links = [], levels = new Map([[0,[root]]])
  for (const sign of [-1,1]) {
    if (direction==='callers' && sign>0 || direction==='callees' && sign<0) continue
    const [start,end]=sign<0?['to','from']:['from','to']
    let layer=[root]
    for(let step=1;step<=depth;step++) {
      const next=calls.filter(call=>layer.includes(call[start]) && evidence.has(call.kind))
      if(!next.length) break
      links.push(...next)
      layer=[...new Set(next.map(call=>call[end]))]
      levels.set(step*sign,layer)
    }
  }
  return {links,levels:[...levels].sort(([a],[b])=>a-b)}
}

// The same graph flows horizontally on wide screens and vertically on phones.
// Only resize and selection changes require new connectors.
function connect(board,links,selected) {
  const svg=board.querySelector('svg')
  const vertical=getComputedStyle(board).flexDirection==='column'
  const point=(name,end)=>{
    const b=board.querySelector('[data-node="'+name+'"]')
    return vertical
      ? [b.offsetTop+end*b.offsetHeight,b.offsetLeft+b.offsetWidth/2]
      : [b.offsetLeft+end*b.offsetWidth,b.offsetTop+b.offsetHeight/2]
  }
  const xy=(x,y)=>vertical?y+' '+x:x+' '+y
  svg.innerHTML=links.map((link,i)=>{
    const {from,to,kind}=link
    const [x,y]=point(from,1), [u,v]=point(to,0), mid=(x+u)/2
    return '<g class="ex-'+kind+'"'+(i===selected?' data-current':'')+'><path d="M'+xy(x,y)+' C'+xy(mid,y)+' '+xy(mid,v)+' '+xy(u-3,v)+'"/>'+
      '<path d="M'+xy(u-7,v-4)+' L'+xy(u-2,v)+' '+xy(u-7,v+4)+'"/></g>'
  }).join('')
}

function mount(host) {
  const el=document.createElement('div')
  el.className='ex-demo'
  el.innerHTML=`
    <div class="ex-tools">
      <button type="button" class="ex-back" aria-label="Previous function" title="Previous function" disabled>
        <svg class="icon flip" aria-hidden="true"><use href="#arrow"/></svg>
      </button>
      <input type="search" placeholder="Find function or file" aria-label="Find a function or file in Prism" autocomplete="off" spellcheck="false">
      <select aria-label="Call direction">
        <option value="both">Callers + callees</option>
        <option value="callers">Callers</option>
        <option value="callees">Callees</option>
      </select>
      <select aria-label="Call depth">
        <option value="1">1 step</option>
        <option value="2">2 steps</option>
      </select>
    </div>
    <div class="ex-results" aria-live="polite" hidden></div>
    <div class="ex-frame">
      <div class="ex-meta">
        <strong>Prism · Simulation</strong>
        <div role="group" aria-label="Visible connections">
          <button type="button" data-kind="verified" aria-pressed="true" title="Matches a simulated language server reference">Verified</button>
          <button type="button" data-kind="inferred" aria-pressed="true" title="Estimated from source code">Inferred</button>
        </div>
      </div>
      <div class="ex-board" role="group" aria-label="Function calls"></div>
      <p class="ex-empty" hidden>No calls match these filters.</p>
      <div class="ex-source">
        <label>Jump to <select aria-label="Jump to source"></select></label>
        <code></code>
      </div>
      <pre aria-label="Prism source excerpt" tabindex="0"></pre>
    </div>
    <span role="status" class="ex-status"></span>`
  host.replaceChildren(el)
  const q=selector=>el.querySelector(selector)
  const board=q('.ex-board'),search=q('input'),results=q('.ex-results')
  const [direction,depth,jump]=el.querySelectorAll('select')
  const trail=[],evidence=new Set(['verified','inferred'])
  let root='legend', links=[], locations=[]

  const draw=()=>connect(board,links,locations[jump.selectedIndex].edge)
  function showSource() {
    draw()
    const {name,line,kind}=locations[jump.selectedIndex]
    const [file,rows]=functions[name]
    q('.ex-source code').textContent=file+':'+line
    q('.ex-status').textContent=kind==='verified'?'Verified · The simulated language server returned this reference.':
      kind==='inferred'?'Inferred · The source suggests this call. Check its target before editing.':
        links.length?'Arrows run from caller to callee. Select a function to follow its calls.':
        'Change the filters or search for another function.'
    const code=q('pre')
    code.replaceChildren()
    let previous=0
    for(const [n,text] of rows) {
      if(previous && n>previous+1)code.append('    …\n')
      previous=n
      const row=document.createElement('span')
      row.className='ex-line'
      if(n===line)row.setAttribute('aria-current','location')
      const gutter=document.createElement('i')
      gutter.textContent=n
      row.append(gutter)
      for(const token of text.split(/(\b(?:def|if|for|return|lambda|from|import|in)\b|\b\w+(?=\())/g)){
        if(Object.hasOwn(functions,token) || /^(def|if|for|return|lambda|from|import|in)$/.test(token)){
          const highlight=document.createElement(Object.hasOwn(functions,token)?'b':'em')
          highlight.textContent=token
          row.append(highlight)
        }else row.append(token)
      }
      code.append(row)
    }
  }
  jump.onchange=showSource

  function render() {
    const graph=neighborhood(root,direction.value,Number(depth.value),evidence)
    links=graph.links
    q('.ex-back').disabled=!trail.length
    q('.ex-empty').hidden=links.length>0
    board.dataset.levels=graph.levels.length
    board.innerHTML='<svg aria-hidden="true"></svg>'+graph.levels.map(([level,names])=>
      '<div>'+names.map(name=>{
        const [file,rows]=functions[name]
        const relation=links.filter(link=>level<0?link.from===name:link.to===name)
          .map(link=>link.from+' calls '+link.to+' ('+link.kind+')').join(', ')
        const label=level===0?name+', show definition':name+' · '+relation
        return `<button type="button" data-node="${name}" aria-label="${label}" title="${label}" aria-pressed="${level===0}">
          <b>${name}</b><small>${file} · ${rows[0][0]}</small></button>`
      }).join('')+'</div>'
    ).join('')
    for(const button of board.querySelectorAll('button'))button.onclick=()=>visit(button.dataset.node)
    locations=[{name:root,line:functions[root][1][0][0],label:root+' definition'}]
    for(const [edge,{from,to,kind,lines}] of links.entries()) {
      for(const line of lines)locations.push({name:from,line,kind,edge,label:from+' → '+to+' · '+line})
    }
    jump.replaceChildren(...locations.map(item=>new Option(item.label)))
    showSource()
  }

  function clearSearch(){
    search.value=''
    results.hidden=true
  }
  function visit(name,record=true) {
    if(record&&root!==name)trail.push(root)
    root=name
    clearSearch()
    render()
    q('[aria-pressed=true][data-node]').focus({preventScroll:true})
  }
  q('.ex-back').onclick=()=>visit(trail.pop(),false)
  search.oninput=()=>{
    const term=search.value.trim().toLowerCase()
    results.hidden=!term
    if(!term)return
    results.replaceChildren()
    const rank=name=>name===term?0:name.startsWith(term)?1:name.includes(term)?2:3
    for(const name of Object.keys(functions).sort((a,b)=>rank(a)-rank(b))) {
      const [file]=functions[name]
      if(!name.includes(term) && !file.includes(term))continue
      const button=document.createElement('button')
      button.textContent=name+' · '+file
      button.onclick=()=>visit(name)
      results.append(button)
    }
    if(!results.children.length)results.textContent='No matches in the Prism sample.'
  }
  search.onkeydown=e=>{
    if(e.key==='Escape'){e.preventDefault();clearSearch()}
    if(e.key==='Enter'&&!results.hidden)results.querySelector('button')?.click()
  }
  for(const b of el.querySelectorAll('[data-kind]'))b.onclick=()=>{
    const kind=b.dataset.kind
    if(evidence.has(kind))evidence.delete(kind)
    else evidence.add(kind)
    b.setAttribute('aria-pressed',String(evidence.has(kind)))
    render()
  }
  direction.onchange=depth.onchange=render
  render()
  const observer=new ResizeObserver(draw)
  observer.observe(board)
  return ()=>{observer.disconnect();el.remove()}
}

export default [{
  id:'35',name:'Visual Code Explorer',
  description:'Trace a function through Prism’s call graph. Compare verified references with inferred calls, then jump to a line in the sample code.',
  mount
}]
