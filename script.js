// Keep sibling projects connected even when opened directly from disk.
function hubButton(){
 const template=document.createElement('template')
 template.innerHTML=`<a class="hub-link" href="https://anik23-stack.github.io/game-hub/"><svg viewBox="0 0 32 26" width="24" height="21" aria-hidden="true"><path fill="currentColor" d="M9 4h14q5 0 7 11l1 5q0 6-6 3l-5-5h-8l-5 5q-6 3-6-3l1-5Q4 4 9 4Z"/><path stroke="#151b38" stroke-width="2.4" stroke-linecap="round" d="M7 11h6m-3-3v6m11-1h.1m3.2-4h.1"/></svg>Back to Game Hub</a>`
 const link=template.content.firstElementChild
 if(location.protocol==='file:')link.href='../Game%20Hub/index.html'
 return link
}
document.querySelector('.welcome-card')?.append(hubButton())

// Keep a separate board for each pair of players and shared win totals.
const profileKey='holiday-chess.profile.v1'
const gamesKey='holiday-chess.games.v1'
const playerKey=name=>name.trim().normalize().toLowerCase()
function readSave(key,fallback){
 try{return JSON.parse(localStorage.getItem(key)) || fallback}
 catch{return fallback}
}
function save(key,value){
 try{
  localStorage.setItem(key,JSON.stringify(value))
  return true
 }catch{return false}
}
function readProfile(){
 return readSave(profileKey,{white:'',black:'',muted:false})
}
function saveProfile(white,black,muted){
 return save(profileKey,{white,black,muted})
}

function openGame(white,black,soundOn,fromWelcome=false,session=null,settings={}){
 const level=!session&&Object.hasOwn(matchSettings.levels,settings.level)?settings.level:null
 const human=level?matchSettings.resolveSide(settings.side):null
 const minutes=session?.state.minutes||(!session&&Object.hasOwn(matchSettings.times,settings.minutes)?Number(settings.minutes):0)
 let clock=session?.state.clock||matchSettings.clock(minutes,session?null:Date.now())
 let redoStack=[]
 let thinking=null,computerTimer
 const root=document.querySelector('#game')
 const music=document.querySelector('#music')
 const normalVolume=.15
 const victorySeconds=4
 const fanfare=new Audio('victory.mp3')
 fanfare.volume=.5
 music.volume=normalVolume
 root.innerHTML=`
  <div class="sky" aria-hidden="true">
   <div class="snow"></div>
   <svg><use href="#bell"/></svg><svg><use href="#ring"/></svg>
   <svg><use href="#gift"/></svg><svg><use href="#bauble"/></svg>
  </div>
  <nav><a class="home" href="index.html"><span>←</span> Back to welcome</a>
   <button id="sound" type="button"></button>
  </nav>
  <h1>${pieceIcon('w','n')}<span class="shine">Chess</span>${pieceIcon('b','k')}</h1>
  <div class="panels">
   <div class="play panel">
    <div id="room-bar" hidden>
     <div class="invite-controls">
      <button id="copy-code" class="minor" title="Copy room code"></button>
      <button id="invite" class="minor" aria-label="Copy invite link"><span>Copy</span> invite link</button>
      <button id="show-qr" class="minor" aria-label="Show room QR code" title="Show room QR code" aria-haspopup="dialog">
       <svg viewBox="0 0 20 20" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" d="M2 2h6v6H2zM12 2h6v6h-6zM2 12h6v6H2zM11 12h3v3h4v4M11 18h3M17 12h2"/></svg>
       <span>QR code</span>
      </button>
      <button id="toggle-chat" class="minor" aria-label="Messages" aria-expanded="false" aria-controls="chat" hidden>
       <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" d="M7 18 3 21V8a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v6a4 4 0 0 1-4 4ZM8 9h8m-8 4h5"/></svg>
       <span>Chat</span>
      </button>
     </div>
     <button id="chat-preview" aria-label="Read new message" hidden></button>
     <div id="connection" role="status"></div>
     <div id="proposal" hidden><span></span><button id="accept">Accept</button><button id="decline">Decline</button></div>
    </div>
    <div id="status" role="status"></div>
    <div id="clocks" hidden>
     <div data-side="w">White <strong></strong></div>
     <span></span>
     <div data-side="b">Black <strong></strong></div>
    </div>
    <section id="board" aria-label="Chessboard"></section>
    <div class="actions">
     <button id="undo" class="minor">Undo</button>
     <button id="redo" class="minor">Redo</button>
     <button id="reset">New Game</button>
     <button id="flip" class="minor">Flip board</button>
    </div>
   </div>
   <div class="sidebar">
    <div class="panel record">
     <div class="players">
      <div id="white"><i></i><b></b></div>
      <div id="black"><i></i><b></b></div>
     </div>
     <div class="moves-label">Moves</div>
     <div id="history" tabindex="0" aria-label="Move history"></div>
     <div class="options">
      <button id="draw" class="minor">Agree to draw</button>
      <button id="resign" class="minor">Resign</button>
     </div>
    </div>
    <div class="panel" id="chat" hidden>
     <div class="chat-heading">
      <h2>Match chat</h2>
      <p role="status"></p>
      <button id="close-chat" aria-label="Close messages">×</button>
     </div>
     <div role="log" tabindex="0" aria-label="Match messages"></div>
     <form autocomplete="off">
      <input aria-label="Message" placeholder="Message…" maxlength="300" autocomplete="off" required>
      <button type="submit">Send</button>
     </form>
    </div>
   <aside class="panel" id="leaderboard" aria-labelledby="rank-title">
    <svg class="trophy" viewBox="0 0 120 110" aria-hidden="true">
     <path d="M34 21H11q0 40 35 40m40-40h23q0 40-35 40" fill="none" stroke="url(#gold)" stroke-width="7" stroke-linejoin="round"/>
     <path d="M28 12h64q-2 51-27 57v12q1 6 15 9H40q14-3 15-9V69Q30 63 28 12Z" fill="url(#gold)"/>
     <rect x="23" y="8" width="74" height="8" rx="4" fill="#ffedab"/>
     <path fill="#b16326" d="M60 22l5 11 12 1-9 9 2 12-10-6-11 6 2-12-9-9 13-1Z"/>
     <rect x="33" y="89" width="54" height="10" rx="4" fill="url(#gold)"/>
    </svg>
    <h2 id="rank-title" class="shine">Leaderboard</h2>
    <div class="legend"><span>Rank</span><span>Player</span><span>Wins</span></div>
    <ol aria-live="polite"></ol>
    <p class="saved" role="status"></p>
    <a class="public-link" href="${chessLeaderboard.url}" target="_blank" rel="noopener noreferrer">View public chess leaderboard</a>
   </aside>
   </div>
  </div>
  <dialog aria-labelledby="question">
   <h3 id="question"></h3>
   <div id="choices"></div>
   <button class="minor" id="cancel">Cancel</button>
  </dialog>
  <dialog id="qr-dialog" aria-labelledby="qr-title">
   <h3 id="qr-title">Scan to join</h3>
   <img alt="QR code for this chess room">
   <p>Scan with your phone camera or enter room code <b></b>.</p>
   <form method="dialog"><button class="minor">Close</button></form>
  </dialog>
  <div class="victory" hidden aria-hidden="true"><div class="winner"></div><strong class="shine">You WON</strong></div>`
 root.querySelector('.home').after(hubButton())
 const board=root.querySelector('section')
 const status=root.querySelector('#status')
 const leaderboard=root.querySelector('aside')
 const results=leaderboard.querySelector('ol')
 const victory=root.querySelector('.victory')
 const sound=root.querySelector('#sound')
 const saved=root.querySelector('.saved')
 addSparkles(root.querySelector('.sky'),24)
 addSparkles(victory,22)
 victory.style.setProperty('--duration',victorySeconds+'s')
 const names={w:white||'White',b:black||'Guest'}
 const ids={w:white?'player:'+playerKey(white):'white',b:black?'player:'+playerKey(black):'guest'}
 if(level){
  names[human]=white||'You'
  names[human==='w'?'b':'w']='Computer · '+matchSettings.levels[level]
 }
 const match=JSON.stringify(level?['computer',ids.w,level,human,minutes]:minutes?[ids.w,ids.b,minutes]:[ids.w,ids.b])
 const data=readSave(gamesKey,{games:{},scores:[]})
 // Existing device-only totals stay private. Only new results enter the shared standings.
 let gameId=chessLeaderboard.newId()
 let lastWinner=null
 let localSaved=true
 let syncStatus='Connecting…'
 let snapshot=''
 const game=new ChessRules.Chess()
 let history=[]
 let flipped=(session?.state.side||human)==='b'
 let outcome=null
 const previous=!session && data.games[match]
 if(previous && !(fromWelcome && previous.outcome)){
  try{
   for(const move of previous.moves)history.push(game.move(move))
   flipped=previous.flipped
   redoStack=previous.redoStack||[]
   if(minutes&&previous.clock){
    clock=previous.clock
    // Charge time away from a saved game, but exclude the welcome itself.
    if(fromWelcome&&clock.since!==null)clock.since=Math.min(Date.now(),clock.since+(settings.introDuration||0))
   }
   outcome=previous.outcome
   if(previous.gameId)gameId=previous.gameId
  }catch{
   game.reset()
   history=[]
  }
 }
 function persist(){
  if(session){
   saveProfile(names[session.state.side],readProfile().black,!soundOn)
   return
  }
  data.games[match]={gameId,moves:history.map(move=>move.san),flipped,outcome,redoStack,clock}
  localSaved=save(gamesKey,data) && saveProfile(white,level?readProfile().black:black,!soundOn)
  updateStatus()
 }
 function updateStatus(){
  saved.textContent=syncStatus+(localSaved?'':' · Local game not saved')
 }
 function showScores(scores,message){
  syncStatus=message
  updateStatus()
  const next=JSON.stringify(scores)
  results.dataset.empty=scores.length?'':message.startsWith('Live')?'Finish a chess game to see the first scores here.':'No public scores loaded yet.'
  if(next===snapshot)return
  snapshot=next
  results.replaceChildren()
  scores.forEach(({name,wins,id},i)=>{
   const row=document.createElement('li')
   row.style.setProperty('--delay',Math.min(i,6)*65+'ms')
   for(const value of [i+1,name,wins]){
    const field=document.createElement('span')
    field.textContent=value
    row.append(field)
   }
   if(id===lastWinner)row.className='scored'
   results.append(row)
  })
  lastWinner=null
 }
 leaderboard.addEventListener('pointermove',event=>{
  const rect=leaderboard.getBoundingClientRect()
  leaderboard.style.setProperty('--x',event.clientX-rect.left+'px')
  leaderboard.style.setProperty('--y',event.clientY-rect.top+'px')
 })

 let audio
 function tone(hz,delay=0,length=.24){
  if(!soundOn || !window.AudioContext)return
  try{
   audio??=new AudioContext()
   if(audio.state==='suspended')audio.resume()
   const t=audio.currentTime+delay
   const osc=audio.createOscillator()
   const level=audio.createGain()
   osc.frequency.value=hz
   level.gain.setValueAtTime(.0001,t)
   level.gain.exponentialRampToValueAtTime(.085,t+.012)
   level.gain.exponentialRampToValueAtTime(.0001,t+length)
   osc.connect(level).connect(audio.destination)
   osc.start(t)
   osc.stop(t+length+.02)
  }catch{} // A device without audio can still play.
 }
 function updateSound(){
  sound.setAttribute('aria-pressed',String(soundOn))
  sound.textContent=soundOn?'♪ Sound on':'♪ Sound off'
 }
 sound.onclick=()=>{
  soundOn=!soundOn
  if(soundOn){
   music.play().catch(()=>{})
   tone(660)
  }else{
   music.pause()
   fanfare.pause()
   audio?.close()
   audio=null
  }
  updateSound()
  persist()
 }
 let hideVictory,volumeFrame
 function fadeMusic(target,ms){
  cancelAnimationFrame(volumeFrame)
  const from=music.volume
  const start=performance.now()
  function adjust(now){
   const progress=Math.max(0,Math.min(1,(now-start)/ms))
   music.volume=from+(target-from)*progress
   if(progress<1)volumeFrame=requestAnimationFrame(adjust)
  }
  volumeFrame=requestAnimationFrame(adjust)
 }
 function endVictory(){
  clearTimeout(hideVictory)
  victory.hidden=true
  fanfare.pause()
  fanfare.currentTime=0
  fadeMusic(normalVolume,600)
 }
 function celebrate(side){
  victory.querySelector('.winner').textContent=names[side]
  victory.querySelector('strong').textContent=(session||level)&&side!==(session?.state.side||human)?'Wins!':'You WON'
  victory.hidden=false
  shower('snow',victorySeconds)
  if(soundOn){
   fadeMusic(.04,150)
   fanfare.play().catch(()=>fadeMusic(normalVolume,400))
  }
  hideVictory=setTimeout(endVictory,victorySeconds*1000)
 }

 const dialog=root.querySelector('dialog')
 const choices=root.querySelector('#choices')
 const flip=root.querySelector('#flip')
 const undo=root.querySelector('#undo')
 const redo=root.querySelector('#redo')
 const clocks=root.querySelector('#clocks')
 const displays={w:clocks.querySelector('[data-side=w]'),b:clocks.querySelector('[data-side=b]')}
 const resign=root.querySelector('#resign')
 const draw=root.querySelector('#draw')
 const log=root.querySelector('#history')
 const players={w:root.querySelector('#white'),b:root.querySelector('#black')}
 const opposite=color=>color==='w'?'b':'w'
 const colorName=color=>color==='w'?'White':'Black'
 const squares=ChessRules.SQUARES
 const cells=new Map()
 let selected=null
 let options=[]
 let focused=flipped?'e7':'e2'
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 function ask(question,buttons){
  root.querySelector('#question').textContent=question
  choices.replaceChildren()
  for(const [text,action,art] of buttons){
   const button=document.createElement('button')
   if(art)button.innerHTML=art
   button.append(text)
   button.onclick=()=>{
    dialog.close()
    action()
   }
   choices.append(button)
  }
  dialog.showModal()
 }
 root.querySelector('#cancel').onclick=()=>dialog.close()
 function stopComputer(){
  clearTimeout(computerTimer)
  thinking?.terminate()
  thinking=null
 }
 function requestComputer(){
  stopComputer()
  if(!level||outcome||human===game.turn())return
  const position={moves:history.map(m=>m.san),level}
  const respond=move=>{
   if(outcome||game.turn()===human||!move)return
   play(move)
  }
  computerTimer=setTimeout(()=>{
   const fallback=()=>respond(computerMove(position,400))
   if(location.protocol==='file:'||!window.Worker)return fallback()
   try{
    const worker=thinking=new Worker('computer.js')
    worker.onmessage=event=>{if(worker===thinking)respond(event.data)}
    worker.onerror=event=>{
     event.preventDefault()
     if(worker===thinking){stopComputer();fallback()}
    }
    worker.postMessage(position)
   }catch{fallback()}
  },400)
 }
 function showClock(){
  clocks.hidden=!clock
  if(!clock)return
  const now=Date.now()+(session?.state.offset||0)
  const active=clock.since!==null&&!outcome
  for(const side of ['w','b']){
   const running=active&&game.turn()===side
   const left=running?matchSettings.remaining(clock,side,now):clock[side]
   const display=displays[side]
   const seconds=Math.ceil(left/1000)
   const label=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
   const time=display.querySelector('strong')
   if(time.textContent!==label)time.textContent=label
   display.classList.toggle('running',running)
   display.classList.toggle('urgent',left<=30000)
   if(running&&left===0&&!session){settleClock();return}
  }
 }
 // Charge elapsed time before changing turns. Takebacks never refund time.
 function settleClock(){
  if(outcome)return false
  if(!clock||session)return true
  const now=Date.now(),side=game.turn()
  clock[side]=matchSettings.remaining(clock,side,now)
  clock.since=now
  if(clock[side]>0)return true
  const result=matchSettings.timeout(game)
  finish(result.winner,result.reason)
  update()
  return false
 }
 function finish(winner,reason){
  if(clock)clock.since=null
  if(dialog.open)dialog.close()
  outcome={winner,reason}
  const end=!winner?'draw':reason==='Resignation'?'resign':reason==='Time expired'?'timeout':'mate'
  if(!level)chessLeaderboard.publish(gameId,white,black,history.map(move=>move.lan),end)
  if(winner){
   lastWinner=ids[winner]
   celebrate(winner)
  }else{
   tone(330,.12)
   tone(294,.25)
  }
 }
 function detectEnd(){
  if(game.isCheckmate())finish(opposite(game.turn()),'Checkmate')
  else if(game.isStalemate())finish(null,'Stalemate')
  else if(game.isInsufficientMaterial())finish(null,'Insufficient material')
  else if(game.isThreefoldRepetition())finish(null,'Threefold repetition')
  else if(game.isDrawByFiftyMoves())finish(null,'Fifty-move rule')
 }
 function positionPiece(from,to){
  if(reduced.matches)return
  const piece=cells.get(to).querySelector('svg')
  if(!piece)return
  const a=cells.get(from).getBoundingClientRect()
  const b=cells.get(to).getBoundingClientRect()
  const dx=a.x-b.x,dy=a.y-b.y
  piece.animate([
   {transform:`translate(${dx}px,${dy}px)`},
   {transform:`translate(${dx*.5}px,${dy*.5}px) scale(1.12)`},
   {transform:'translate(0,0)'}
  ],{duration:240,easing:'ease-out'})
 }
 function play(move){
  if(session){
   if(soundOn && music.paused)music.play().catch(()=>{})
   if(canMove())send('move',move.lan)
   return
  }
  if(soundOn && music.paused)music.play().catch(()=>{})
  if(!settleClock())return
  redoStack=[]
  const played=game.move({from:move.from,to:move.to,promotion:move.promotion})
  history.push(played)
  tone(played.captured?294:played.color==='w'?523:392)
  if(game.inCheck())tone(784,.13)
  focused=played.to
  detectEnd()
  update()
  positionPiece(played.from,played.to)
  if(played.isKingsideCastle())positionPiece('h'+played.to[1],'f'+played.to[1])
  if(played.isQueensideCastle())positionPiece('a'+played.to[1],'d'+played.to[1])
 }
 function select(square){
  selected=square
  options=selected?game.moves({square,verbose:true}):[]
  paint()
 }
 function choose(square){
  if(!canMove()||dialog.open)return
  const moves=options.filter(m=>m.to===square)
  if(moves.length>1){
   ask('Promote your pawn',moves.reverse().map(move=>[
    pieceNames[move.promotion],()=>play(move),pieceIcon(move.color,move.promotion)
   ]))
  }else if(moves.length)play(moves[0])
  else select(square!==selected && game.get(square)?.color===game.turn()?square:null)
 }

 // Use one roving tab stop so keyboard players can navigate the board with arrows.
 function keyMove(event,square){
  if(event.key==='Escape'){select(null);return}
  const step={ArrowUp:-8,ArrowDown:8,ArrowLeft:-1,ArrowRight:1}[event.key]
  if(!step)return
  event.preventDefault()
  const i=squares.indexOf(square)
  const next=i+(flipped?-step:step)
  if(!squares[next] || (Math.abs(step)===1 && Math.floor(i/8)!==Math.floor(next/8)))return
  cells.get(squares[next]).focus({preventScroll:true})
 }
 for(const square of squares){
  const cell=document.createElement('button')
  cell.dataset.square=square
  cell.onfocus=()=>{
   cells.get(focused).tabIndex=-1
   focused=square
   cell.tabIndex=0
  }
  cell.onkeydown=event=>keyMove(event,square)
  cell.onclick=()=>choose(square)
  cells.set(square,cell)
 }
 function orderBoard(){
  const order=flipped?[...squares].reverse():squares
  order.forEach((sq,i)=>{
   const cell=cells.get(sq)
   cell.dataset.rank=i%8===0?sq[1]:''
   cell.dataset.file=i>=56?sq[0]:''
   board.append(cell)
  })
 }
 let drag=null
 board.addEventListener('pointerdown',event=>{
  const square=event.target.closest('button')?.dataset.square
  if(!canMove()||!square||!event.isPrimary||event.button!==0||game.get(square)?.color!==game.turn())return
  drag={square,x:event.clientX,y:event.clientY,id:event.pointerId,active:false}
 })
 board.addEventListener('pointermove',event=>{
  if(!drag||drag.id!==event.pointerId)return
  const dx=event.clientX-drag.x,dy=event.clientY-drag.y
  if(!drag.active){
   if(Math.hypot(dx,dy)<6)return
   drag.active=true
   board.setPointerCapture(event.pointerId)
   select(drag.square)
  }
  const cell=cells.get(drag.square)
  cell.classList.add('moving')
  cell.querySelector('svg').style.transform=`translate(${dx}px,${dy}px) scale(1.15)`
 })
 function endDrag(event){
  if(!drag||drag.id!==event.pointerId)return
  const {square,active}=drag
  drag=null
  if(!active)return
  const cell=cells.get(square)
  cell.classList.remove('moving')
  cell.querySelector('svg').style.transform=''
  const target=document.elementFromPoint(event.clientX,event.clientY)?.closest('#board button')
  if(event.type==='pointerup'&&target&&options.some(m=>m.to===target.dataset.square))choose(target.dataset.square)
  else select(null)
 }
 board.addEventListener('pointerup',endDrag)
 board.addEventListener('pointercancel',endDrag)
 board.addEventListener('lostpointercapture',endDrag)
 window.addEventListener('pointerup',()=>{drag=null})

 function paint(){
  const last=history.at(-1)
  const check=game.inCheck()
  squares.forEach((square,i)=>{
   const cell=cells.get(square)
   const piece=game.get(square)
   const target=options.find(move=>move.to===square)
   const type=piece?piece.color+piece.type:''
   if(cell.dataset.type!==type){
    cell.innerHTML=piece?pieceIcon(piece.color,piece.type):''
    cell.dataset.type=type
   }
   const light=(Math.floor(i/8)+i%8)%2===0
   cell.className=light?'light':'dark'
   if(square===last?.from||square===last?.to)cell.classList.add('last')
   if(square===selected)cell.classList.add('selected')
   if(target)cell.classList.add(target.captured?'capture':'legal')
   if(check&&piece?.type==='k'&&piece.color===game.turn())cell.classList.add('checked')
   cell.tabIndex=square===focused?0:-1
   const label=piece?colorName(piece.color)+' '+pieceNames[piece.type]:'empty'
   cell.setAttribute('aria-label',square+', '+label+(target?', legal destination':''))
   cell.setAttribute('aria-pressed',String(selected===square))
   cell.setAttribute('aria-disabled',String(Boolean(!canMove()||(!target&&piece?.color!==game.turn()))))
  })
 }
 function update(){
  select(null)
  const side=game.turn()
  if(outcome){
   const result=outcome.winner?names[outcome.winner]+' wins':'Draw'
   status.textContent=result+' · '+outcome.reason
  }else{
   const turn=!level?names[side]+'’s turn':human===side?'Your turn':names[side]+' is thinking…'
   status.textContent=turn+' · '+colorName(side)+(game.inCheck()?' in check':'')
  }
  status.classList.toggle('alert',game.inCheck())
  for(const color of ['w','b']){
   const player=players[color]
   player.querySelector('b').textContent=level&&color!==human?'AI · '+matchSettings.levels[level]:names[color]
   player.title=colorName(color)+' · '+names[color]
   player.classList.toggle('current',!outcome&&color===side)
  }
  undo.disabled=Boolean(outcome||!history.length||(level&&!history.some(m=>m.color===human)))
  redo.disabled=Boolean(outcome||!redoStack.length)
  draw.hidden=Boolean(level)
  draw.disabled=resign.disabled=Boolean(outcome)
  log.replaceChildren()
  if(!history.length&&!outcome)log.textContent='Select a piece to see its legal moves.'
  history.forEach((move,i)=>{
   if(i%2===0){
    const number=document.createElement('span')
    number.textContent=i/2+1+'.'
    log.append(number)
   }
   const san=document.createElement('b')
   san.textContent=move.san
   log.append(san)
  })
  log.scrollTop=log.scrollHeight
  if(session)roomControls()
  else requestComputer()
  persist()
  showClock()
 }
 flip.onclick=()=>{
  flipped=!flipped
  orderBoard()
  paint()
  persist()
 }
 undo.onclick=()=>{
  if(session||undo.disabled||!settleClock())return
  const group=[]
  let last
  do{
   last=game.undo()
   history.pop()
   group.unshift(last.san)
  }while(level&&last.color!==human&&history.length)
  redoStack.push(group)
  focused=last.from
  update()
  positionPiece(last.to,last.from)
 }
 redo.onclick=()=>{
  if(session||redo.disabled||!settleClock())return
  for(const san of redoStack.pop())history.push(game.move(san,{strict:true}))
  const last=history.at(-1)
  focused=last.to
  update()
  positionPiece(last.from,last.to)
 }
 resign.onclick=()=>ask(names[human||game.turn()]+', resign this game?',[
  ['Resign',()=>{if(settleClock()){finish(opposite(human||game.turn()),'Resignation');update()}}]
 ])
 draw.onclick=()=>ask('Do both players agree to a draw?',[
  ['Agree to draw',()=>{if(settleClock()){finish(null,'By agreement');update()}}]
 ])
 function restart(){
  endVictory()
  stopShower?.()
  history=[]
  redoStack=[]
  clock=matchSettings.clock(minutes,Date.now())
  gameId=chessLeaderboard.newId()
  outcome=null
  game.reset()
  focused='e2'
  tone(440)
  update()
 }
 root.querySelector('#reset').onclick=()=>{
  if(!outcome&&history.length)ask('Replace this unfinished game?',[['New Game',restart]])
  else restart()
 }
 let refreshChat,send,blocked=false,connectionMessage='',copyMessage='',copyTimer
 const connection=root.querySelector('#connection')
 const proposal=root.querySelector('#proposal')
 const reset=root.querySelector('#reset')
 function canMove(){
  return !outcome&&(!level||game.turn()===human)&&
   (!session||(!blocked&&!session.state.welcoming&&session.state.white&&session.state.black&&session.state.side===game.turn()))
 }
 function roomControls(){
  const state=session.state
  const mine=state.side
  const waiting=!state.white||!state.black
  const request=outcome?state.rematch:state.offer
  const incoming=request&&request!==mine
  const identity='You play '+colorName(mine)
  connection.textContent=copyMessage||connectionMessage||(!session.remembered?'Keep this tab open to retain your seat.':identity+(waiting?' · Share the code above':' · Connected'))
  connection.classList.toggle('warning',blocked)
  if(waiting)status.textContent='Waiting for a friend to join…'
  else if(state.welcoming)status.textContent=state.welcoming===mine?'Starting game…':'Your friend is watching the welcome…'
  else if(!outcome){
   status.textContent=(mine===game.turn()?'Your turn':names[game.turn()]+'’s turn')+
    ' · '+colorName(game.turn())+(game.inCheck()?' in check':'')
  }
  proposal.hidden=!incoming
  proposal.querySelector('span').textContent=outcome?'Rematch?':'Draw offered'
  root.querySelector('#accept').disabled=root.querySelector('#decline').disabled=blocked
  undo.hidden=redo.hidden=true
  draw.hidden=resign.hidden=!!outcome||waiting||!!state.welcoming
  draw.textContent=state.offer===mine?'Cancel draw offer':'Offer draw'
  draw.disabled=blocked||!!incoming
  resign.textContent='Resign'
  resign.disabled=blocked
  reset.hidden=!outcome
  reset.disabled=blocked||!!incoming
  reset.textContent=state.rematch===mine?'Cancel request':'Rematch'
 }
 function applyRoom(state,before){
  const swapped=before&&state.id!==before.id
  const newMove=before&&!swapped&&state.moves.length>history.length
  if(dialog.open && (swapped||state.outcome||newMove))dialog.close()
  if(drag){
   const source=cells.get(drag.square).querySelector('svg')
   if(source)source.style.transform=''
   drag=null
  }
  if(swapped){
   endVictory()
   flipped=state.side==='b'
   orderBoard()
   game.reset()
   history=[]
   shower('confetti')
  }
  clock=state.clock
  refreshChat()
  names.w=state.white||'Waiting…'
  names.b=state.black||'Waiting…'
  ids.w='player:'+playerKey(names.w)
  ids.b='player:'+playerKey(names.b)
  for(const san of state.moves.slice(history.length))history.push(game.move(san,{strict:true}))
  outcome=state.outcome
  if(newMove)focused=history.at(-1).to
  update()
  if(newMove){
   const move=history.at(-1)
   tone(move.captured?294:move.color==='w'?523:392)
   if(game.inCheck())tone(784,.13)
   positionPiece(move.from,move.to)
   if(move.isKingsideCastle())positionPiece('h'+move.to[1],'f'+move.to[1])
   if(move.isQueensideCastle())positionPiece('a'+move.to[1],'d'+move.to[1])
  }
  if(before&&(!before.white||!before.black)&&state.white&&state.black)root.querySelector('#qr-dialog').close()
  if(before&&(!before.white||!before.black||before.welcoming)&&state.white&&state.black&&!state.welcoming){
   tone(660)
   shower('confetti')
  }
  if(before&&!before.outcome&&outcome){
   if(outcome.winner){
    lastWinner=ids[outcome.winner]
    celebrate(outcome.winner)
   }else tone(330)
   chessLeaderboard.refresh()
  }
 }
 function startRoom(){
  const code=session.state.code
  root.querySelector('#room-bar').hidden=false
  root.classList.add('online')
  const copy=root.querySelector('#copy-code')
  copy.textContent=code+' ⧉'
  const copyValue=async(value,label)=>{
   try{
    await navigator.clipboard.writeText(value)
    copyMessage=label+' copied'
    roomControls()
    clearTimeout(copyTimer)
    copyTimer=setTimeout(()=>{copyMessage='';roomControls()},2000)
   }catch{window.prompt('Copy '+label.toLowerCase(),value)}
  }
  copy.onclick=()=>copyValue(code,'Room code')
  const invitation=rooms.invite(code)
  root.querySelector('#invite').onclick=()=>copyValue(invitation,'Invitation')
  const qrDialog=root.querySelector('#qr-dialog')
  root.querySelector('#show-qr').onclick=()=>{
   const image=qrDialog.querySelector('img')
   if(!image.hasAttribute('src')){
    const qr=qrcode(0,'M')
    qr.addData(invitation)
    qr.make()
    image.src=qr.createDataURL(8,32)
    qrDialog.querySelector('b').textContent=code
   }
   qrDialog.showModal()
  }
  qrDialog.onclick=event=>{if(event.target===qrDialog)qrDialog.close()}
  draw.onclick=()=>send(session.state.offer?'decline':'offer')
  resign.onclick=()=>ask('Resign this game?',[['Resign',()=>send('resign')]])
  root.querySelector('#accept').onclick=()=>send(outcome?'rematch':'accept')
  root.querySelector('#decline').onclick=()=>send(outcome?'reject':'decline')
  reset.onclick=()=>send('rematch')
  refreshChat=matchChat(root.querySelector('#chat'),session)
  applyRoom(session.state)
  send=rooms.connect(session,applyRoom,(message,lock)=>{
   const changed=blocked!==lock
   blocked=lock
   connectionMessage=message
   if(changed)select(null)
   roomControls()
  })
 }
 orderBoard()
 updateSound()
 chessLeaderboard.watch(showScores)
 if(minutes){
  clocks.querySelector('span').textContent=matchSettings.times[minutes]
  setInterval(showClock,200)
 }
 if(session)startRoom()
 else update()
}

if(document.querySelector('#game')){
 const query=new URLSearchParams(location.search)
 const last=readProfile()
 const white=query.get('player')?.trim().slice(0,32)??last.white
 const black=query.has('player')?(query.get('opponent')||'').trim().slice(0,32):last.black
 openGame(white,black,!last.muted,false,null,Object.fromEntries(query))
}
