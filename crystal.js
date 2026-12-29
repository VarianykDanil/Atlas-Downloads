// The three strokes of the app icon, extruded into individually beveled prisms.
// No model loader, third-party renderer or external textures.
const facets = [
  [[-1,-.86], [-.444,-.86], [.281,.416], [0,.902]],
  [[.476,-.86], [1,-.86], [.377,.264], [.10,-.216]],
  [[-.247,-.86],[.317,-.86],[.034,-.36]]
]
function polygon(points) {
  const sides = points.map(([x,y],i)=>{
    const [a,b]=points[(i+1)%points.length],l=Math.hypot(a-x,b-y)
    return [(b-y)/l,(x-a)/l, (x*b-y*a)/l]
  })
  const corners=points.map(([x,y],i)=>{
    const [a,b]=sides[(i+points.length-1)%points.length], [c,d]=sides[i]
    const k=1/(1+a*c+b*d)
    return (inset)=>[x-(a+c)*inset*k,y-(b+d)*inset*k]
  })
  return {sides,corners}
}
function prism(points,index) {
  const {sides,corners}=polygon(points)
  const depth=[.20,.177,.13][index], r=index===2 ? .018 : .032
  const center=index===0 ? .06 : index===1 ? -.018 : -.085
  const vertices=[]
  const ring=(z,f)=>{
    const inset=r*(1-Math.cos(f))
    const xyz=corners.map(at=>[...at(inset),center+z*(depth-r+r*Math.sin(f))])
    return (i,next=false)=>[...xyz[(i+Number(next))%points.length],sides[i][0]*Math.cos(f),sides[i][1]*Math.cos(f),z*Math.sin(f)]
  }
  const connect=(a,b)=>{
    for(let i=0;i<points.length;i++)
      vertices.push(...a(i),...a(i,true),...b(i),...b(i),...a(i,true),...b(i,true))
  }
  connect(ring(1,0),ring(-1,0))
  for(const z of [-1,1]) {
    const cap=ring(z,Math.PI/2)
    for(let i=1;i<points.length-1;i++)vertices.push(...cap(0),...cap(i),...cap(i+1))
    for(let i=0;i<8;i++) connect(ring(z,Math.PI*i/16),ring(z,Math.PI*(i+1)/16))
  }
  if(sides.length<4)sides.push([0,0,10])
  return {vertices:new Float32Array(vertices),sides:new Float32Array(sides.flat()),depth,center}
}
const vertex=`
attribute vec3 pos,normal;
uniform mat3 rot;
uniform vec2 tilt;
varying vec3 P,N;
void main(){
  P=pos; N=normal;
  vec3 q=rot*pos;
  float w=4.9-q.z;
  gl_Position=vec4(q.xy*4.02+tilt*w,-q.z,w);
}`
const fragment=`
precision highp float;
varying vec3 P,N;
uniform sampler2D alpine;
uniform mat3 rot;
uniform vec3 camera;
uniform vec3 plane[4];
uniform vec2 slab;
uniform float time;
float streak(float x,float width){ return exp(-abs(x)/width); }

vec3 environment(vec3 ray,vec3 p){
  vec3 d=rot*ray;
  vec2 uv=vec2(.61,.48)+vec2(.43,-.46)*d.xy+.16*vec2(p.x,-p.y);
  uv=clamp(uv,0.,1.);
  vec3 c=texture2D(alpine,uv).rgb;
  float a=d.x*.9+d.y*.38+d.z*.18+p.x*.17;
  float b=d.x*.25-d.y*.86+p.y*.19;
  float hz=d.y-.29*d.x-.12;
  c+=vec3(.17,.42,.96)*streak(hz,.19);
  c+=vec3(.8,.94,1.)*(streak(a-.44,.047)+streak(b+.57,.045)+.65*streak(hz,.015));
  c+=vec3(.95,.49,.91)*streak(a+.44,.10);
  c+=vec3(.33,.62,1.)*streak(b-.29,.14);
  return c;
}
void hit(in vec3 origin,in vec3 dir,out float distance,out vec3 face){
  float z=sign(dir.z);
  distance=abs((slab.x-(origin.z-slab.y)*z)/max(.0001,abs(dir.z)));
  face=vec3(0.,0.,z);
  for(int i=0;i<4;i++){
    vec3 h=plane[i];
    float f=dot(dir.xy,h.xy);
    float t=(h.z-dot(origin.xy,h.xy))/max(f,.00001);
    if(f>.0001 && t<distance && t>.0001){distance=t;face=vec3(h.xy,0.);}
  }
}
void main(){
  vec3 eye=normalize(camera-P),n=normalize(N);
  if(dot(n,eye)<0.) n=-n;
  float edge=1.-abs(n.z);
  float fresnel=pow(1.-max(dot(eye,n),0.),3.);
  vec3 l=reflect(-eye,n);
  float ripple=.08*sin(time*.45+P.y*3.+P.x);
  vec3 glass=refract(-eye,n, .649);
  vec3 p=P;
  vec3 inner=vec3(0.);
  float amount=1.;
  for(int i=0;i<3;i++){
    vec3 side;float dist;
    hit(p,glass,dist,side);
    p+=dist*glass;
    vec3 through=refract(glass,-side,1.54);
    float weight=length(through)>.1?.75:.095;
    vec3 env=environment(mix(through,reflect(glass,side),.22)+vec3(.0,ripple,.0),p);
    inner+=amount*weight*env;
    amount*=1.-weight;
    glass=reflect(glass,side);
  }
  vec3 world=rot*P;
  float band=world.y-.47*world.x+ripple;
  vec3 tint=mix(vec3(.11,.34,.91),vec3(.72,.66,1.),smoothstep(-.8,.85,band));
  vec3 refl=environment(l,P);
  float g=world.x*.45+world.y*.21;
  float sweep=.49*sin(time*.46-.8);
  vec3 col=inner*vec3(.77,.82,.98)+tint*.32;
  col+=refl*(.32+.38*edge)+vec3(.26,.40,.48)*smoothstep(.29,.93,band);
  col+=vec3(.73,.90,1.)*(.21*streak(band-.53,.13)+.18*streak(sweep-g,.055));
  col+=vec3(.81,.43,.68)*streak(band+.98,.27);
  col=mix(col,vec3(.10,.17,.39)+refl*.92+inner*.17, smoothstep(.35,.99,edge)*.90);
  float nearEdge=2.;
  for(int j=0;j<4;j++)nearEdge=min(nearEdge,plane[j].z-dot(plane[j].xy,P.xy));
  float bevel=1.-smoothstep(.0,.07,nearEdge);
  col+=vec3(.59,.77,.96)*(.95*streak(nearEdge-.03,.004)+.29*bevel+fresnel*.78);
  col+=vec3(.55,.86,1.)*streak(edge-.13,.095);
  col+=vec3(.58,.74,.94)*.47*streak(abs(P.z-slab.y)-(slab.x-.029),.005);
  col+=vec3(.19,.10,.25)*streak(band+.03,.24);
  col=col*vec3(.78,.65,.50)-vec3(.55,.47,.26)-vec3(.35,.34,.29)*smoothstep(.82,1.,edge);
  col+=vec3(1.,.37,.04)*smoothstep(.37,1.42,-band)*.61;
  col+=vec3(.23,.26,.18)*streak(nearEdge-.033,.012);
  col+=vec3(.45,.48,.28)*streak(band-.36,.32);
  gl_FragColor=vec4(col,1.);
}`
export function crystal(canvas,photo,motion) {
  const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:'low-power'})
  if(!gl)return
  const program=gl.createProgram()
  for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
    const shader=gl.createShader(type)
    gl.shaderSource(shader,src);gl.compileShader(shader)
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
    gl.attachShader(program,shader);gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  const location=name=>gl.getUniformLocation(program,name)
  const u={};for(const key of ['rot','camera','plane[0]','time','tilt','slab'])u[key]=location(key)
  const pos=gl.getAttribLocation(program,'pos'),normal=gl.getAttribLocation(program,'normal')
  gl.enableVertexAttribArray(pos);gl.enableVertexAttribArray(normal)
  const objects=facets.map(prism).map(data=>{
    const handle=gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER,handle)
    gl.bufferData(gl.ARRAY_BUFFER,data.vertices,gl.STATIC_DRAW)
    return {...data,handle}
  })
  gl.enable(gl.DEPTH_TEST)
  gl.clearColor(0,0,0,0)
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
  for(const param of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,param,gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,photo)
  let active=false,prev=0,t=0,x=0,y=0,dx=0,dy=0,frame=0
  function draw(){
    const yaw=-.35+Math.sin(.45*t)*.095+x*.28, pitch=.15+Math.sin(t*.39)*.065-y*.2
    const a=Math.cos(yaw),b=Math.sin(yaw),c=Math.cos(pitch),d=Math.sin(pitch)
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
    gl.uniformMatrix3fv(u.rot,false,[a,b*d,-b*c, 0,c,d, b,-a*d,a*c])
    gl.uniform3f(u.camera,-4.9*b*c,4.9*d,4.9*a*c)
    gl.uniform1f(u.time,t)
    gl.uniform2f(u.tilt,.036,.00+Math.sin(.85*t)*.023)
    for(const piece of objects){
      gl.bindBuffer(gl.ARRAY_BUFFER,piece.handle)
      gl.vertexAttribPointer(pos,3,gl.FLOAT,false,24,0)
      gl.vertexAttribPointer(normal,3,gl.FLOAT,false,24,12)
      gl.uniform3fv(u['plane[0]'],piece.sides)
      gl.uniform2f(u.slab,piece.depth,piece.center)
      gl.drawArrays(gl.TRIANGLES,0,piece.vertices.length/6)
    }
  }
  function loop(now){
    if(now-prev>=1000/32){
      t+=Math.min(.05,(now-prev)/1000)
      prev=now;x+=(dx-x)*.105;y+=(dy-y)*.105
      draw()
    }
    frame=requestAnimationFrame(loop)
  }
  function wake(){
    cancelAnimationFrame(frame)
    if(active&&!motion.paused&&!document.hidden)frame=requestAnimationFrame(loop)
    else if(!document.hidden)draw()
  }
  function resize(){
    const n=Math.min(816,Math.round(canvas.offsetWidth*Math.min(window.devicePixelRatio||1,2)))
    if(n<1)return
    canvas.width=canvas.height=n;gl.viewport(0,0,n,n)
    draw()
    canvas.classList.add('rendered')
  }
  const area=canvas.closest('.hero')
  area.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch'||motion.paused)return
    const r=canvas.getBoundingClientRect(),limit=v=>Math.max(-1,Math.min(1,v))
    dx=limit((e.clientX-r.left)/r.width*2-1)
    dy=limit((e.clientY-r.top)/r.height*2-1)
  },{passive:true})
  area.addEventListener('pointerleave',()=>{dx=dy=0})
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();active=false;cancelAnimationFrame(frame);canvas.classList.remove('rendered')})
  new IntersectionObserver(([e])=>{active=e.isIntersecting;wake()}).observe(canvas)
  new ResizeObserver(resize).observe(canvas)
  document.addEventListener('visibilitychange',wake)
  document.addEventListener('atlas-motion',wake)
  resize()
}
