// A short, fixed sequence of paired line events from the Checkout example.
// One number means both runs agree. A pair holds [success, regression].
// The browser never runs Python or reads a visitor's source or recordings.
const lines={
  6:'discount = 0 if sys.argv[1:2] == ["regression"] else subtotal // 10',
  7:'return discount',
  11:'subtotal = 0',
  12:'for price, quantity in items:',
  13:'item_total = price * quantity',
  14:'subtotal += item_total',
  15:'discount = discount_for(subtotal)',
  16:'shipping = 5',
  17:'total = subtotal - discount + shipping',
  18:'assert total == 113'
}
const cart=['price','quantity','item_total','subtotal']
const order=['subtotal','discount','shipping','total']
const events=[
  [11,cart,[], 'The order has just entered checkout. No subtotal has been assigned yet.'],
  [12,cart,[,,,0], 'Both runs start with an empty subtotal.'],
  [13,cart,[45,2,,0], 'The first item costs $45. The order includes two.'],
  [14,cart,[45,2,90,0], 'Two items at $45 add $90 to the order.'],
  [12,cart,[45,2,90,90], 'Both subtotals are $90 after the first pass.'],
  [13,cart,[30,1,90,90], 'The loop has moved to the $30 item. The previous item total is still visible.'],
  [14,cart,[30,1,30,90], 'The second item adds another $30.'],
  [12,cart,[30,1,30,120], 'Both runs have reached the same $120 subtotal.'],
  [15,order,[120], 'The next call calculates a ten percent discount.'],
  [6,order,[120], 'The regression argument makes this line skip the discount. Step forward to see the result.'],
  [7,order,[120,[12,0]], 'The first difference appears here. The function returns $0 instead of $12.'],
  [16,order,[120,[12,0]], 'The discount has returned to checkout. Shipping is still unset.'],
  [17,order,[120,[12,0],5], 'Shipping adds $5 in both runs. Only the discount differs.'],
  [18,order,[120,[12,0],5,[113,125]], 'The assertion fails in the regression. The order costs $12 more than expected.']
]
const first=events.findIndex(([, ,values])=>values.some(Array.isArray))
function icon(name){
  return '<svg aria-hidden="true" class="icon"><use href="#'+name+'"/></svg>'
}
function mount(host){
  const box=document.createElement('div')
  box.className='travel'
  box.innerHTML=`
    <div class="tt-header">
      <strong>${icon('reset-icon')}checkout.py <span>· Simulation</span></strong>
      <div>
        <button class="tt-compare" aria-pressed="true">${icon('fork')}Compare</button>
        <button class="primary tt-jump">First difference</button>
      </div>
    </div>
    <div class="tt-transport">
      <button class="tt-prev" aria-label="Step backward" title="Step backward">${icon('next')}</button>
      <div class="tt-track">
        <div class="tt-dots" aria-hidden="true">${events.map(()=>'<i></i>').join('')}</div>
        <input type="range" aria-label="Recorded step" min="1" max="${events.length}" step="1">
      </div>
      <button class="tt-next" aria-label="Step forward" title="Step forward">${icon('next')}</button>
      <span class="tt-count"></span>
    </div>
    <div class="tt-grid">
      <div class="tt-source">
        <div class="tt-stack">${icon('code')} checkout <span>› &nbsp;discount_for</span></div>
        <span class="tt-line"></span>
        <code></code>
        <p role="status"></p>
      </div>
      <table aria-label="Recorded local values">
        <thead><tr><th scope="col">Watch</th><th scope="col">Success</th><th scope="col">Regression</th></tr></thead>
        <tbody></tbody>
        <tfoot><tr><th scope="row">items</th><td colspan="2">Never recorded</td></tr></tfoot>
      </table>
    </div>`
  host.append(box)
  const get=q=>box.querySelector(q)
  const range=get('input'),previous=get('.tt-prev'),next=get('.tt-next'),compare=get('.tt-compare')
  const dots=Array.from(box.querySelectorAll('.tt-dots i'))
  let step=events.length-1,paired=true
  function show(index){
    step=index
    const [line,names,values,note]=events[index]
    const nested=line===6||line===7
    range.value=index+1
    range.setAttribute('aria-valuetext','Step '+(index+1)+' of '+events.length+', before line '+line)
    previous.disabled=index===0
    next.disabled=index===events.length-1
    compare.setAttribute('aria-pressed',String(paired))
    get('.tt-count').textContent=(index+1)+' / '+events.length
    dots.forEach((dot,i)=>{
      dot.classList.toggle('passed',i<=index)
      dot.classList.toggle('different',paired&&i>=first)
    })
    get('.tt-stack span').hidden=!nested
    get('.tt-line').textContent='Before line '+line
    get('code').textContent=lines[line]
    get('[role=status]').textContent=note
    get('thead th:nth-child(2)').hidden=!paired
    get('tfoot td').colSpan=paired?2:1
    get('tbody').innerHTML=names.map((name,i)=>{
      const value=values[i], changed=Array.isArray(value)
      const [a,b]=changed?value:[value,value]
      const visible=n=>n??(nested&&i>=2?'Out of scope':'Unset')
      return `<tr class="${paired&&changed?'tt-changed':value===undefined?'tt-missing':''}">
        <th scope="row">${name}</th>${paired?'<td>'+visible(a)+'</td>':''}<td>${visible(b)}</td>
      </tr>`
    }).join('')
  }
  range.oninput=()=>show(range.valueAsNumber-1)
  previous.onclick=()=>show(step-1)
  next.onclick=()=>show(step+1)
  compare.onclick=()=>{paired=!paired;show(step)}
  get('.tt-jump').onclick=()=>{paired=true;show(first)}
  show(step)
}
export default [{
  id:'40',name:'Time Travel Debugger',
  description:'Step back through two Python recordings. Drag the timeline or jump to the first difference to find out why checkout failed.',
  mount
}]
