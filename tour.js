// Scroll moves the chapters past one pinned workspace. Only crossings change
// content or start a short animation. The browser owns all scrolling.
export function tour(motion) {
  const root = document.querySelector('#tour')
  const frame = root.querySelector('.tour-window')
  const chapters = [...root.querySelectorAll('article')]
  const keys = [...root.querySelectorAll('.tour-controls [role="group"] button')]
  const replay = root.querySelector('#tour-replay')
  const compact = matchMedia('(max-width:850px), (max-height:590px)')
  let selected = -1, band

  function play() {
    if (motion.paused || document.hidden) return
    // All content has a legible resting state, including the corrected line.
    const reveal = (selector, delay=0, duration=340, keyframes) => {
      const el = frame.querySelector(selector)
      el.animate(keyframes || [{opacity:0, transform:'translateY(5px)'},{opacity:1, transform:'none'}],
        {delay,duration, easing:'cubic-bezier(.22,.7,.3,1)', fill:'backwards'})
    }
    const step = '[data-screen="'+selected+'"]'
    if (selected===0) {
      const word = frame.querySelector('.typing')
      word.animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}],
        {duration:720, delay:200, easing:'steps(12,end)',fill:'backwards'})
    } else if (selected===1) {
      reveal('.equals',240,270,[{opacity:0},{opacity:1}])
    } else if (selected===2) {
      reveal('.old')
      reveal('.line-now',240)
    } else {
      reveal('.tour-verification')
      reveal('.tour-track',240,1350,[{clipPath:'inset(-12px 100% -12px -12px)'},{clipPath:'inset(-12px)'}])
    }
    const delay = [1040,600,670,1280][selected]
    for (let n=1;n<=3;n++) reveal(step+' > div:nth-child('+n+')',delay+(n-1)*340)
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
    frame.querySelectorAll('[data-screen]').forEach((item,i)=>item.hidden=i!==n)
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
  new IntersectionObserver(([e])=>{
    if(e.isIntersecting)show(selected,true)
    else stop()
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
