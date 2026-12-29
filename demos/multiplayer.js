// In-memory pairing simulation. The two drafts never leave this tab.
function mount(host){
  const box=document.createElement('div')
  box.className='pair'
  box.innerHTML=`
    <div class="mp-head">
      <svg aria-hidden="true" class="icon"><use href="#multiplayer"/></svg>
      <div><strong>Route.swift</strong><span>Pairing simulation</span></div>
      <span class="mp-state"></span>
    </div>
    <div class="mp-body">
      <div class="mp-editor">
        <div class="mp-profile">
          <b aria-hidden="true">A</b>
          <div><strong>Alex</strong> · You<span>Host</span></div>
          <span class="mp-version"></span>
        </div>
        <div class="mp-source">
          <code>// Hiking time</code>
          <code><b>let</b> km = <label><select class="mp-km" aria-label="Distance in kilometers"></select></label><i>Alex</i></code>
          <code><b>let</b> pace = <label><select class="mp-pace" aria-label="Minutes per kilometer"></select></label><i></i></code>
          <code><b>let</b> minutes = km * pace</code>
        </div>
        <div class="mp-output">
          <div><strong></strong><span></span></div>
          <svg aria-hidden="true" viewBox="0 0 138 50">
            <path d="M0 40 18 21 31 28 56 8 78 26 99 10 115 26 138 1V50H0Z" fill="currentColor" opacity=".12"/>
            <path d="M4 45 22 35 34 37 58 18 77 30 98 20 112 28 133 10" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
            <circle cx="4" cy="45" r="3.5" fill="currentColor"/><circle cx="133" cy="10" r="4" fill="currentColor"/>
          </svg>
        </div>
      </div>
      <div class="mp-guest">
        <div class="mp-profile"><b aria-hidden="true">M</b><div><strong>Maya</strong><span></span></div></div>
        <div class="mp-roles" role="group" aria-label="Maya’s role">
          <button>Viewer</button><button>Editor</button>
        </div>
        <div class="mp-draft"><strong></strong><span></span></div>
        <button class="primary mp-action"></button>
        <button class="mp-revoke">Revoke access</button>
      </div>
    </div>
    <div class="mp-foot">
      <p role="status"></p>
      <button class="mp-link"></button>
    </div>`
  host.append(box)
  const get=s=>box.querySelector(s)
  const distance=get('.mp-km'),pace=get('.mp-pace')
  const roles=get('.mp-roles'),[viewer,editor]=roles.children
  const action=get('.mp-action'),link=get('.mp-link'),revoke=get('.mp-revoke')
  const label=get('.mp-draft strong'),detail=get('.mp-draft span')
  const current={km:6,pace:15},paces=[10,12,15,18,20]
  for(const n of [3,4,5,6,7,8,9,10])distance.add(new Option(n,n))
  for(const n of paces)pace.add(new Option(n,n))
  let state='pending',canEdit=true,guest,base,revision=1,alexLine=2
  function next(list,n){return list[(list.indexOf(n)+1)%list.length]}
  function duration({km,pace}){return km*pace+' min'}
  function formula({km,pace}){return km+' km × '+pace+' min/km'}
  function render(message){
    const live=state==='live',pending=state==='pending',offline=state==='offline'
    const conflict=state==='conflict',revoked=state==='revoked'
    box.dataset.state=state
    get('.mp-state').textContent={pending:'1 request',live:'In sync',offline:'Offline',conflict:'Review',revoked:'Host only'}[state]
    get('.mp-version').textContent='Rev '+revision
    get('.mp-guest .mp-profile span').textContent=pending?'Requests access':revoked?'Access revoked':offline?'Disconnected':canEdit?'Editor':'Viewer'
    viewer.setAttribute('aria-pressed',String(!canEdit))
    editor.setAttribute('aria-pressed',String(canEdit))
    roles.hidden=!(pending||live)
    distance.value=current.km
    pace.value=current.pace
    distance.disabled=pace.disabled=conflict
    distance.closest('code').querySelector('i').hidden=alexLine===3
    const cursor=pace.closest('code').querySelector('i')
    cursor.textContent=alexLine===3?'Alex':'Maya'
    cursor.hidden=alexLine!==3&&!(live&&canEdit)
    cursor.classList.toggle('mp-maya',alexLine!==3)
    get('.mp-output strong').textContent=duration(current)
    get('.mp-output span').textContent=formula(current)
    label.textContent=pending?'Waiting for approval':conflict?'Line 3 · pace':revoked?'Maya’s last copy':offline?'Maya’s offline draft':'Maya’s copy'
    detail.textContent=pending?(canEdit?'Can read and edit this file.':'Can read this file only.'):
      conflict?'Alex '+current.pace+' · Maya '+guest.pace+' min/km':formula(guest)+' = '+duration(guest)
    action.textContent=pending?'Approve Maya':conflict?'Use Maya’s pace':revoked?'New request':'Edit pace as Maya'
    action.hidden=!canEdit&&(live||offline)
    revoke.hidden=pending||revoked
    link.hidden=pending||revoked
    if(conflict)action.before(link)
    else if(link.parentNode!==get('.mp-foot'))get('.mp-foot').append(link)
    link.textContent=offline?'Reconnect':conflict?'Keep my pace':'Interrupt connection'
    get('.mp-foot p').textContent=message
  }
  function sync(message){
    state='live'
    guest={...current}
    render(message)
  }
  function role(edit){
    canEdit=edit
    render(state==='pending'?'Approve Maya to share this file.':edit?'Maya can now change the pace.':'Maya can see your edits but cannot change the file.')
  }
  viewer.onclick=()=>role(false)
  editor.onclick=()=>role(true)
  distance.onchange=pace.onchange=event=>{
    alexLine=event.target===pace?3:2
    current.km=Number(distance.value)
    current.pace=Number(pace.value)
    revision++
    if(state==='live')sync('Maya received your edit. Interrupt the connection to try separate drafts.')
    else if(state==='offline')render('Your edit is local. Reconnect to compare drafts.')
    else render(state==='pending'?'Only you can see this edit until you approve Maya.':'Maya’s last copy stays unchanged.')
  }
  function resolve(useGuest){
    if(useGuest){
      current.pace=guest.pace
      revision++
    }
    alexLine=useGuest?2:3
    sync('Both drafts now use '+current.pace+' min/km. Your distance is unchanged.')
    action.focus({preventScroll:true})
  }
  action.onclick=()=>{
    if(state==='pending'){
      sync(canEdit?'Change either value, then interrupt the connection to try offline editing.':'Maya can see your changes. Choose Editor to let her edit.')
      if(!canEdit)editor.focus({preventScroll:true})
    }else if(state==='revoked'){
      state='pending'
      canEdit=false
      render('Maya needs fresh approval to see the current file.')
      viewer.focus({preventScroll:true})
    }else if(state==='conflict')resolve(true)
    else if(canEdit){
      guest.pace=next(paces,guest.pace)
      if(state==='live'){
        current.pace=guest.pace
        alexLine=2
        revision++
        render('Maya changed line 3. Both copies now show the same hiking time.')
      }else render('Maya’s edit stays in her offline draft until you reconnect.')
    }
  }
  link.onclick=()=>{
    if(state==='live'){
      state='offline'
      base={...current}
      current.km=current.km===10?9:current.km+1
      revision++
      alexLine=2
      if(canEdit)guest.pace=next(paces,guest.pace)
      render(canEdit?'You changed distance. Maya changed pace. Reconnect to merge or edit pace to try a conflict.':'You changed distance. Reconnect to update Maya’s read-only copy.')
    }else if(state==='offline'){
      const remoteChanged=guest.pace!==base.pace
      if(remoteChanged&&current.pace!==base.pace&&current.pace!==guest.pace){
        state='conflict'
        render('You both changed line 3. Pick a pace for the shared draft.')
        link.focus({preventScroll:true})
      }else if(remoteChanged&&current.pace!==guest.pace){
        current.pace=guest.pace
        revision++
        alexLine=2
        sync('Merged your distance and Maya’s pace. Both copies now match.')
      }else sync('Reconnected. Your edits are visible to Maya again.')
    }else if(state==='conflict')resolve(false)
  }
  revoke.onclick=()=>{
    state='revoked'
    render('Access revoked. Change a value to check that Maya gets no further updates.')
    action.focus({preventScroll:true})
  }
  render('Maya wants to join. Choose her role, then approve the request.')
}
export default [{
  id:'43',name:'Multiplayer Workspace',
  description:'Try pair programming with a simulated guest. Edit a Swift file, reconnect after an interruption and revoke access.',
  mount
}]
