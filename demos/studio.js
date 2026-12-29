// Browser-only example. The two links and row IDs live in memory, with no
// database connection or SQL execution. The Mac preview runs real migrations.
const links=[
  {column:'order_id',parent:'orders',deletion:'CASCADE',keys:[10,11,12]},
  {column:'product_id',parent:'products',deletion:'RESTRICT',keys:[1,2,3,4]}
]
const items=[[10,1,2],[10,2,1],[11,3,1],[11,1,1],[12,4,2],[12,3,3]]
const actions=['NO ACTION','RESTRICT','CASCADE']
const icon=id=>'<svg aria-hidden="true" class="icon"><use href="#'+id+'"/></svg>'
const symbols=[
  '<path d="M5 4h14v17l-4-2-3 2-3-2-4 2zM9 9h6m-6 4h5"/>',
  '<path d="m12 2 10 5.5v10L12 23 2 17.5v-10zM2 7.5 12 13l10-5.5M12 13v10M7 5l10 5.5"/>',
  '<path d="M2 8h20v13H2zm4 0 2-5m10 5-2-5m-9 9v-5m5 5v-5m5 5v-5"/>',
  '<path d="m10 14-8 8m3-3 2 2m1-5 2 2"/><circle cx="15" cy="9" r="6.5"/>'
].map(d=>'<svg class="icon" aria-hidden="true" viewBox="0 0 24 24">'+d+'</svg>')
const options=actions.map(a=>'<option>'+a+'</option>').join('')

function migration(rules){
  const columns=links.map(({column,parent},i)=>
    '  '+column+' INTEGER NOT NULL REFERENCES '+parent+'(id)\n'+
    '    ON UPDATE '+rules[i].update+' ON DELETE '+rules[i].deletion+','
  ).join('\n')
  return `-- Example only for the Market simulation
PRAGMA foreign_keys = ON;
BEGIN;
CREATE TABLE new_order_items (
${columns}
  quantity INTEGER NOT NULL,
  PRIMARY KEY (order_id, product_id)
);
INSERT INTO new_order_items (order_id, product_id, quantity)
  SELECT order_id, product_id, quantity FROM order_items;
DROP TABLE order_items;
ALTER TABLE new_order_items RENAME TO order_items;
PRAGMA foreign_key_check;
COMMIT;`
}

function mount(host){
  const studio=document.createElement('div')
  studio.className='market'
  studio.innerHTML=`
    <div class="mk-head">
      <strong>${icon('db')} Market · Simulation</strong>
      <span class="mk-badge"></span>
    </div>
    <div class="mk-main">
      <div class="mk-map" role="group" aria-label="Choose a foreign key">
        <div class="mk-child">
          <strong>${symbols[2]} order_items</strong>
          ${links.map(({column,parent},i)=>`
            <button data-key="${i}" aria-label="Edit ${column} to ${parent}.id">${icon('link')}${column}</button>
          `).join('')}
          <span>quantity</span>
        </div>
        <svg class="mk-wires" viewBox="0 0 100 206" preserveAspectRatio="none" aria-hidden="true">
          ${['M0 84 H18 C58 84 45 64 83 64 H100','M0 122 H18 C58 122 45 184 83 184 H100'].map((d,i)=>`
            <g data-key="${i}">
              <path d="${d}" class="mk-hit"/>
              <path d="${d}" class="mk-stroke"/>
            </g>
          `).join('')}
        </svg>
        ${links.map(({parent},i)=>`
          <button class="mk-parent" data-key="${i}" aria-label="Select relationship to ${parent}">
            <strong>${symbols[i]}${parent}</strong>
            <span>${symbols[3]}id</span>
          </button>
        `).join('')}
      </div>
      <div class="mk-actions">
        <strong class="mk-link"></strong>
        <label>On delete <select class="mk-delete">${options}</select></label>
        <label>On update <select class="mk-update">${options}</select></label>
        <label class="mk-fault" title="Test a line item that points to missing order 99"><input type="checkbox"> Add an orphan row</label>
        <p class="mk-hint"></p>
      </div>
    </div>
    <div class="mk-foot">
      <button class="mk-toggle" aria-controls="market-sql" aria-expanded="false">${icon('code')}<span>Show SQL</span></button>
      <button class="primary mk-test">Test on copy</button>
    </div>
    <p class="mk-message" role="status"></p>
    <div id="market-sql" hidden>
      <div class="mk-sql-head">
        <strong>Migration preview</strong>
        <div role="group" aria-label="Script direction">
          <button data-sql="up">Forward</button>
          <button data-sql="down">Reverse</button>
        </div>
      </div>
      <pre tabindex="0" aria-label="Example SQL"></pre>
    </div>`
  host.append(studio)
  const get=s=>studio.querySelector(s)
  const del=get('.mk-delete'),update=get('.mk-update'),orphan=get('.mk-fault input')
  const toggle=get('.mk-toggle'),test=get('.mk-test'),preview=get('#market-sql')
  const original=links.map(l=>({deletion:l.deletion,update:'NO ACTION'}))
  const draft=original.map(r=>({...r}))
  draft[0].update='CASCADE'
  let selected=0,stage='Draft',direction='up',copy=null
  function changed(){
    return draft.some((r,i)=>r.deletion!==original[i].deletion||r.update!==original[i].update)
  }
  function showSQL(){
    for(const b of studio.querySelectorAll('[data-sql]'))b.setAttribute('aria-pressed',String(b.dataset.sql===direction))
    const sql=migration(direction==='up'?draft:original)
    const pre=get('pre')
    pre.replaceChildren(...sql.split('\n').map(line=>{
      const span=document.createElement('span')
      span.textContent=line
      if(line.includes('ON UPDATE'))span.className='mk-action-line'
      return span
    }))
  }
  function render(){
    const {column,parent}=links[selected],frozen=!!copy
    const rule=(copy||draft)[selected]
    for(const link of studio.querySelectorAll('[data-key]')){
      const on=Number(link.dataset.key)===selected
      link.classList.toggle('mk-selected',on)
      if(link.tagName==='BUTTON')link.setAttribute('aria-pressed',String(on))
    }
    get('.mk-link').textContent=column+' → '+parent+'.id'
    del.value=rule.deletion
    update.value=rule.update
    del.disabled=update.disabled=orphan.disabled=frozen
    test.disabled=!frozen&&!changed()
    test.textContent=frozen?'Roll back':'Test on copy'
    const key=selected===0?'an order':'a product'
    const deletion=rule.deletion==='CASCADE'?
      'Deleting '+key+' removes its items.':
      'Linked items prevent deletion of '+key+'.'
    get('.mk-hint').textContent=deletion+(rule.update==='CASCADE'?
      ' ID changes carry through.':' ID changes are blocked.')
    const badge=changed()?stage:'Unchanged'
    studio.dataset.state=badge
    get('.mk-badge').textContent=badge
    get('.mk-message').textContent={
      'Draft':'Change either link, then test both rules on a copy.',
      'Unchanged':'Choose a different action to generate a migration.',
      'Blocked':'Test failed. An item points to missing order 99. Remove the orphan row and retry.',
      'Tested':items.length+' rows preserved. Both foreign keys passed. Only the copy changed.',
      'Restored':'Rollback complete. Both original rules are back on the copy. Your draft is ready to edit.'
    }[badge]
    if(!preview.hidden)showSQL()
  }
  for(const link of studio.querySelectorAll('[data-key]')){
    link.addEventListener('click',()=>{
      selected=Number(link.dataset.key)
      render()
    })
  }
  del.onchange=update.onchange=orphan.onchange=()=>{
    if(copy)return
    draft[selected]={deletion:del.value,update:update.value}
    stage='Draft'
    direction='up'
    render()
  }
  test.onclick=()=>{
    if(copy){
      copy=null
      stage='Restored'
      direction='down'
    }else{
      // Check both references against the sample keys before changing the copy.
      const rows=orphan.checked?[...items,[99,2,1]]:items
      const valid=rows.every(row=>links.every((link,i)=>link.keys.includes(row[i])))
      if(valid)copy=draft.map(r=>({...r}))
      stage=valid?'Tested':'Blocked'
      direction='up'
    }
    render()
  }
  function reveal(open){
    preview.hidden=!open
    toggle.setAttribute('aria-expanded',String(open))
    get('.mk-toggle span').textContent=open?'Hide SQL':'Show SQL'
    if(open)showSQL()
  }
  toggle.onclick=()=>reveal(preview.hidden)
  for(const b of studio.querySelectorAll('[data-sql]')){
    b.onclick=()=>{direction=b.dataset.sql;showSQL()}
  }
  studio.onkeydown=e=>{
    if(e.key==='Escape'&&!preview.hidden){
      reveal(false)
      toggle.focus({preventScroll:true})
    }
  }
  render()
}

export default [{
  id:'37',name:'Database Studio Pro',
  description:'Select a SQLite relationship in Market. Change a foreign key action, review the migration SQL and simulate a test and rollback.',
  mount
}]
