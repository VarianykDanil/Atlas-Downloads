// Firefly is a five-commit simulation. All revisions and index edits stay in this tab.
const commits=[
  {id:'a03dd7e',title:'Merge night fares',author:'Maya',ref:'main',tag:'v1.1',parent:1},
  {id:'9d2fc23',title:'Document airport pickup',author:'Maya',parent:3},
  {id:'ffc01b4',title:'Add night surcharge',author:'Leo',ref:'night',parent:3},
  {id:'e71ab16',title:'Set airport fare to £12',author:'Maya',tag:'v1.0',parent:4},
  {id:'6e738a3',title:'Start fare calculator',author:'Leo',parent:5}
]
const paths=['fare.py','README.md']
const symbol=id=>'<svg aria-hidden="true" class="icon"><use href="#'+id+'"/></svg>'
const pin='<svg aria-hidden="true" viewBox="0 0 24 24" class="icon"><path d="M14 3l7 7M3 21l6-6m-3-3c3-3 3 0 9-8l5 5c-8 6-5 6-8 9z"/></svg>'
const lines=[
  [3,'AIRPORT = 12'],[4,''],[4,''],
  [4,'def airport_fare(passengers):'],[4,'    return AIRPORT * passengers'],
  [2,''],[2,''],[2,''],[2,'def night_fee(hour):'],
  [2,'    return 3 if hour >= 22 or hour < 6 else 0'],[2,''],[2,''],
  [2,'def total(passengers, hour):'],[2,'    return airport_fare(passengers) + night_fee(hour)']
]
const hunks=[
  {line:1,name:'Airport fare',amount:'£12 → £14',code:'AIRPORT = 14'},
  {line:10,name:'Night surcharge',amount:'£3 → £4',code:'    return 4 if hour >= 22 or hour < 6 else 0'}
]
function snapshot(n,file){
  if(n===commits.length)return []
  if(file===1)return n<=1?[[1,'# Firefly'],[1,''],[1,'Airport pickup starts at £12.']]:[]
  if(n===4)return [[4,'AIRPORT = 10'],...lines.slice(1,5)]
  return n===0||n===2?lines:lines.slice(0,5)
}
// The two files only change by appending lines or editing an existing line.
function difference(before,after){
  const rows=[]
  for(let i=0;i<Math.max(before.length,after.length);i++){
    const a=before[i]?.[1],b=after[i]?.[1]
    if(a===b)rows.push([i,' ',a])
    else{
      if(a!==undefined)rows.push([i,'−',a])
      if(b!==undefined)rows.push([i,'+',b])
    }
  }
  return rows
}

function mount(host){
  const lab=document.createElement('div')
  lab.className='gs52'
  lab.innerHTML=[
    '<div class="gs-bar"><b>'+symbol('git-studio')+'Firefly</b>',
    '<div class="gs-switch" role="group" aria-label="Git tools"><button class="gs-history">History</button><button class="gs-changes">Changes <span>2</span></button></div>',
    '<span class="gs-sim">Simulation</span></div>',
    '<div class="gs-grid"><div class="gs-card gs-list">',
    '<div class="gs-rail" role="group" aria-label="Commit graph, newest first"></div>',
    '<div class="gs-hunks" role="group" aria-label="Select a hunk in fare.py"></div></div>',
    '<div class="gs-card gs-view">',
    '<div class="gs-top"><select class="gs-path" aria-label="File in revision"></select>',
    '<div class="gs-switch" role="group" aria-label="Inspect file"><button class="gs-diff">Diff</button><button class="gs-blame">Blame</button></div></div>',
    '<div class="gs-caption"></div>',
    '<div class="gs-source" tabindex="0" role="region" aria-label="Selected code"></div>',
    '<div class="gs-foot"><div class="gs-hint"></div><button class="gs-create" aria-expanded="false">'+symbol('git-studio')+'New branch</button><button class="gs-apply"></button></div>',
    '</div></div>',
    '<form class="gs-form" hidden><label for="gs-refname"></label>',
    '<input id="gs-refname" class="gs-name" maxlength="12" autocomplete="off" autocapitalize="off" spellcheck="false">',
    '<button class="gs-confirm">Create</button><button type="button" class="gs-cancel">Cancel</button></form>',
    '<div class="gs-status" role="status"></div>'
  ].join('')
  host.append(lab)
  const q=name=>lab.querySelector('.gs-'+name)
  const pressed=(button,on)=>button.setAttribute('aria-pressed',on)
  const staged=new Set(),branches=new Map()
  let selected=0,base=3,file=0,blame=false,changes=false,hunk=0
  const start=()=>base??commits[selected].parent
  const label=i=>commits[i]?.tag||commits[i]?.id||'Empty'
  function choose(n){
    selected=n
    const changed=paths.findIndex((_,f)=>difference(snapshot(start(),f),snapshot(n,f)).some(r=>r[1]!==' ')&&
      (!blame||snapshot(n,f).length))
    file=changed<0?0:changed
    render()
  }

  // One vertical lane for main and a second flowing in and out for night.
  const rail=commits.map(({title,id,ref,tag},n)=>{
    const row=document.createElement('div')
    row.className='gs-entry'
    const edge=[
      'M12 31 Q12 43 21 46 T30 62','M30 0 V62','M30 0 V62',
      'M30 0 Q30 12 21 15 T12 31',''
    ][n]
    row.innerHTML=[
      '<svg class="gs-edge" viewBox="0 0 44 62" aria-hidden="true">',
      '<path d="M12 '+(n===0?31:0)+' V'+(n===4?31:62)+'"/>',
      edge?'<path class="gs-violet" d="'+edge+'"/>':'',
      '<circle class="'+(n===2?'gs-violet':'')+'" cx="'+(n===2?30:12)+'" cy="31" r="4.6"/></svg>',
      '<button class="gs-commit">'+title+'<span><code>'+id+'</code>',
      ref?'<b>'+ref+'</b>':'',tag?'<i>'+tag+'</i>':'','</span></button>',
      '<button class="gs-pin" aria-label="Pin '+title+' as base">'+pin+'</button>'
    ].join('')
    const [commit,anchor]=row.querySelectorAll('button')
    commit.onclick=()=>choose(n)
    anchor.onclick=()=>{base=base===n?null:n;blame=false;choose(selected)}
    q('rail').append(row)
    const branch=document.createElement('b')
    branch.hidden=true
    commit.querySelector('span').append(branch)
    return {commit,anchor,branch}
  })
  const cards=hunks.map(({line,name,amount},i)=>{
    const button=document.createElement('button')
    button.innerHTML='<span>Line '+line+'</span><b>'+name+'</b><code>'+amount+'</code><em></em>'
    button.onclick=()=>{hunk=i;render()}
    q('hunks').append(button)
    return button
  })

  function codeRow(index,mark,text,owner){
    const row=document.createElement('div')
    row.className='gs-line'+(mark==='+'?' gs-added':mark==='−'?' gs-removed':'')
    if(mark!==' '&&text)row.classList.add('gs-edit')
    if(owner!==undefined){
      const item=commits[owner],link=document.createElement('button')
      link.textContent=item.author
      link.title=item.id+' · '+item.title
      link.setAttribute('aria-label','Line '+(index+1)+' by '+item.author+'. Open '+item.title)
      link.onclick=()=>{
        blame=false
        base=null
        choose(owner)
        rail[owner].commit.focus({preventScroll:true})
      }
      row.append(link)
    }
    const num=document.createElement('span'),code=document.createElement('code')
    num.textContent=index+1
    code.textContent=(owner===undefined?mark+' ':'')+text
    row.append(num,code)
    q('source').append(row)
  }
  function history(){
    rail.forEach(({commit,anchor,branch},i)=>{
      branch.hidden=!branches.has(i)
      branch.textContent=branches.get(i)||''
      commit.querySelector('code').hidden=branches.has(i)
      pressed(commit,i===selected)
      pressed(anchor,i===base)
      anchor.title=base===i?'Clear comparison base':'Pin as comparison base'
    })
    const from=start(),before=snapshot(from,file),after=snapshot(selected,file)
    q('path').replaceChildren()
    paths.forEach((path,f)=>{
      const option=new Option(path,f)
      option.disabled=!snapshot(selected,f).length&&(blame||!snapshot(from,f).length)
      q('path').add(option)
    })
    q('path').selectedIndex=file
    q('blame').disabled=!after.length
    pressed(q('diff'),!blame)
    pressed(q('blame'),blame)
    const commit=commits[selected]
    if(blame){
      q('caption').textContent=commit.id+' · '+commit.title
      after.forEach(([owner,text],i)=>codeRow(i,' ',text,owner))
      q('hint').textContent='Select an author to see the original commit.'
      q('status').textContent='Showing the last change to each line of '+paths[file]+'.'
      return
    }
    const rows=difference(before,after)
    const add=rows.filter(r=>r[1]==='+').length,remove=rows.filter(r=>r[1]==='−').length
    q('caption').innerHTML='<b>'+label(from)+' → '+label(selected)+'</b><span>+'+add+'</span><i>−'+remove+'</i>'
    rows.forEach(row=>codeRow(...row))
    q('hint').textContent=add+remove?commit.author+' · '+commit.id:'No changes in this file.'
    q('status').textContent=base===null?
      (start()===commits.length?'Initial commit. Pin a commit to compare with a later version.':
      'Comparing with the first parent. Pin a commit to change the base.'):
      base===selected?'Choose another commit to compare it with the pinned version.':
      'Pinned '+label(base)+' as the base. Choose a commit or move the pin to compare versions.'
  }
  function working(){
    cards.forEach((button,i)=>{
      pressed(button,i===hunk)
      button.lastChild.textContent=staged.has(i)?'Staged':'Unstaged'
      button.classList.toggle('gs-ready',staged.has(i))
    })
    const {name,line,code}=hunks[hunk],ready=staged.has(hunk)
    q('caption').textContent='fare.py · '+name
    const index=line-1
    lines.forEach(([,text],i)=>{
      if(Math.abs(index-i)>3)return
      if(i===index){
        codeRow(i,'−',text)
        codeRow(i,'+',code)
      }else codeRow(i,' ',text)
    })
    q('hint').textContent=ready?'Staged for commit':'Working copy'
    q('apply').textContent=ready?'Unstage hunk':'Stage hunk'
    q('status').textContent=staged.size===0?'Both edits are unstaged. Select a hunk to review it.':
      staged.size===2?'Both changes are staged. Unstage either one to keep it out of the commit.':
      (staged.has(0)?'Only the airport fare':'Only the night surcharge')+' is staged. Both edits remain in the working copy.'
  }
  function render(){
    q('form').hidden=true
    q('create').hidden=changes||blame||branches.has(selected)
    q('create').setAttribute('aria-expanded','false')
    q('source').replaceChildren()
    q('source').scrollTop=0
    pressed(q('history'),!changes)
    pressed(q('changes'),changes)
    q('top').hidden=q('rail').hidden=changes
    q('apply').hidden=q('hunks').hidden=!changes
    if(changes)working()
    else history()
    // Bring the first substantive edit into view, even on a narrow display.
    const source=q('source'),edit=q('edit')
    if(edit&&source.scrollHeight>source.clientHeight){
      source.scrollTop=edit.getBoundingClientRect().top-source.getBoundingClientRect().top-source.clientHeight*.24
    }
  }
  function cancelBranch(){
    render()
    q('create').focus({preventScroll:true})
  }
  q('cancel').onclick=cancelBranch
  q('form').onkeydown=event=>{if(event.key==='Escape')cancelBranch()}
  q('create').onclick=()=>{
    if(!q('form').hidden){cancelBranch();return}
    q('create').setAttribute('aria-expanded','true')
    q('form').hidden=false
    q('status').textContent='Choose a short name for this simulated branch. You’ll stay on main.'
    q('form').querySelector('label').textContent='Branch at '+commits[selected].id
    q('name').value='review-'+(selected+1)
    q('name').focus()
    q('name').select()
  }
  q('form').onsubmit=event=>{
    event.preventDefault()
    const name=q('name').value.trim()
    if(!/^[a-z][a-z0-9-]{0,11}$/.test(name)){
      q('status').textContent='Start with a lowercase letter and use up to 12 letters, digits or hyphens.'
      q('name').focus()
      return
    }
    if(['main','night',...branches.values()].includes(name)){
      q('status').textContent='That branch already exists. Choose a different name.'
      q('name').select()
      return
    }
    branches.set(selected,name)
    render()
    q('status').textContent='Created '+name+' at '+commits[selected].id+'. You’re still on main.'
    rail[selected].commit.focus({preventScroll:true})
  }
  q('history').onclick=()=>{changes=false;render()}
  q('changes').onclick=()=>{changes=true;render()}
  q('diff').onclick=()=>{blame=false;render()}
  q('blame').onclick=()=>{blame=true;render()}
  q('path').onchange=()=>{file=q('path').selectedIndex;render()}
  q('apply').onclick=()=>{
    if(staged.has(hunk))staged.delete(hunk)
    else staged.add(hunk)
    render()
  }
  render()
}

export default [{
  id:'52',name:'Git Studio',
  description:'Compare commits in Firefly’s graph. Use Blame to trace a line, then open Changes to stage just the airport fare.',
  mount
}]
