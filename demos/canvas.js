// Local model of the canvas. None of the sample panels run project code.
const icon=id=>'<svg class="icon" aria-hidden="true"><use href="#'+id+'"/></svg>'
const cards=[
  {name:'Editor',heading:'catalog.py',symbol:'code',tone:'#9cbfff',body:
    '<pre class="wc-compact"><em>ORION</em> = (\n  Star(<i>"Betelgeuse"</i>,\n    5.92, 7.4, 0.5),\n  <span>…</span></pre><pre class="wc-full"><b>from</b> . <b>import</b> Star\n\n<em>ORION</em> = (\n  Star(<i>"Betelgeuse"</i>, 5.92, 7.4, 0.5),\n  Star(<i>"Bellatrix"</i>, 5.42, 6.3, 1.6),\n  <span>…</span></pre>'},
  {name:'Browser',heading:'Live Browser',symbol:'external',tone:'#90f3d2',body:
    '<div class="wc-sky"><span>Orion</span><small>7 stars</small><svg viewBox="0 0 200 145" aria-hidden="true"><path d="M83 18 144 25 131 66 119 72 110 77 98 126 166 117 131 66M83 18 110 77" fill="none" stroke="#b6d8ff88" stroke-width="1.3"/>'+[[83,18,4],[144,25,3],[131,66,2],[119,72,3],[110,77,3],[98,126,2],[166,117,4]].map(([x,y,r])=>'<circle cx="'+x+'" cy="'+y+'" r="'+(r+4)+'" fill="#93bdff33"/><circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="#eef7ff"/>').join('')+'</svg></div>'},
  {name:'Terminal',heading:'Terminal',symbol:'next',tone:'#f7c18c',body:
    '<pre><i>❯</i> python3 -m unittest\n<span>  Ran 3 tests</span>\n  <i>OK</i></pre>'},
  {name:'Diagram',heading:'Code map',symbol:'network',tone:'#c9acff',body:
    '<div class="wc-links"><span>show → render</span><svg viewBox="0 0 100 16" preserveAspectRatio="none" aria-hidden="true"><path d="M50 0v8M25 16v-5q0-3 3-3h44q3 0 3 3v5" fill="none" stroke="currentColor" vector-effect="non-scaling-stroke"/></svg><span>position</span><span>marker</span></div>'}
]
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
const bbox=rects=>{
  const x=Math.min(...rects.map(r=>r.x)),y=Math.min(...rects.map(r=>r.y))
  return {x,y,w:Math.max(...rects.map(r=>r.x+r.w))-x,h:Math.max(...rects.map(r=>r.y+r.h))-y}
}
function arrangement(compact){
  const left=compact?184:312,right=compact?168:272,top=compact?144:184
  return [{x:0,y:0,w:left,h:top},{x:left+16,y:0,w:right,h:top+16},
          {x:0,y:top+16,w:left,h:136},{x:left+16,y:top+32,w:right,h:120}]
}

function mount(host){
  const panel=document.createElement('div')
  panel.className='wc-lab'
  panel.innerHTML=`
    <div class="wc-toolbar">
      <button data-task="undo" title="Undo layout change" aria-label="Undo layout change" disabled>${icon('reset-icon')}</button>
      <button data-task="redo" title="Redo layout change" aria-label="Redo layout change" disabled>${icon('reset-icon')}</button>
      <button data-task="snap" aria-pressed="true" title="Snap to grid" aria-label="Snap to grid">${icon('home-tools')}<span>Snap</span></button>
      <span class="wc-gap"></span>
      <button data-task="minus" title="Zoom out" aria-label="Zoom out">−</button>
      <button data-task="scale" title="Zoom to 100%">100%</button>
      <button data-task="plus" title="Zoom in" aria-label="Zoom in">+</button>
      <button data-task="fit" title="Fit all panels" aria-label="Fit all panels">${icon('zoom')}<span>Fit</span></button>
    </div>
    <div class="wc-view" tabindex="0" role="group" aria-label="Workspace canvas. Arrow keys pan. Plus and minus zoom. Zero fits all panels.">
      <div class="wc-plane"></div>
    </div>
    <div class="wc-foot">
      <label>Focus<select aria-label="Focus panel"><option value="-1">All panels</option></select></label>
      <span class="wc-hint">Arrow keys move a panel. Hold Shift to resize.</span>
      <button class="wc-map" title="Navigate canvas" aria-label="Minimap. Click to pan, press Enter to fit all panels."><span></span></button>
    </div>
    <div class="wc-readout" role="status"></div>`
  host.append(panel)
  const get=s=>panel.querySelector(s)
  const command=name=>get('[data-task='+name+']')
  const view=get('.wc-view'),plane=get('.wc-plane'),map=get('.wc-map'),picker=get('select')
  const windows=cards.map(({name,heading,symbol,body,tone},i)=>{
    const el=document.createElement('div')
    el.className='wc-card'
    el.dataset.panel=i
    el.tabIndex=0
    el.setAttribute('role','group')
    el.setAttribute('aria-label',name+' panel. Drag to move, drag the corner to resize. Arrow keys move. Shift with arrows resizes. Enter zooms in.')
    el.style.setProperty('--panel',tone)
    el.innerHTML='<div class="wc-title">'+icon(symbol)+heading+'<span></span></div><div class="wc-body">'+body+'</div><div class="wc-grip" title="Resize '+name+'"></div>'
    plane.append(el)
    const box=document.createElement('i')
    box.style.background=tone
    map.append(box)
    picker.add(new Option(name,i))
    return {el,box}
  })

  let width=view.clientWidth,height=view.clientHeight
  let layout=arrangement(width<490),active=0,depth=1,snap=true
  let scale=1,x=0,y=0,projection,drag,frame=0
  const back=[],forward=[],snapAt=v=>snap?8*Math.round(v/8):Math.round(v)
  const say=text=>get('.wc-readout').textContent=text
  function draw(){
    frame=0
    plane.style.transform='translate('+x+'px,'+y+'px) scale('+scale+')'
    const step=(scale<0.6?32:16)*scale
    view.style.backgroundSize=step+'px '+step+'px'
    view.style.backgroundPosition=(x-step/2)+'px '+(y-step/2)+'px'
    command('scale').textContent=Math.round(scale*100)+'%'
    command('plus').disabled=scale>=2.5
    command('minus').disabled=scale<=0.1
    const screen={x:-x/scale,y:-y/scale,w:width/scale,h:height/scale}
    const bounds=bbox([...layout,screen])
    const s=Math.min(82/bounds.w,38/bounds.h)
    const tx=46-(bounds.x+bounds.w/2)*s,ty=24-(bounds.y+bounds.h/2)*s
    projection={tx,ty,s}
    const plot=(el,r)=>{
      el.style.transform='translate('+(tx+s*r.x)+'px,'+(ty+s*r.y)+'px)'
      el.style.width=s*r.w+'px'
      el.style.height=s*r.h+'px'
    }
    layout.forEach((r,i)=>{
      const {el,box}=windows[i]
      el.style.transform='translate('+r.x+'px,'+r.y+'px)'
      el.style.width=r.w+'px'
      el.style.height=r.h+'px'
      el.classList.toggle('wc-current',i===active)
      el.classList.toggle('wc-small',r.w<290||r.h<172)
      plot(box,r)
    })
    plot(map.firstElementChild,screen)
    command('undo').disabled=!back.length
    command('redo').disabled=!forward.length
  }
  // Coalesce continuous gestures, then commit the final position on release.
  function update(continuous=false){
    if(!continuous){
      cancelAnimationFrame(frame)
      draw()
    }else if(!frame)frame=requestAnimationFrame(draw)
  }
  function select(i){
    active=i
    windows[i].el.style.zIndex=++depth
  }
  function fit(i=-1){
    const r=i<0?bbox(layout):layout[i]
    if(i>=0)select(i)
    picker.value=String(i)
    const gap=width<470?22:40
    scale=clamp(Math.min((width-gap)/r.w,(height-gap)/r.h),0.1,i<0?1.25:2.5)
    x=(width-r.w*scale)/2-r.x*scale
    y=(height-r.h*scale)/2-r.y*scale
    update()
  }
  function zoom(to,cx=width/2,cy=height/2,continuous=false){
    const next=clamp(to,0.1,2.5)
    x=cx-(cx-x)*next/scale
    y=cy-(cy-y)*next/scale
    scale=next
    update(continuous)
  }
  function edited(previous){
    if(JSON.stringify(previous)===JSON.stringify(layout))return
    back.push(previous)
    if(back.length>64)back.shift()
    forward.length=0
    const r=layout[active]
    say(cards[active].name+' at '+r.x+', '+r.y+'. Size '+r.w+' by '+r.h+'.')
    update()
  }
  function restore(from,to){
    if(!from.length)return
    to.push(layout)
    layout=from.pop()
    fit()
  }
  function adjust(i,base,dx,dy,resize,continuous=false){
    const r=layout[i]
    if(resize){
      r.w=clamp(snapAt(base.w+dx),160,960)
      r.h=clamp(snapAt(base.h+dy),120,720)
    }else{
      r.x=snapAt(base.x+dx)
      r.y=snapAt(base.y+dy)
    }
    update(continuous)
  }

  const touches=new Map()
  function pair(){
    const [a,b]=[...touches.values()]
    const rect=view.getBoundingClientRect()
    return {x:(a.x+b.x)/2-rect.left,y:(a.y+b.y)/2-rect.top,d:Math.max(1,Math.hypot(b.x-a.x,b.y-a.y))}
  }
  view.addEventListener('pointerdown',e=>{
    if(e.button!==0||touches.size>=2)return
    e.preventDefault()
    touches.set(e.pointerId,{x:e.clientX,y:e.clientY})
    if(e.isTrusted)view.setPointerCapture(e.pointerId)
    if(touches.size===2){
      if(drag?.previous)layout=drag.previous
      drag={pair:pair(),x,y,scale}
      update()
      return
    }
    const card=e.target.closest('.wc-card')
    const i=card?Number(card.dataset.panel):-1
    const target=card||view
    target.focus({preventScroll:true})
    if(card)select(i)
    drag={id:e.pointerId,i,X:e.clientX,Y:e.clientY,x,y,resize:!!e.target.closest('.wc-grip'),previous:card?structuredClone(layout):null}
    view.classList.add('wc-dragging')
    update()
  })
  view.addEventListener('pointermove',e=>{
    if(!touches.has(e.pointerId)||!drag)return
    touches.set(e.pointerId,{x:e.clientX,y:e.clientY})
    if(drag.pair){
      const next=pair()
      scale=clamp(drag.scale*next.d/drag.pair.d,0.1,2.5)
      x=next.x-(drag.pair.x-drag.x)*scale/drag.scale
      y=next.y-(drag.pair.y-drag.y)*scale/drag.scale
      update(true)
      return
    }
    if(e.pointerId!==drag.id)return
    const dx=e.clientX-drag.X,dy=e.clientY-drag.Y
    if(drag.i<0){
      x=drag.x+dx
      y=drag.y+dy
      update(true)
    }else adjust(drag.i,drag.previous[drag.i],dx/scale,dy/scale,drag.resize,true)
  })
  function end(e){
    if(!touches.delete(e.pointerId))return
    if(drag?.previous){
      if(e.type==='pointerup')edited(drag.previous)
      else {layout=drag.previous;update()}
    }
    touches.clear()
    drag=null
    view.classList.remove('wc-dragging')
    update()
  }
  for(const event of ['pointerup','pointercancel','lostpointercapture'])view.addEventListener(event,end)
  view.ondblclick=e=>{
    const card=document.elementFromPoint(e.clientX,e.clientY)?.closest('.wc-card')
    fit(card?Number(card.dataset.panel):-1)
  }
  view.addEventListener('wheel',e=>{
    if(drag||!(e.metaKey||e.altKey||e.ctrlKey))return
    e.preventDefault()
    const rect=view.getBoundingClientRect()
    if(e.altKey){x-=e.deltaX;y-=e.deltaY;update(true)}
    else zoom(scale*Math.exp(-e.deltaY*0.01),e.clientX-rect.left,e.clientY-rect.top,true)
  },{passive:false})
  view.addEventListener('focusin',e=>{
    const card=e.target.closest('.wc-card')
    if(!card)return
    const i=Number(card.dataset.panel)
    select(i)
    const r=layout[i]
    if(r.x*scale+x>=width||r.y*scale+y>=height||(r.x+r.w)*scale+x<=0||(r.y+r.h)*scale+y<=0)fit(i)
    update()
  })
  view.onkeydown=e=>{
    const by={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
    const card=e.target.closest('.wc-card')
    if(drag)return
    if(by){
      const [dx,dy]=by
      if(card){
        const saved=structuredClone(layout)
        const n=snap?8:2
        adjust(active,saved[active],dx*n,dy*n,e.shiftKey)
        edited(saved)
      }else{x-=dx*30;y-=dy*30;update()}
    }else if(e.key==='Enter'&&card)fit(active)
    else if(e.key==='0'||e.key==='Escape')fit()
    else if(e.key==='+'||e.key==='=')zoom(scale*1.25)
    else if(e.key==='-')zoom(scale/1.25)
    else if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z')restore(...(e.shiftKey?[forward,back]:[back,forward]))
    else return
    e.preventDefault()
  }
  command('snap').onclick=e=>{
    snap=!snap
    e.currentTarget.setAttribute('aria-pressed',String(snap))
  }
  command('minus').onclick=()=>zoom(scale/1.25)
  command('plus').onclick=()=>zoom(scale*1.25)
  command('scale').onclick=()=>zoom(1)
  command('fit').onclick=()=>fit()
  command('undo').onclick=()=>restore(back,forward)
  command('redo').onclick=()=>restore(forward,back)
  picker.onchange=()=>fit(Number(picker.value))
  map.onclick=e=>{
    if(!e.detail)return fit()
    const r=map.getBoundingClientRect(),{tx,ty,s}=projection
    x=width/2-(e.clientX-r.left-tx)/s*scale
    y=height/2-(e.clientY-r.top-ty)/s*scale
    update()
  }
  const observer=new ResizeObserver(()=>{
    if(width===view.clientWidth&&height===view.clientHeight)return
    width=view.clientWidth
    height=view.clientHeight
    if(!back.length&&!forward.length&&!drag)layout=arrangement(width<490)
    fit(Number(picker.value))
  })
  observer.observe(view)
  fit()
  return ()=>{
    observer.disconnect()
    cancelAnimationFrame(frame)
  }
}

export default [{
  id:'48',name:'Workspace Canvas',
  description:'Arrange the editor, terminal, browser and diagram for Orion. Drag panels to move, pull corners to resize and drag the dotted background to pan.',
  mount
}]
