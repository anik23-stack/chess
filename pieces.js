// Original pieces drawn in a shared 100-unit square. All artwork is local.
const pieceNames={k:'king',q:'queen',r:'rook',b:'bishop',n:'knight',p:'pawn'}
const shapes={
 k:`<path d="M50 7v24M39 16h22" fill="none" stroke-width="9"/>
    <path d="M30 72C22 57 5 38 22 31q12-5 22 5L50 24l6 12q10-10 22-5c17 7 0 26-8 41Z"/>
    <path class="detail" d="M32 57q18-7 36 0M50 37v14"/>`,
 q:`<path d="M28 70 14 27l20 15 2-24 14 21 14-21 2 24 20-15-14 43Z"/>
    <circle cx="14" cy="26" r="6"/><circle cx="36" cy="18" r="6"/>
    <circle cx="64" cy="18" r="6"/><circle cx="86" cy="26" r="6"/>
    <path class="detail" d="M32 56q18-7 36 0"/>`,
 b:`<circle cx="50" cy="14" r="7"/>
    <path d="M31 73q10-10 7-17C14 43 37 28 50 16c13 12 36 27 12 40q-3 7 7 17Z"/>
    <path class="detail" d="M58 29 45 43M38 56h24" stroke-width="6"/>`,
 r:`<path d="M21 18h13v10h10V18h12v10h10V18h13v24l-9 7 4 24H26l4-24-9-7Z"/>
    <path class="detail" d="M23 42h54M32 51h36"/>`,
 n:`<path d="M23 74q4-13 17-20l5-12-19 13q-6 3-12-8l15-21 9-4-1-13 13 9C72 17 86 42 76 74Z"/>
    <path class="detail" d="M54 26q20 9 14 35M22 45l2-2"/>
    <circle cx="39" cy="31" r="3.4" class="eye"/>`,
 p:`<path d="M31 74c0-13 11-20 10-28a16 16 0 1 1 18 0c-1 8 10 15 10 28Z"/>
    <path class="detail" d="M39 51h22"/>`
}
function pieceArt(color,type){
 const base=type==='p'?'M28 72h44l5 12v4H23v-4Z':'M25 70h50l7 14v4H18v-4Z'
 return `<g class="piece ${color}" stroke-linejoin="round" stroke-linecap="round" stroke-width="4">
   ${shapes[type]}<path d="${base}"/><path class="detail" d="M32 79h36"/></g>`
}
function pieceIcon(color,type){
 return `<svg viewBox="0 0 100 100" aria-hidden="true">${pieceArt(color,type)}</svg>`
}
document.querySelector('.symbols defs').insertAdjacentHTML('beforeend',`
 <linearGradient id="ivory" x1="0" y1="0" x2=".3" y2="1">
  <stop stop-color="#fff"/><stop offset=".77" stop-color="#fff1d7"/><stop offset="1" stop-color="#e8b77f"/>
 </linearGradient>
 <linearGradient id="onyx" x1="0" y1="0" x2=".5" y2="1">
  <stop stop-color="#454576"/><stop offset=".68" stop-color="#19182e"/><stop offset="1" stop-color="#0e0e23"/>
 </linearGradient>`)
