// This origin, offline queue and score cache are used exclusively by Holiday Chess.
const chessLeaderboard=(()=>{
 const url=location.pathname.startsWith('/play/')&&location.protocol!=='file:'?location.origin:'https://holiday-chess-scores-3fjng1.divineridge8192.chatgpt.site'
 const cacheKey='holiday-chess.public.v1'
 const prefix='holiday-chess.pending.v1.'
 const pending=new Map()
 let scores=[]
 let notify=null
 let busy=false,again=false
 let status='Connecting…'

 function newId(){
  const bytes=crypto.getRandomValues(new Uint8Array(16))
  return Array.from(bytes,n=>n.toString(16).padStart(2,'0')).join('')
 }
 try{
  const cached=JSON.parse(localStorage.getItem(cacheKey))
  if(Array.isArray(cached))scores=cached
  for(const key of Object.keys(localStorage)){
   if(!key.startsWith(prefix))continue
   const item=JSON.parse(localStorage.getItem(key))
   if(item?.id)pending.set(item.id,item)
  }
 }catch{} // When storage is disabled we can still submit from memory.

 function refresh(message){
  status=message
  notify?.(scores,status)
 }
 async function sync(){
  if(busy){
   again=true
   return
  }
  busy=true
  try{
   for(const [id,item] of pending){
    const response=await fetch(url+'/scores',{
     method:'POST',body:JSON.stringify(item),keepalive:true,
     referrerPolicy:'no-referrer',signal:AbortSignal.timeout(12000)
    })
    const rejected=response.status===400||response.status===413
    if(!rejected&&(!response.ok||!(await response.json()).saved))throw Error()
    pending.delete(id)
    try{localStorage.removeItem(prefix+id)}catch{}
    if(rejected){
     refresh('Invalid result · Game not published')
     return
    }
   }
   const response=await fetch(url+'/scores',{
    cache:'no-store',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(12000)
   })
   if(!response.ok)throw Error()
   const latest=await response.json()
   if(!Array.isArray(latest))throw Error()
   if(!pending.size){
    scores=latest
    try{localStorage.setItem(cacheKey,JSON.stringify(scores))}catch{}
    refresh('Live · All devices')
   }
  }catch{
   refresh(pending.size?'Result pending · Retrying automatically':'Offline · Last known scores')
  }finally{
   busy=false
   if(again){
    again=false
    sync()
   }
  }
 }
 function publish(id,white,black,moves,end){
  const item={id,white,black,moves,end}
  pending.set(id,item)
  try{localStorage.setItem(prefix+id,JSON.stringify(item))}catch{}
  refresh('Saving result…')
  sync()
 }
 function watch(update){
  notify=update
  refresh(status)
  sync()
 }
 window.addEventListener('online',sync)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&(notify||pending.size))sync()})
 setInterval(()=>{if(!document.hidden&&(notify||pending.size))sync()},10000)
 if(pending.size)sync()
 return {url,newId,publish,watch,refresh:sync}
})()
