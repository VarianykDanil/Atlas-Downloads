// Crystal is a three-piece model. The reference projection matches the baked
// reflections in media/crystal.png, so the poster doubles as a material map.
const size = 816
const pieces = [
  {
    name:'left', depth:.20, z:.06, lift:[-.052,.072,.23],
    face:[[-1,-.86],[-.444,-.86],[.281,.416],[0,.902]],
    outline:[[94,675],[255,695],[309,658],[528,268],[439,103],[390,98]],
    pivot:[.39,.49]
  },
  {
    name:'right', depth:.177, z:-.018, lift:[.042,.046,.158],
    face:[[.476,-.86],[1,-.86],[.377,.264],[.10,-.216]],
    outline:[[559,720],[742,742],[762,702],[563,318],[530,330],[436,491]],
    pivot:[.705,.66]
  },
  {
    name:'center', depth:.13, z:-.085, lift:[-.018,.042,.32],
    face:[[-.247,-.86],[.317,-.86],[.034,-.36]],
    outline:[[343,681],[518,701],[542,676],[455,514],[428,530]],
    pivot:[.532,.77]
  }
]
// Pick against the resting outlines. Moving a piece out from under the mouse
// must not repeatedly fire leave/enter events along a bevel.
function pick(x,y) {
  return pieces.findIndex(({outline}) => outline.every(([a,b],i) => {
    const [c,d] = outline[(i+1)%outline.length]
    return (c-a)*(y*size-b) <= (d-b)*(x*size-a)
  }))
}

const cy = Math.cos(-.35), sy = Math.sin(-.35)
const cx = Math.cos(.15), sx = Math.sin(.15)
function rest(x,y,z) {
  return [cy*x+sy*z, sy*sx*x+cx*y-cy*sx*z, -sy*cx*x+sx*y+cy*cx*z]
}

function mesh({face,depth,z}) {
  const n=face.length
  const normals=face.map(([x,y],i)=>{
    const [a,b]=face[(i+1)%n], len=Math.hypot(a-x,b-y)
    return [(b-y)/len,(x-a)/len]
  })
  const corners=face.map(([x,y],i)=>{
    const [a,b]=normals[(i+n-1)%n], [c,d]=normals[i]
    const k=1/(1+a*c+b*d)
    return inset=>[x-(a+c)*inset*k,y-(b+d)*inset*k]
  })
  const radius=n===3 ? .018 : .032
  const ring=(sign,angle)=>{
    const inset=radius*(1-Math.cos(angle))
    const level=z+sign*(depth-radius+radius*Math.sin(angle))
    return corners.map(at=>[...rest(...at(inset),level),1-Math.sin(angle)])
  }
  const vertices=[]
  function connect(a,b) {
    for(let i=0;i<n;i++){
      const j=(i+1)%n
      vertices.push(...a[i],...a[j],...b[i],...b[i],...a[j],...b[j])
    }
  }
  // Front cap first for early depth rejection. The back stays out of view.
  const cap=ring(1,Math.PI/2)
  for(let i=1;i<n-1;i++)vertices.push(...cap[0],...cap[i],...cap[i+1])
  for(const sign of [1,-1]){
    for(let i=0;i<4;i++)connect(ring(sign,i*Math.PI/8),ring(sign,(i+1)*Math.PI/8))
  }
  connect(ring(1,0),ring(-1,0))
  const center=rest(face.reduce((s,p)=>s+p[0],0)/n,face.reduce((s,p)=>s+p[1],0)/n,z)
  return {vertices:new Float32Array(vertices),center}
}

const vertex = `
attribute vec4 point;
uniform vec3 pivot,offset;
uniform mat3 spin;
varying vec3 uvw;
varying float edge;
void main(){
  vec3 p=point.xyz;
  float w=4.9-p.z;
  uvw=vec3(vec2(.518,.5)*w+p.xy*vec2(2.01,-2.01),w);
  edge=point.w;
  vec3 q=spin*(p-pivot)+pivot+offset;
  w=4.9-q.z;
  gl_Position=vec4(q.xy*4.02+vec2(.036*w,0.),-q.z,w);
}`

// One texture sample. The local light, bevel and travelling glint are live.
// No per-pixel ray tracing or background image uploads during interaction.
const fragment = `
precision highp float;
uniform sampler2D glass;
uniform vec2 pointer;
uniform float power,pulse;
varying vec3 uvw;
varying float edge;
void main(){
  vec2 uv=uvw.xy/uvw.z;
  vec4 tex=texture2D(glass,uv);
  vec3 col=mix(vec3(.54,.73,1.),tex.rgb,tex.a);
  vec2 delta=uv-pointer;
  float light=1.-smoothstep(0.,.21,length(delta));
  float streak=1.-smoothstep(0.,.043,abs(delta.y+.43*delta.x));
  float rim=1.-smoothstep(.0,.125,abs(edge-.15));
  col+=vec3(.37,.75,1.)*power*(.42*light*light+.17*streak+.19*rim)*(1.12-col*.65);
  col+=vec3(.38,.19,.42)*(power*.08+pulse*.56);
  gl_FragColor=vec4(col,1.);
}`

function renderer(canvas,poster) {
  const gl=canvas.getContext('webgl',{alpha:true,antialias:true,powerPreference:'low-power'})
  if(!gl)return null
  const program=gl.createProgram()
  for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
    const shader=gl.createShader(type)
    gl.shaderSource(shader,src)
    gl.compileShader(shader)
    gl.attachShader(program,shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))return null
  gl.useProgram(program)
  const u={}
  for(const key of ['pivot','offset','spin','pointer','power','pulse'])u[key]=gl.getUniformLocation(program,key)
  const pos=gl.getAttribLocation(program,'point')
  gl.enableVertexAttribArray(pos)
  const objects=pieces.map(piece=>{
    const {vertices,center}=mesh(piece)
    const buffer=gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
    gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW)
    return {buffer,center,count:vertices.length/4}
  })
  gl.enable(gl.DEPTH_TEST)
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
  for(const param of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,param,gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,poster)
  if(gl.getError()!==gl.NO_ERROR)return null
  return poses=>{
    gl.viewport(0,0,canvas.width,canvas.height)
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
    poses.forEach(({yaw,pitch,offset,x,y,power,pulse},i)=>{
      const m=objects[i]
      const a=Math.cos(yaw),b=Math.sin(yaw),c=Math.cos(pitch),d=Math.sin(pitch)
      gl.uniformMatrix3fv(u.spin,false,[a,b*d,-b*c,0,c,d,b,-a*d,a*c])
      gl.uniform3fv(u.pivot,m.center)
      gl.uniform3fv(u.offset,offset)
      gl.uniform2f(u.pointer,x,y)
      gl.uniform1f(u.power,power)
      gl.uniform1f(u.pulse,pulse)
      gl.bindBuffer(gl.ARRAY_BUFFER,m.buffer)
      gl.vertexAttribPointer(pos,4,gl.FLOAT,false,16,0)
      gl.drawArrays(gl.TRIANGLES,0,m.count)
    })
  }
}

// Browsers without WebGL use the same hit targets, lighting and easing.
// Only the active layers change, and the original poster is the no-script view.
function layeredPoster(stage,poster) {
  const layers=pieces.map(({outline,pivot})=>{
    const layer=document.createElement('span')
    layer.className='glass-piece'
    layer.style.clipPath='polygon('+outline.map(([x,y])=>x*100/size+'% '+y*100/size+'%').join(',')+')'
    layer.style.transformOrigin=pivot.map(n=>n*100+'%').join(' ')
    const light=document.createElement('span')
    layer.append(poster.cloneNode(false),light)
    stage.append(layer)
    return {layer,light}
  })
  poster.hidden=true
  return poses=>poses.forEach(({power,yaw,pitch,offset:[dx,dy,dz],x,y,pulse},i)=>{
    const {layer,light}=layers[i]
    layer.style.transform='perspective(620px) translate3d('+dx*42+'%,'+-dy*42+'%,0) rotateY('+yaw+'rad) rotateX('+pitch+'rad) scale('+(1+dz*.24)+')'
    light.style.transform='translate('+x*100+'%,'+y*100+'%)'
    light.style.opacity=Math.min(1,power+pulse)
  })
}

export function crystal(canvas,poster,motion) {
  const stage=canvas.parentElement
  const poses=pieces.map(({pivot:[x,y]})=>({x,y,power:0,pulse:0,offset:[0,0,0],yaw:0,pitch:0}))
  let draw, hardware=false, visible=true, raf=0, last=0
  let active=-1, pointer=null, pressed=false
  function resize(){
    if(!hardware)return
    const n=Math.min(size,Math.round(stage.clientWidth*Math.min(devicePixelRatio,1.55)))
    if(n<1||n===canvas.width)return
    canvas.width=canvas.height=n
    draw(poses)
  }
  function fallback(){
    hardware=false
    canvas.classList.remove('rendered')
    draw=layeredPoster(stage,poster)
    draw(poses)
  }
  function prepare(){
    try { draw=renderer(canvas,poster) } catch { draw=null }
    if(!draw){ fallback(); return }
    hardware=true
    resize()
    canvas.classList.add('rendered')
    canvas.addEventListener('webglcontextlost',fallback,{once:true})
    new ResizeObserver(resize).observe(stage)
  }

  function select(next) {
    if(next===active)return
    active=next
    if(active<0)delete stage.dataset.active
    else stage.dataset.active=pieces[active].name
  }
  function schedule(){
    if(!raf && !motion.paused && visible && !document.hidden)raf=requestAnimationFrame(animate)
  }
  // Keep only the newest sample, regardless of mouse polling rate.
  function sample(){
    const rect=stage.getBoundingClientRect()
    const x=(pointer.clientX-rect.left)/rect.width,y=(pointer.clientY-rect.top)/rect.height
    const next=pick(x,y)
    pointer=null
    const changed=next!==active
    select(next)
    if(active<0){pressed=false;return changed}
    const p=poses[active]
    const dirty=changed||pressed||Math.abs(x-p.x)+Math.abs(y-p.y)>.0005
    if(dirty){p.x=x;p.y=y}
    if(pressed)p.pulse=1
    pressed=false
    return dirty
  }
  function animate(now){
    raf=0
    if(pointer&&!sample()&&!last)return
    const dt=last ? Math.max(1,Math.min(50,now-last)) : 16
    last=now
    let moving=false
    function approach(value,target,ms){
      const next=target+(value-target)*Math.exp(-dt/ms)
      if(Math.abs(next-target)<.001)return target
      moving=true
      return next
    }
    const clamp=v=>Math.max(-1,Math.min(1,v))
    poses.forEach((p,i)=>{
      const {pivot}=pieces[i]
      const on=active===i
      p.power=approach(p.power,on?1:0,on?58:80)
      p.pulse=approach(p.pulse,0,97)
      const yaw=(i===1?-.12:.12)+clamp((p.x-pivot[0])*5)*.14
      const pitch=.055-clamp((p.y-pivot[1])*4)*.14
      p.yaw=approach(p.yaw,on?yaw:0,64)
      p.pitch=approach(p.pitch,on?pitch:0,64)
    })
    poses.forEach((p,i)=>{
      const amount=p.power+p.pulse*.32
      p.offset=pieces[i].lift.map(v=>v*amount)
      // Open a small gap around the inset prism as it comes forward.
      if(i===0)p.offset[0]-=poses[2].power*.042
      if(i===1)p.offset[0]+=poses[2].power*.064*(1-p.power)
    })
    draw(poses)
    if(moving)schedule()
    else last=0
  }
  function leave(){
    // Preserve the glint even if a tap starts and ends between two frames.
    if(pressed&&pointer && !sample() && !last){cancelAnimationFrame(raf);raf=0}
    pointer=null;pressed=false
    if(active<0)return
    select(-1)
    schedule()
  }
  function stop(){
    cancelAnimationFrame(raf)
    raf=last=0;pointer=null;pressed=false
    select(-1)
    for(const p of poses){
      p.yaw=p.pitch=p.power=p.pulse=0
      p.offset.fill(0)
    }
  }
  function sync(){
    stop()
    if(visible&&!document.hidden)draw(poses)
  }
  function track(e){
    if(motion.paused||!visible||document.hidden)return
    if(e.pointerType==='touch' && e.type==='pointermove')return
    pointer=e
    pressed ||= e.type==='pointerdown'
    schedule()
  }

  prepare()
  stage.addEventListener('pointermove',track,{passive:true})
  stage.addEventListener('pointerdown',track,{passive:true})
  stage.addEventListener('pointerleave',leave)
  stage.addEventListener('pointercancel',leave)
  stage.addEventListener('pointerup',e=>{if(e.pointerType==='touch')leave()})
  window.addEventListener('blur',leave)
  window.addEventListener('scroll',leave,{passive:true})
  document.addEventListener('visibilitychange',sync)
  document.addEventListener('atlas-motion',sync)
  new IntersectionObserver(([entry])=>{
    if(visible===entry.isIntersecting)return
    visible=entry.isIntersecting
    sync()
  }).observe(stage)
}
