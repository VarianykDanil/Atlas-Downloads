// The three beveled prisms are rendered once at build time. Their outlines
// use the original 816-unit camera projection, independent of the hover pose.
const facets = [
  { name:'left', pivot:[.39,.49], lift:[-4,-4], yaw:8,
    outline:[[94,675],[255,695],[309,658],[528,268],[439,103],[390,98]] },
  { name:'right', pivot:[.705,.66], lift:[5,-4], yaw:-9,
    outline:[[559,720],[742,742],[762,702],[563,318],[530,330],[436,491]] },
  { name:'center', pivot:[.532,.77], lift:[-2,-7], yaw:7,
    outline:[[343,681],[518,701],[542,676],[455,514],[428,530]] }
]

function hit(x,y){
  return facets.findIndex(({outline})=>outline.every(([a,b],i)=>{
    const [c,d]=outline[(i+1)%outline.length]
    return (c-a)*(y*816-b)<=(d-b)*(x*816-a)
  }))
}

export function crystal(stage,motion){
  const parts=facets.map(f=>stage.querySelector('.'+f.name))
  const spot=stage.querySelector('.glint')
  let box,active=-1,frame=0,pending,tapTimer,pulse
  const clamp=v=>Math.max(-1,Math.min(1,v))

  function clear(){
    clearTimeout(tapTimer)
    if(frame)cancelAnimationFrame(frame)
    pulse?.cancel()
    frame=0
    pending=null
    box=null
    select(-1)
  }
  function select(i){
    if(i===active)return
    if(active>=0)parts[active].style.removeProperty('transform')
    active=i
    if(active<0)delete stage.dataset.active
    else stage.dataset.active=facets[i].name
  }
  function locate(){
    // Anchor the hit plane to the page, not the animated images. No layout
    // queries during normal pointer movement or while the page scrolls.
    const r=stage.getBoundingClientRect()
    box={x:r.left+window.scrollX,y:r.top+window.scrollY,width:r.width}
  }
  function paint(){
    frame=0
    const e=pending
    pending=null
    if(!box)locate()
    const x=(e.pageX-box.x)/box.width, y=(e.pageY-box.y)/box.width
    select(hit(x,y))
    if(active<0)return
    const {pivot,lift,yaw}=facets[active]
    const rx=(3-9*clamp((y-pivot[1])*4)).toFixed(1)
    const ry=(yaw+9*clamp((x-pivot[0])*5)).toFixed(1)
    parts[active].style.transform='perspective(760px) translate3d('+lift[0]+'%,'+lift[1]+'%,0) rotateX('+rx+'deg) rotateY('+ry+'deg) scale(1.055)'
    spot.style.transform='translate3d('+Math.round(x*box.width)+'px,'+Math.round(y*box.width)+'px,0)'
  }

  stage.addEventListener('pointermove',e=>{
    if(motion.paused||e.pointerType==='touch')return
    pending=e
    if(!frame)frame=requestAnimationFrame(paint)
  },{passive:true})
  stage.addEventListener('pointerdown',e=>{
    if(motion.paused||e.button!==0)return
    clearTimeout(tapTimer)
    if(frame)cancelAnimationFrame(frame)
    pending=e
    paint()
    if(active<0)return
    pulse?.cancel()
    pulse=spot.firstElementChild.animate([
      {opacity:1,transform:'scale(.4)'},{opacity:0,transform:'scale(1.6)'}
    ],{duration:320,easing:'ease-out'})
  },{passive:true})
  function leave(e){
    if(e.pointerType==='touch'&&active>=0){
      clearTimeout(tapTimer)
      tapTimer=setTimeout(clear,230)
    }else clear()
  }
  stage.addEventListener('pointerleave',leave)
  stage.addEventListener('pointerup',e=>{if(e.pointerType==='touch')leave(e)})
  stage.addEventListener('pointercancel',clear)
  window.addEventListener('blur',clear)
  window.addEventListener('resize',clear)
  document.addEventListener('visibilitychange',clear)
  document.addEventListener('atlas-motion',clear)
  if('IntersectionObserver' in window){
    new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)clear()}).observe(stage)
  }
}
