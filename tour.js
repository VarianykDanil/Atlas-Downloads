// Scroll moves the chapters past one pinned workspace. Only crossings change
// content or start a short animation. The browser owns all scrolling.
export function tour(motion) {
  const root = document.querySelector('#tour')
  const frame = root.querySelector('.tour-window')
  const chapters = [...root.querySelectorAll('article')]
  const keys = [...root.querySelectorAll('.tour-controls [role="group"] button')]
  const replay = root.querySelector('#tour-replay')
  const compact = matchMedia('(max-width:850px), (max-height:590px)')
  const shots = [...frame.querySelectorAll('.tour-shot')]
  for(const shot of shots) {
    const img=shot.querySelector('img')
    const fallback=()=>{img.src=shot.href}
    if(img.complete && !img.naturalWidth)fallback()
    else img.addEventListener('error',fallback,{once:true})
  }
  let selected = -1, band, visible = false

  // Each capture stays intact. Ease toward its relevant line or test,
  // then return to the entire window. Click to inspect the original PNG.
  function play() {
    if (!visible || motion.paused || document.hidden) return
    const image = shots[selected].querySelector('img')
    if (!image.complete || !image.naturalWidth) return
    const easing='cubic-bezier(.22,.7,.3,1)'
    const closeUp = compact.matches ? 'scale(1.75)' : 'scale(1.42)'
    image.animate([
      {transform:'none', opacity:.65, offset:0},
      {transform:'none', opacity:1, offset:.08, easing},
      {transform:closeUp, offset:.36},
      {transform:closeUp, offset:.73, easing},
      {transform:'none', offset:1}
    ],{duration:3150})
  }
  function stop() {
    frame.getAnimations({subtree:true}).forEach(a=>a.cancel())
  }
  function show(n, force=false) {
    if(n===selected && !force)return
    stop()
    selected=n
    root.dataset.chapter=n
    chapters.forEach((chapter,i)=>{
      chapter.hidden=compact.matches && n!==i
      keys[i].setAttribute('aria-pressed',String(n===i))
    })
    shots.forEach((item,i)=>item.hidden=i!==n)
    play()
  }
  function go(n) {
    if(compact.matches)show(n)
    else chapters[n].scrollIntoView({block:'center', behavior:motion.paused?'instant':'smooth'})
  }
  function fromHash() {
    if(location.hash==='#tour'){
      show(0)
      return
    }
    const index=chapters.findIndex(chapter=>'#'+chapter.id===location.hash)
    if(index<0)return
    show(index)
    root.classList.add('docked')
    const target=compact.matches?root:chapters[index]
    target.scrollIntoView({block:compact.matches?'start':'center',behavior:'instant'})
  }
  document.querySelector('#navigation [href="#tour"]').addEventListener('click',e=>{
    if(!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey)show(0)
  })
  keys.forEach((key,n)=>key.onclick=()=>go(n))
  root.querySelector('#tour-prev').onclick=()=>go((selected+3)%4)
  root.querySelector('#tour-next').onclick=()=>go((selected+1)%4)
  replay.onclick=()=>show(selected,true)
  for(const link of document.querySelectorAll('.intro p a'))link.addEventListener('click',e=>{
    if(!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && link.hash===location.hash) {
      e.preventDefault()
      fromHash()
    }
  })
  let dock, small
  function layout() {
    band?.disconnect()
    dock?.disconnect()
    if(small!==compact.matches){
      small=compact.matches
      show(Math.max(selected,0),true)
    }
    if(compact.matches)return
    dock=new IntersectionObserver(([e])=>{
      root.classList.toggle('docked', e.boundingClientRect.top<0 || e.isIntersecting)
      if(e.boundingClientRect.top>0 && !e.isIntersecting)show(0)
    },{rootMargin:'0px 0px -'+Math.round(innerHeight*.65)+'px 0px'})
    dock.observe(root)
    // Use pixels here since vertical rootMargin percentages can be relative
    // to the viewport width. The line sits just below the visual midpoint.
    const y=Math.round(innerHeight*.54)
    band=new IntersectionObserver(entries=>{
      for(const entry of entries)if(entry.isIntersecting)show(chapters.indexOf(entry.target))
    },{rootMargin:'-'+y+'px 0px -'+(innerHeight-y-1)+'px 0px'})
    chapters.forEach(c=>band.observe(c))
  }
  shots.forEach((shot,i)=>{
    const image=shot.querySelector('img')
    image.addEventListener('load',()=>{
      if(i===selected) {
        stop()
        play()
      }
    })
    image.addEventListener('error',()=>{image.src=shot.href},{once:true})
  })
  new IntersectionObserver(([e])=>{
    visible=e.intersectionRatio>=.45
    stop()
    if(visible) {
      // Warm the remaining chapters only once the tour is on screen.
      for(const shot of shots)shot.querySelector('img').loading='eager'
      play()
    }
  },{threshold:.45}).observe(frame)
  function motionChange(){
    replay.disabled=motion.paused
    if(motion.paused||document.hidden)stop()
  }
  document.addEventListener('atlas-motion',motionChange)
  document.addEventListener('visibilitychange',motionChange)
  window.addEventListener('hashchange',fromHash)
  let resize
  window.addEventListener('resize',()=>{
    clearTimeout(resize)
    resize=setTimeout(layout,100)
  })
  motionChange()
  layout()
  fromHash()
  // On a fresh link, native fragment scrolling can run after modules.
  // Center the editor with its copy once the browser has placed the fragment.
  window.addEventListener('load',()=>requestAnimationFrame(fromHash),{once:true})
}

// Fixed examples only. No pasted code, evaluator, account or server required.
export function languages(motion) {
  const samples=[
    ['', '', ['upper()', 'lower()', 'strip()', 'title()'], ['ATLAS','atlas','Atlas','Atlas']],
    ['const ', ';', ['toUpperCase()', 'toLowerCase()', 'trim()', 'length'], ['ATLAS','atlas','Atlas',5]],
    ['let ', '', ['uppercased()', 'lowercased()', 'isEmpty', 'count'], ['ATLAS','atlas',false,5]],
    ['let ', ';', ['to_uppercase()', 'to_lowercase()', 'trim()', 'len()'], ['ATLAS','atlas','Atlas',5]]
  ]
  const stage=document.querySelector('.language-stage')
  const options=stage.querySelector('#completions')
  const tabs=[...stage.querySelectorAll('#language-tabs button')]
  const method=stage.querySelector('#method')
  const output=stage.querySelector('#sample-output')
  function stop(){stage.getAnimations({subtree:true}).forEach(animation=>animation.cancel())}
  function preview() {
    stop()
    if(motion.paused || document.hidden)return
    stage.querySelector('.sample-expression').animate([
      {clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}
    ],{duration:450,easing:'steps(6,end)'})
    options.animate([{opacity:0,transform:'translateY(14px) scale(.97)'},{opacity:1,transform:'none'}],
      {delay:370,duration:410,easing:'cubic-bezier(.17,.84,.24,1)',fill:'backwards'})
  }
  function choose(index) {
    tabs.forEach((tab,i)=>tab.setAttribute('aria-pressed',String(index===i)))
    const [prefix,end,members,values]=samples[index]
    stage.querySelector('#declaration').textContent=prefix
    stage.querySelector('#punctuation').textContent=end
    method.textContent=''
    output.textContent='Choose a suggestion'
    options.replaceChildren()
    members.forEach((member,i)=>{
      const item=document.createElement('button')
      item.textContent=member
      item.setAttribute('aria-pressed','false')
      item.onclick=()=>{
        stop()
        method.textContent=member
        output.textContent=JSON.stringify(values[i])
        for(const button of options.children)button.setAttribute('aria-pressed',String(button===item))
      }
      options.append(item)
    })
    preview()
  }
  tabs.forEach((tab,i)=>tab.onclick=()=>choose(i))
  choose(0)
  const entry=new IntersectionObserver(([event])=>{
    if(!event.isIntersecting)return
    preview()
    entry.disconnect()
  },{threshold:.35})
  entry.observe(stage)
  document.addEventListener('atlas-motion',stop)
}
