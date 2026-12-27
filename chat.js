// Only exchange WebRTC setup information through the room service. Messages
// travel directly between the players and exist only in the current DOM.
function matchChat(panel,session){
 const connect=panel.querySelector('#connect-chat')
 const note=panel.querySelector('p')
 const form=panel.querySelector('form')
 const input=form.querySelector('input')
 const log=panel.querySelector('[role=log]')
 let round,peer,channel,timer
 function message(name,text){
  if(typeof text!=='string'||!text.trim()||text.length>300)return
  const row=document.createElement('div')
  const author=document.createElement('b')
  author.textContent=name+'  '
  row.append(author,text)
  log.append(row)
  if(log.childElementCount>100)log.firstChild.remove()
  log.scrollTop=log.scrollHeight
 }
 function disconnect(reason){
  clearTimeout(timer)
  if(peer){
   if(!session.state.outcome&&session.state.id===round&&form.hidden){
    rooms.signal(session,round,null).catch(()=>{})
   }
   const old=peer
   peer=channel=null
   old.close()
  }
  form.hidden=true
  input.value=''
  connect.hidden=false
  connect.disabled=!window.RTCPeerConnection
  note.textContent=connect.disabled?'Chat requires WebRTC.':reason
 }
 function refresh(){
  const state=session.state
  const active=state.chat&&state.white&&state.black&&!state.outcome
  panel.hidden=!active
  if(active&&round===state.id)return
  disconnect('Both players join to chat. A direct connection can reveal your IP address to your opponent.')
  log.replaceChildren()
  round=active?state.id:null
 }
 window.addEventListener('pagehide',()=>{
  disconnect('')
  log.replaceChildren()
 })
 form.onsubmit=event=>{
  event.preventDefault()
  const text=input.value.trim()
  if(!text||channel?.readyState!=='open')return
  try{channel.send(text)}catch{disconnect('Chat disconnected. Join again to retry.');return}
  message('You',text)
  input.value=''
  input.focus()
 }
 connect.onclick=async()=>{
  const {side,white,black,id}=session.state
  const offering=side==='w'
  connect.hidden=true
  note.textContent='Waiting for the other player to join chat…'
  const failed=()=>disconnect('Couldn’t connect. Both players can try joining chat again.')
  let pc
  try{
   const local=['localhost','127.0.0.1'].includes(location.hostname)
   pc=peer=new RTCPeerConnection({iceServers:local?[]:[{urls:'stun:stun.l.google.com:19302'}]})
   const signal={token:chessLeaderboard.newId(),reply:null,sdp:''}
   function listen(data){
    if(pc!==peer||channel||data.label!=='chat')return data.close()
    channel=data
    data.onopen=()=>{
     if(pc!==peer)return
     clearTimeout(timer)
     rooms.signal(session,id,null).catch(()=>{})
     note.textContent='Messages disappear when the match ends or you leave.'
     form.hidden=false
    }
    data.onmessage=event=>{
     if(pc===peer)message(offering?black:white,event.data)
    }
    data.onclose=()=>{if(pc===peer)disconnect('Chat disconnected. Join again to retry.')}
   }
   pc.onconnectionstatechange=()=>{if(pc===peer&&pc.connectionState==='failed')failed()}
   async function describe(){
    await pc.setLocalDescription()
    // Send the complete description, including candidates, in one exchange.
    if(pc.iceGatheringState!=='complete')await new Promise(resolve=>{
     const limit=setTimeout(resolve,2500)
     pc.onicegatheringstatechange=()=>{
      if(pc.iceGatheringState==='complete'){clearTimeout(limit);resolve()}
     }
    })
    signal.sdp=pc.localDescription.sdp
   }
   const deadline=Date.now()+60000
   if(offering){
    listen(pc.createDataChannel('chat'))
    await describe()
   }else pc.ondatachannel=event=>listen(event.channel)
   async function exchange(){
    if(pc!==peer||channel?.readyState==='open')return
    if(Date.now()>deadline)return failed()
    try{
     const {peer:remote}=await rooms.signal(session,id,signal)
     if(pc!==peer||channel?.readyState==='open')return
     if(remote?.sdp&&!pc.remoteDescription&&(!offering||remote.reply===signal.token)){
      await pc.setRemoteDescription({type:offering?'answer':'offer',sdp:remote.sdp})
      if(!offering){
       signal.reply=remote.token
       await describe()
      }
     }
     if(pc===peer)timer=setTimeout(exchange,800)
    }catch{if(pc===peer)failed()}
   }
   exchange()
  }catch{if(!pc||pc===peer)failed()}
 }
 return refresh
}
