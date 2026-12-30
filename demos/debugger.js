// Checkout is a local simulation. Each stop represents the line about to execute.
const lines=[7,8,2,3,4,9]
const watches=['subtotal >= threshold','subtotal > threshold','subtotal - discount','discount == 10']
const symbol=id=>'<svg class="icon" aria-hidden="true"><use href="#'+id+'"/></svg>'
const step=path=>'<svg viewBox="0 0 24 24" class="icon" aria-hidden="true"><path d="'+path+'"/></svg>'
const action=(id,title,icon)=>'<button class="dbg-'+id+'" title="'+title+'" aria-label="'+title+'">'+icon+'<span>'+title+'</span></button>'

function mount(host){
  const lab=document.createElement('div')
  lab.className='dbg'
  lab.innerHTML=[
    '<div class="dbg-tools" role="group" aria-label="Execution controls">',
    action('resume','Continue',symbol('play')),
    action('over','Step over',step('M3 14a9 9 0 1 1 18 0m-5-3 5 4 1-6m-9 10a1 1 0 1 0-2 0 1 1 0 1 0 2 0')),
    action('into','Step into',step('M12 3v11M7 9l5 5 5-5m-4 11a1 1 0 1 0-2 0 1 1 0 1 0 2 0')),
    action('out','Step out',step('M12 15V4m-5 5 5-5 5 5m-4 11a1 1 0 1 0-2 0 1 1 0 1 0 2 0')),
    action('restart','Restart',symbol('reset-icon')),
    '<span class="dbg-tag">Simulation</span></div>',
    '<div class="dbg-grid">',
    '<div class="dbg-file">',
      '<div class="dbg-heading"><span class="dbg-lang">C</span> checkout.c <span class="dbg-stop"></span></div>',
      '<div class="dbg-code" role="group" aria-label="Checkout source and breakpoints"></div>',
      '<div class="dbg-footer"><span class="dbg-breaks"></span><button class="dbg-mute">Mute all</button></div>',
    '</div>',
    '<div class="dbg-panel">',
      '<div class="dbg-caption">Call stack</div>',
      '<div class="dbg-frames" role="group" aria-label="Call stack">',
      '<button class="dbg-inner">checkout() <span></span></button>',
      '<button class="dbg-main">main() <span></span></button></div>',
      '<div class="dbg-caption dbg-localLabel">Locals</div><dl class="dbg-values"></dl>',
      '<label class="dbg-caption" for="watch-51">Watch <span class="dbg-result"></span></label>',
      '<select id="watch-51">'+watches.map((expr,i)=>'<option value="'+i+'">'+expr+'</option>').join('')+'</select>',
    '</div></div>',
    '<div class="dbg-controls"><label>Cart <select class="dbg-cart"><option>$90</option><option selected>$100</option><option>$110</option></select></label>',
    '<button class="dbg-fix">Use &gt;= and rerun</button><p class="dbg-status" role="status"></p></div>'
  ].join('')
  host.append(lab)
  const q=key=>lab.querySelector('.dbg-'+key)
  const watch=lab.querySelector('select')
  const points=new Set([3])
  const rows=[]
  let pc=3,caller=false,cart=100,fixed=false,muted=false
  const amount=()=>cart-(cart>100||fixed&&cart===100?10:0)
  const actual=()=>lines[pc]
  const inside=()=>pc>=2&&pc<=4

  for(let n=1;n<=10;n++){
    const row=document.createElement('div')
    row.className='dbg-line'
    const valid=lines.includes(n),gutter=document.createElement(valid?'button':'span')
    gutter.textContent=n
    if(valid){
      gutter.title='Toggle breakpoint on line '+n
      gutter.setAttribute('aria-label','Breakpoint on line '+n)
      gutter.onclick=()=>{
        if(points.has(n))points.delete(n)
        else points.add(n)
        if(!points.size)muted=false
        render()
      }
    }
    row.append(gutter,document.createElement('code'))
    rows.push(row)
    q('code').append(row)
  }
  function source(){
    const op=fixed?'&gt;=':'&gt;'
    const blue=s=>'<b>'+s+'</b>'
    const code=[
      'int checkout(int subtotal, int threshold) {',
      '  int discount = subtotal <em>'+op+'</em> threshold ? 10 : 0;',
      '  int total = subtotal - discount;',
      '  return total;',
      '}',
      'int main(void) {',
      '  int cart = '+cart+';',
      '  int receipt = checkout(cart, 100);',
      '  return 0;',
      '}'
    ]
    code.forEach((text,i)=>{
      rows[i].lastChild.innerHTML=text.replace(/\b(int|return|void)\b/g,'<i>$1</i>')
        .replace(/checkout|main/g,blue).replace(/\d+/g,'<strong>$&</strong>')
    })
  }
  function inspect(){
    const done=!actual(),value=amount(),discount=cart-value
    const locals=done?{cart,receipt:value}:caller||!inside()?
      {cart:pc>0?cart:null,receipt:pc>4?value:null}:
      {subtotal:cart,threshold:100,discount:pc>=3?discount:null,total:pc>=4?value:null}
    q('localLabel').textContent=done?'Final values':'Locals'
    q('values').replaceChildren()
    for(const [name,v] of Object.entries(locals)){
      const label=document.createElement('dt'),output=document.createElement('dd')
      label.textContent=name
      output.textContent=v===null?'—':v
      if(v===null)output.className='dbg-empty'
      else if(!caller&&[null,'cart',null,'discount','total','receipt'][pc]===name)output.className='dbg-fresh'
      q('values').append(label,output)
    }
    const expr=[cart>=100,cart>100,value,discount===10]
    const absent=caller||!inside()||pc===2&&watch.selectedIndex>1
    q('result').textContent=absent?'Out of scope':String(expr[watch.selectedIndex])
  }
  function render(){
    const line=actual(),done=!line
    rows.forEach((row,i)=>{
      const n=i+1
      row.classList.toggle('dbg-here',n===line&&!caller)
      row.classList.toggle('dbg-origin',n===8&&caller)
      if(n===line)row.setAttribute('aria-current','step')
      else row.removeAttribute('aria-current')
      if(lines.includes(n))row.firstChild.setAttribute('aria-pressed',points.has(n))
    })
    lab.classList.toggle('dbg-muted',muted)
    q('breaks').textContent=points.size+' breakpoint'+(points.size===1?'':'s')
    q('mute').disabled=!points.size
    q('mute').textContent=muted?'Enable all':'Mute all'
    q('stop').textContent=done?'Finished':'Paused · L'+line
    q('inner').hidden=!inside()
    q('inner').lastChild.textContent='L'+line
    q('main').lastChild.textContent=done?'Exited':'L'+(inside()?8:line)
    q('inner').setAttribute('aria-pressed',inside()&&!caller)
    q('main').setAttribute('aria-pressed',!done&&(!inside()||caller))
    q('main').disabled=done
    q('over').disabled=done
    q('into').disabled=line!==8
    q('out').disabled=!inside()
    q('resume').disabled=done
    q('fix').textContent=fixed?'Restore > and rerun':'Use >= and rerun'
    q('fix').setAttribute('aria-pressed',fixed)
    inspect()
    const expected=cart-(cart>=100?10:0)
    const note=done?(expected===amount()?'Passed · $'+expected:'Expected $'+expected+' · got $'+amount()):
      caller?'Caller · checkout has not returned.':
      line===7?'Step over to initialize the cart.':
      line===8?'Step into checkout to inspect the rule.':
      line===2?'The discount starts at $100.':
      line===3?(expected===amount()?'Discount matches the rule.':'At $100, the discount should be $10.'):
      'Total $'+amount()+' · expected $'+expected
    q('status').textContent=note
    q('status').classList.toggle('dbg-warn',!caller&&pc>=3&&expected!==amount())
  }
  function run(until){
    caller=false
    do{pc++}while(pc<until&&pc<lines.length&&(muted||!points.has(actual())))
    render()
  }
  function rerun(){
    pc=-1
    source()
    run(lines.length)
  }
  q('restart').onclick=()=>{pc=0;caller=false;render()}
  q('resume').onclick=()=>run(lines.length)
  q('over').onclick=()=>run(actual()===8?5:pc+1)
  q('into').onclick=()=>run(pc+1)
  q('out').onclick=()=>run(5)
  q('inner').onclick=()=>{caller=false;render()}
  q('main').onclick=()=>{caller=inside();render()}
  q('mute').onclick=()=>{muted=!muted;render()}
  q('fix').onclick=()=>{fixed=!fixed;rerun()}
  q('cart').onchange=()=>{cart=[90,100,110][q('cart').selectedIndex];rerun()}
  watch.onchange=inspect
  source()
  render()
}

export default [{
  id:'51',name:'Universal Debugger',
  description:'Step over the total in Checkout. Toggle breakpoints by line number, inspect the call stack and try the inclusive discount.',
  mount
}]
