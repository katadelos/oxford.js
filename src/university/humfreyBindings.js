// The raised cover and its painted neighbours share these cuts in the atlas.
const widths=[[21,19,14,28,18,28],[19,27,26,17,21,18],[28,19,28,31,22],
  [13,18,15,15,18,17,16,16],[32,24,24,24,24],[18,22,19,23,17,29],
  [22,21,22,15,23,25],[15,15,15,15,14,18,22,14]]
export const strip=t=>widths[(t*5+Math.floor(t/8))%8]
export const binding=(t,j)=>t*13+(t%5===2&&j<4?0:j*7)
export const bookHeight=mark=>99+((mark*13+mark*mark)%23)
