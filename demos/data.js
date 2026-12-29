// Small, entirely local record set. Unit prices are in whole pounds.
const customers = [
  {id:42,name:'Ada',city:'York'},
  {id:57,name:'Leo',city:'Bristol'},
  {id:63,name:'Ivy',city:'Leeds'}
]
const products = [
  {id:8,name:'Lamp',price:42},
  {id:9,name:'Pen',price:4},
  {id:11,name:'Journal',price:18},
  {id:15,name:'Stand',price:24}
]
const orders = [
  {id:101,customer:42,lines:[[11,1],[9,2]]},
  {id:108,customer:42,lines:[[8,1]]},
  {id:105,customer:57,lines:[[8,2],[15,1]]},
  {id:112,customer:57,lines:[[11,2]]},
  {id:106,customer:63,lines:[[15,1],[9,3],[11,1]]}
]
const product = id => products.find(p=>p.id===id)
const total = order => order.lines.reduce((sum,[id,count])=>sum+product(id).price*count,0)

const icons = {
  pk:'<circle cx="7" cy="15" r="4"/><path d="M10 12 19 3l3 3m-7 1 3 3"/>',
  fk:'<path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2m3 4a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2"/>',
  person:'<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a7 6 0 0 1 7-6h2a7 6 0 0 1 7 6v2"/>',
  receipt:'<path d="M5 3l4 2 3-2 3 2 4-2v18l-4-2-3 2-3-2-4 2ZM9 10h6m-6 4h4"/>',
  box:'<path d="M3 7l9-5 9 5v10l-9 5-9-5zm0 0 9 5 9-5m-9 5v10M7 5l9 5"/>',
  items:'<path d="M3 6h1m4 0h13M3 12h1m4 0h13M3 18h1m4 0h13"/>'
}
function icon(type) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2">${icons[type]}</svg>`
}
const relations = [
  ['oc','cid','Orders → Customers'],
  ['io','oid','Order items → Orders'],
  ['ip','pid','Order items → Products']
]
function field(key,name,type='') {
  const rel=relations.findIndex(([source,target])=>source===key||target===key)
  const tag = type ? 'button' : 'div'
  const attrs = type ? `type="button" data-rel="${rel}" aria-label="${type==='pk'?'Primary':'Foreign'} key, ${name}. Highlight ${relations[rel][2]}"` : ''
  return `<${tag} class="sq-field" data-key="${key}" ${attrs}>${type ? icon(type) : ''}<span>${name}</span><b></b></${tag}>`
}
function card(label,symbol,rows) {
  return `<section class="sq-table sq-${symbol}" aria-label="${label}"><h4>${icon(symbol)}${label}</h4>${rows}</section>`
}
function option(label,id) {
  const node=document.createElement('option')
  node.textContent=label
  node.value=id
  return node
}
function select(title,items) {
  return `<label>${title}<select aria-label="${title}">${items.map((text,i)=>`<option value="${i}">${text}</option>`).join('')}</select></label>`
}

// Connect row centres in local coordinates, including when the parent tilts.
function connect(map,svg,fields) {
  const width = map.clientWidth, height = map.clientHeight
  if (!width || !height) return
  svg.setAttribute('viewBox',`0 0 ${width} ${height}`)
  relations.forEach(([from,to],index)=>{
    const right=index===1
    function anchor(key,edge) {
      const row = fields[key]
      const table = row.parentElement
      return [table.offsetLeft + (edge ? table.offsetWidth : 0),table.offsetTop+row.offsetTop+row.offsetHeight/2]
    }
    const [x,y]=anchor(from,right),[a,b]=anchor(to,true)
    const reach = right ? Math.max(14,width-a-5) : (x-a)*.52
    const path = right ?
      `M${x} ${y}H${x+reach-8}q8 0 8 -8V${b+8}q0 -8 -8 -8H${a+3}` :
      `M${x} ${y}C${x-reach} ${y} ${a+reach} ${b} ${a+3} ${b}`
    const group=svg.children[index]
    const [track,flow,start,arrow] = group.children
    track.setAttribute('d',path)
    flow.setAttribute('d',path)
    start.setAttribute('cx',x)
    start.setAttribute('cy',y)
    arrow.setAttribute('d',`M${a+6} ${b-3}L${a+2} ${b}L${a+6} ${b+3}`)
  })
}

export default {
  id:'db',
  name:'Database map',
  description:'Follow foreign keys in a SQLite diagram and preview linked rows. Choose a customer, then select a key to trace a relationship in this sample shop.',
  mount(host) {
    const root=document.createElement('div')
    root.className='sq-shop'
    const $=selector=>root.querySelector(selector)
    root.innerHTML=`<div class="sq-pick">
      ${select('Customer',customers.map(c=>c.name))}
      ${select('Order',[])}
      ${select('Item',[])}
    </div>
    <div class="sq-canvas">
      ${card('Customers','person',field('cid','id','pk')+field('name','name')+field('city','city'))}
      ${card('Orders','receipt',field('oid','id','pk')+field('oc','customer_id','fk')+field('total','total'))}
      ${card('Products','box',field('pid','id','pk')+field('title','name')+field('unit','price'))}
      ${card('Order items','items',field('io','order_id','fk')+field('ip','product_id','fk')+field('qty','quantity'))}
      <svg class="sq-wires" aria-hidden="true">${relations.map((_,i)=>`<g data-link="${i}"><path class="sq-track"/><path class="sq-flow"/><circle r="2.6"/><path class="sq-arrow"/></g>`).join('')}</svg>
    </div>
    <div class="sq-key"><span>${icon('pk')}Primary key</span><span>${icon('fk')}Foreign key</span></div>
    <div class="sq-info"><div role="status"><strong></strong><span></span></div><button type="button">Next link →</button></div>`
    host.replaceChildren(root)
    const [buyer,invoice,item]=root.querySelectorAll('select')
    const fields=Object.fromEntries([...root.querySelectorAll('[data-key]')].map(node=>[node.dataset.key,node]))
    const map=$('.sq-canvas'),svg=$('.sq-wires')
    const layout=()=>connect(map,svg,fields)
    function show(link) {
      const customer=customers[buyer.selectedIndex]
      const entries=orders.filter(o=>o.customer===customer.id)
      const order=entries[invoice.selectedIndex]
      const [id,qty]=order.lines[item.selectedIndex]
      const part=product(id)
      const count=order.lines.reduce((sum,r)=>sum+r[1],0)
      const values={cid:customer.id,name:customer.name,city:customer.city,oid:order.id,oc:customer.id,total:'£'+total(order),
        pid:id,title:part.name,unit:'£'+part.price,io:order.id,ip:id,qty}
      for (const [key,row] of Object.entries(fields)) {
        row.querySelector('b').textContent=values[key]
        if (row.dataset.rel) row.setAttribute('aria-pressed',String(Number(row.dataset.rel)===link))
      }
      for(const g of svg.children)g.classList.toggle('sq-live',Number(g.dataset.link)===link)
      $('.sq-info strong').textContent=relations[link][2]+' · N → 1'
      $('.sq-info span').textContent=[
        `${customer.name} has ${entries.length} ${entries.length===1?'order':'orders'} worth £${entries.reduce((sum,r)=>sum+total(r),0)}.`,
        `Order #${order.id} · ${count} ${count===1?'item':'items'} · £${total(order)}`,
        `${part.name} · ${qty} × £${part.price} = £${qty*part.price}`
      ][link]
      $('.sq-info button').onclick=()=>show((link+1)%relations.length)
    }
    function setItems(link) {
      const order=orders.find(o=>o.id===Number(invoice.value))
      item.replaceChildren(...order.lines.map(([id])=>option(product(id).name,id)))
      item.disabled=order.lines.length===1
      show(link)
    }
    function setOrders() {
      const entries=orders.filter(o=>o.customer===customers[buyer.selectedIndex].id)
      invoice.replaceChildren(...entries.map(o=>option('#'+o.id,o.id)))
      invoice.disabled=entries.length===1
      setItems(0)
    }
    buyer.onchange=setOrders
    invoice.onchange=()=>setItems(1)
    item.onchange=()=>show(2)
    for (const b of root.querySelectorAll('[data-rel]')) b.onclick=()=>show(Number(b.dataset.rel))
    svg.querySelectorAll('g').forEach(g=>{g.onclick=()=>show(Number(g.dataset.link))})
    setOrders()
    layout()
    const resize=typeof ResizeObserver==='function' ? new ResizeObserver(layout) : null
    resize?.observe(map)
    return ()=>{resize?.disconnect();root.remove()}
  }
}
