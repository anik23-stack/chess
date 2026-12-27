// Shared by the browser and room worker. Timestamps are milliseconds.
const matchSettings=(()=>{
 const levels={easy:'Easy',medium:'Medium',hard:'Hard'}
 const times={0:'No time limit',1:'1 min · Bullet',3:'3 min · Blitz',5:'5 min · Bullet',10:'10 min · Rapid',15:'15 min · Rapid',30:'30 min · Rapid'}
 function resolveSide(color){
  if(color==='random')return Math.random()<.5?'w':'b'
  return color==='b'?'b':'w'
 }
 function clock(minutes,now){
  return minutes?{w:minutes*60000,b:minutes*60000,since:now}:null
 }
 function remaining(clock,side,now){
  return Math.max(0,clock[side]-(clock.since===null?0:Math.max(0,now-clock.since)))
 }
 function timeout(game){
  const winner=game.turn()==='w'?'b':'w'
  const pieces=game.board().flat().filter(p=>p&&p.color===winner&&p.type!=='k')
  if(!pieces.length||pieces.length===1&&['b','n'].includes(pieces[0].type)){
   return {winner:null,reason:'Time expired · Insufficient material'}
  }
  return {winner,reason:'Time expired'}
 }
 return {levels,times,resolveSide,clock,remaining,timeout}
})()
