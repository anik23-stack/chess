# Holiday Chess

Open index.html or launch Chess from the adjacent Game Hub folder.
Same device and vs Computer work offline. The online service also serves a copy at
https://holiday-chess-scores-3fjng1.divineridge8192.chatgpt.site/play/. Changes to online features
require updating the separate leaderboard worker and its client.

## Play modes

- **vs Computer** lets you play White, Black or a random colour. Easy varies its choices,
  Medium looks ahead to your reply, and Hard searches deeper with a time limit.
  The AI runs in the browser. Practice games stay out of the public standings.
- **Same device** lets two people take turns on one board.
- **Create room** lets the host choose White, Black or Random. Share the six-character
  code or invite link, or press **QR code** to show a scannable invitation.
  Scanning with a phone camera opens **Join room** with the code filled in.
  Enter a nickname and join to take the remaining seat.

All four modes show a personalised welcome. Use Skip intro to go straight to the board.
Refreshing the board or using Resume room skips the welcome.

Choose no time limit or 1, 3, 5, 10, 15 or 30 minutes per player. The clock starts
after the welcome. Online play waits for the guest to finish or skip the intro, with
a 20-second limit if the guest disconnects during it. Time keeps running
when you leave the tab. A player who runs out of time loses unless the opponent has
only a king or a king and one bishop or knight, in which case the game is drawn.

## Online games

Use the same browser and website to reconnect. The private seat key stays in that browser.
A room expires 24 hours after its last move or other room action.
The server keeps online moves, player names and the result to synchronize the room.
A draw needs acceptance, resignation ends the game immediately, and rematches swap colors.
Online games don't allow undo. Moves usually appear in about two seconds.
The leaderboard records finished games once and doesn't expose room codes or moves.

Chat connects automatically when both players are present. On a phone, tap the
speech bubble beside the invitation or a translucent message preview to reply.
Tap outside the chat to return to the board. WebRTC sends text directly
between the browsers. The server exchanges temporary connection details only.
This may reveal your IP address to your opponent. Some networks block direct connections.
The last 100 messages are visible in the open tab and clear on leaving or game end.
A rematch starts with an empty chat.

## Local rules
White goes first. Select a piece and its destination, drag it, or use arrow keys with Enter
or Space. Escape clears your selection. To castle, move the king two squares toward the rook.

Use the same players, colours, time limit and difficulty to resume an unfinished game.
Undo and Redo are available before the game ends. Against the computer, each step
includes your move and the computer's reply if it has played. Playing a different move
clears Redo. Taking back moves does not refund time. A new game keeps win totals. Checkmate and
resignation award a win. Stalemate, insufficient material, threefold repetition,
the fifty-move rule and agreed draws end the game without a win.
Same-device saves stay in the browser. The public leaderboard at
https://holiday-chess-scores-3fjng1.divineridge8192.chatgpt.site updates every 10 seconds.
Use nicknames. Players who use the same name share a score regardless of case or color.
Guest wins share one Guest entry. Checkmates, resignations and time wins count. Completed
games send the nicknames, moves and ending for validation. The local-play score service stores the two
names, result and game ID, without the move list. Older private totals stay local.
If offline, reopen the same game site or file in the same browser to retry pending results.

Optional same-device intro pictures go in photos/1.jpg through photos/4.jpg.
The bundled chess.js 1.4.0 rules library uses the BSD-2-Clause license in vendor/LICENSE.txt.
The bundled qrcode-generator 1.4.4 uses the MIT license in vendor/qrcode-LICENSE.txt.
Font licenses are included in fonts/. The music, fonts and holiday effects come from the
original Tic Tac Toe project. This copy has no runtime dependency on that folder.
