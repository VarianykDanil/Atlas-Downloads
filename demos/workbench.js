// Local sample files only. User edits are plain text and never run.
const source = `// src/shipping.ts
const minimum = 50

export function shipping(gbp: number) {
  if (gbp > minimum) return 0
  return 5
}
`
const tests = `import { shipping } from '../src/shipping'
import { describe, it, expect } from 'vitest'

describe('delivery fees', () => {
  it('charges below £50', () => {
    expect(shipping(49.99)).toBe(5)
  })

  it('ships free above £50', () => {
    expect(shipping(50.01)).toBe(0)
  })

  // Free shipping includes the threshold.
  // This is the order in run #248.
  it('ships free at £50', () => {
    const order = 50

    expect(shipping(order)).toBe(0)
  })
})
`
const place = {left:'Left',right:'Right',bottom:'Bottom',hidden:'Hidden'}
const presets = {Code:['right','bottom'],Debug:['bottom','left'],Review:['left','right']}
const tools = ['Actions','Problems']
const names = ['shipping.ts','shipping.test.ts']
const location = 'tests/<wbr>shipping.test.ts<wbr>:18:23'
const choice = (key,label) => '<option value="'+key+'">'+label+'</option>'

export default {mount(host){
  const root = document.createElement('div')
  root.className = 'wb58'
  root.innerHTML = `
    <div class="wb-bar">
      <div class="wb-segment" role="group" aria-label="Workspace layout">
        ${Object.keys(presets).map(name=>`<button data-layout="${name}">${name}</button>`).join('')}
      </div>
      <label>Finish <select class="wb-finish"><option>Glass</option><option>Graphite</option><option>Paper</option></select></label>
    </div>
    <div class="wb-bar">
      ${tools.map((tool,i)=>`<label>${tool} <select data-move="${i}">${Object.entries(place).map(([k,v])=>choice(k,v)).join('')}</select></label>`).join('')}
      <button class="wb-back" disabled>Return to failure</button>
    </div>
    <div class="wb-board">
      <section class="wb-editor" aria-label="Code editor">
        <div class="wb-files" role="group" aria-label="Open files">
          ${names.map((name,i)=>`<button data-file="${i}">${name}</button>`).join('')}
          <button data-file="2" hidden>e3bb1d7 · Read only</button>
        </div>
        <div class="wb-buffer"><div class="wb-ruler" aria-hidden="true"></div>
          ${[...names,'Failed revision of shipping.test.ts'].map((name,i)=>`<textarea data-buffer="${i}" aria-label="${name}" maxlength="16000" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" ${i===2?'readonly':''}></textarea>`).join('')}
        </div>
        <div class="wb-info"><span></span><output></output></div>
      </section>
      ${tools.map((tool,i)=>`<section class="wb-tool" aria-label="${tool}">
        <div class="wb-info"><strong>${tool}</strong><button data-zoom="${i}">Maximize</button></div>
        ${i===0?`<div class="wb-progress"><span></span><span></span><span></span><span></span></div>
          <p>Checkout CI #248 · e3bb1d7</p>
          <p>Attempt 1 / Unit tests</p>`:'<p>1 issue · From CI #248</p>'}
        <button class="wb-jump"><b>${i===0?'✕  Failed at £50':'Expected £0, got £5'}</b><code>${location}</code></button>
      </section>`).join('')}
    </div>
    <div class="wb-bar wb-recovery">
      <label><input type="checkbox"> Recovery</label>
      <button class="wb-exit" disabled>Simulate exit</button>
      <button class="wb-restore" hidden>Restore drafts</button>
    </div>
    <p class="wb-note" role="status"></p>
    <small>Browser simulation · Edits stay in this tab until reset or switching demos.</small>`
  host.append(root)
  const one = s=>root.querySelector(s)
  const all = s=>Array.from(root.querySelectorAll(s))
  const tabs=all('[data-file]'), editors=all('textarea'), panels=all('.wb-tool'), moves=all('[data-move]')
  const board=one('.wb-board'), back=one('.wb-back'), recovery=one('input')
  const note = text=>{ one('.wb-note').textContent=text }
  const original=[source,tests,tests]
  let active=0, positions=[], zoom=-1, checkpoint=null
  editors.forEach((editor,i)=>{
    editor.value=original[i]
    editor.setSelectionRange(0,0)
    editor.onscroll=drawRuler
  })

  // Paint only the visible line numbers even when a long sample is pasted.
  const ruler=one('.wb-ruler')
  function drawRuler(){
    const view=editors[active]
    const first=Math.floor(view.scrollTop/21)+1
    const count=view.value.split('\n').length
    const current=view.value.slice(0,view.selectionStart).split('\n').length
    const rows=[]
    for(let n=first;n<=Math.min(count,first+Math.ceil(view.clientHeight/21));n++){
      const row=document.createElement('span')
      row.textContent=n
      row.classList.toggle('wb-current', n===current)
      rows.push(row)
    }
    ruler.style.transform='translateY('+(11-view.scrollTop%21)+'px)'
    ruler.replaceChildren(...rows)
  }
  const observer = new ResizeObserver(drawRuler)
  observer.observe(one('.wb-buffer'))

  function update(){
    const editor=editors[active], before=editor.value.slice(0,editor.selectionStart)
    const line=before.split('\n').length, column=before.length-before.lastIndexOf('\n')
    drawRuler()
    one('output').value='Ln '+line+' · Col '+column
    one('.wb-info span').textContent=active===2?'Read only · e3bb1d7':
      editor.value===original[active]?'TypeScript':recovery.checked?'Checkpoint ready':'Unsaved'
    names.forEach((name,i)=>{tabs[i].textContent=name+(editors[i].value!==original[i]?' •':'')})
  }
  function open(index,focus=true){
    active=index
    tabs.forEach((tab,i)=>{
      tab.setAttribute('aria-pressed', String(i===index))
      editors[i].hidden=i!==index
    })
    if(focus)editors[index].focus({preventScroll:true})
    update()
  }
  function arrange(){
    board.dataset.mode=zoom<0?'split':'zoom'
    one('.wb-editor').hidden=zoom>=0
    panels.forEach((panel,i)=>{
      moves[i].value=positions[i]
      panel.hidden=zoom<0?positions[i]==='hidden':zoom!==i
      panel.dataset.side=positions[i]
      const button=panel.querySelector('[data-zoom]')
      button.textContent=zoom===i?'Restore':'Maximize'
      button.setAttribute('aria-label', button.textContent+' '+tools[i])
    })
    all('[data-layout]').forEach(b=>b.setAttribute('aria-pressed',
      String(presets[b.dataset.layout].every((v,i)=>v===positions[i]))))
  }
  function move(i,value){
    const other=1-i
    if(value!=='hidden'&&positions[other]===value){
      positions[other]=positions[i]==='hidden'?(value==='bottom'?'right':'bottom'):positions[i]
    }
    positions[i]=value
    zoom=-1
    arrange()
    note(tools.map((tool,j)=>tool+' · '+place[positions[j]]).join('   /   '))
  }
  all('[data-layout]').forEach(b=>b.onclick=()=>{
    positions=[...presets[b.dataset.layout]]
    zoom=-1
    arrange()
    note(b.dataset.layout+' layout. Change > to >= in shipping.ts, then open the failed check.')
  })
  one('.wb-finish').onchange=e=>root.dataset.finish=e.target.value
  moves.forEach((select,i)=>select.onchange=()=>move(i,select.value))
  all('[data-zoom]').forEach((b,i)=>b.onclick=()=>{zoom=zoom===i?-1:i;arrange()})
  tabs.forEach((tab,i)=>tab.onclick=()=>{open(i);note(i===2?'Failed revision · Read only':'Editing '+names[i])})
  function follow(){
    zoom=-1
    arrange()
    const changed=editors[1].value!==tests
    tabs[2].hidden=!changed
    const i=changed?2:1
    open(i)
    const offset=tests.split('\n').slice(0,17).join('\n').length+1+22
    editors[i].setSelectionRange(offset,offset+1)
    editors[i].scrollTop=13*21
    editors[i].scrollIntoView({block:'nearest'})
    back.disabled=false
    update()
    note(changed?'Your test differs. Inspecting e3bb1d7 read-only. Your draft is still open.':
      'Line 18 · Edit this test, then open the failure again to inspect the original revision.')
  }
  all('.wb-jump').forEach(b=>b.onclick=follow)
  back.onclick=()=>{
    if(positions[0]==='hidden')move(0,'right')
    zoom=-1
    arrange()
    one('.wb-jump').focus()
    note('Checkout CI #248 · Attempt 1 · Unit tests · Free shipping at £50')
  }
  function save(){
    checkpoint=recovery.checked?editors.slice(0,2).map(editor=>({
      text:editor.value, start:editor.selectionStart, end:editor.selectionEnd
    })):null
    one('.wb-exit').disabled=!checkpoint
    update()
  }
  editors.forEach(editor=>{
    editor.oninput=save
    editor.onselect=editor.onclick=editor.onkeyup=update
  })
  recovery.onchange=()=>{
    save()
    note(recovery.checked?'Drafts checkpointed in memory. Keep editing or simulate an exit.':'Recovery off. The simulated checkpoints have been cleared.')
  }
  function interrupt(exiting){
    board.hidden=exiting
    all('.wb-bar:not(.wb-recovery)').forEach(row=>row.hidden=exiting)
    recovery.disabled=exiting
    one('.wb-exit').hidden=exiting
    one('.wb-restore').hidden=!exiting
    if(exiting){
      save()
      editors.slice(0,2).forEach((view,i)=>{view.value=original[i]})
      one('.wb-restore').focus()
      note('Simulated interruption. Two buffers can be restored from this tab.')
    }else{
      checkpoint.forEach((item,i)=>{
        editors[i].value=item.text
        editors[i].setSelectionRange(item.start,item.end)
      })
      zoom=-1
      arrange()
      open(active===2?1:active)
      note('Drafts restored from the local simulation. No files on your device were changed.')
    }
  }
  one('.wb-exit').onclick=()=>interrupt(true)
  one('.wb-restore').onclick=()=>interrupt(false)
  one('[data-layout]').click()
  open(0,false)
  return ()=>observer.disconnect()
}}
