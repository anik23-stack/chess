// Iterative deepening with alpha-beta pruning. Use chess.js 1.4's internal
// 0x88 moves only in the search copy, avoiding SAN generation at every node.
function computerMove({moves,level},budget=850){
 const game=new ChessRules.Chess()
 for(const san of moves)game.move(san,{strict:true})
 const value={p:100,n:320,b:335,r:500,q:920,k:0}
 const square=i=>'abcdefgh'[i&7]+(8-(i>>4))
 const depth={easy:1,medium:2,hard:5}[level]
 const deadline=performance.now()+budget
 const mate=100000
 let nodes=0
 const timeout=Symbol()
 function evaluate(){
  let score=0
  for(let i=0;i<128;i++){
   if(i&8){i+=7;continue}
   const p=game._board[i]
   if(!p)continue
   const file=i&7,rank=p.color==='w'?7-(i>>4):i>>4
   const center=7-Math.abs(file-3.5)-Math.abs(rank-3.5)
   let bonus=0
   switch(p.type){
    case 'p':bonus=rank*6+center*4+(rank>=5?25*(rank-4):0);break
    case 'n':bonus=center*9;break
    case 'b':bonus=center*5;break
    case 'r':bonus=rank===6?20:0;break
    case 'k':bonus=rank===0&&[2,6].includes(file)?35:-center*5;break
   }
   score+=(p.color==='w'?1:-1)*(value[p.type]+bonus)
  }
  return game.turn()==='w'?score:-score
 }
 const priority=m=>(m.promotion?value[m.promotion]:0)+(m.captured?10*value[m.captured]-value[m.piece]:0)
 function after(move,d,alpha,beta,ply){
  game._makeMove(move)
  game._incPositionCount()
  try{return -search(d,-beta,-alpha,ply)}
  finally{
   game._decPositionCount(game._hash)
   game._undoMove()
  }
 }
 function search(d,alpha,beta,ply){
  if(++nodes%128===0&&performance.now()>deadline)throw timeout
  let legal=game._moves()
  const check=game.inCheck()
  if(!legal.length)return check?-mate+ply:0
  if(game.isThreefoldRepetition()||game.isDrawByFiftyMoves()||game.isInsufficientMaterial())return 0
  if(d<=0){
   if(level!=='hard'||d<=-3)return evaluate()
   // Resolve immediate exchanges and checks before counting material.
   if(!check){
    alpha=Math.max(alpha,evaluate())
    if(alpha>=beta)return alpha
    legal=legal.filter(m=>m.captured||m.promotion)
   }
  }
  legal.sort((a,b)=>priority(b)-priority(a))
  for(const move of legal){
   alpha=Math.max(alpha,after(move,d-1,alpha,beta,ply+1))
   if(alpha>=beta)break
  }
  return alpha
 }
 const candidates=game._moves().map(move=>({move,score:priority(move)+Math.random()}))
 if(!candidates.length)return null
 const sort=()=>candidates.sort((a,b)=>b.score-a.score)
 sort()
 let best=candidates[0].move
 try{
  for(let d=1;d<=depth;d++){
   let alpha=-Infinity
   for(const item of candidates){
    item.score=after(item.move,d-1,alpha,Infinity,1)
    if(level==='easy')item.score+=Math.random()*200
    else alpha=Math.max(alpha,item.score)
   }
   sort()
   best=candidates[0].move
   if(candidates[0].score>=mate-1)break
  }
 }catch(error){if(error!==timeout)throw error}
 return {from:square(best.from),to:square(best.to),promotion:best.promotion}
}
if(typeof importScripts==='function'){
 self.window=self
 importScripts('vendor/chess.js')
 self.onmessage=event=>self.postMessage(computerMove(event.data))
}
