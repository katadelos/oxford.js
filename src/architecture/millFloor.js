import {stockSection,stockLoft} from './geometry/stock.js'
import {material} from './materials.js'

// Inferred 9-inch deal over the existing mill frame. Ease the arrises,
// leave a shallow hollow across the worked face, close the joint with
// the tongue below. At the loading doors the arrises wear further back.
// The upper floors include 110 mm of rough decking below the same face.
function board(name,deep,worn,tints){
  const h=deep?158:48
  const top=worn?[[.5,6],[.47,2],[.4,1],[.1,3],[-.16,3],[-.4,1],[-.47,2],[-.5,7]]:
    [[.5,3],[.482,0],[.15,1],[-.19,1],[-.486,0],[-.5,3]]
  const deck=deep?[[.5,51],[.49,48],[.5,46]]:[]
  const shape=stockSection('mill-deal-'+name,[
    [-.5,h],[.5,h],...deck,[.5,30],[.538,29],[.538,19],[.5,18],...top,
    [-.5,17],[-.458,18],[-.458,31],[-.5,32]
  ].map(([z,drop])=>[z,.5-drop/h]))
  return tints.map(tint=>shape(material('floorboard',tint)))
}
const deal=['#90755b','#94795f','#8d7359','#977d63']
export const floorboards=board('floor',false,false,deal)
export const loadingBoards=board('door',false,true,deal)
export const upperBoards=board('deck',true,false,['#987e5e','#92785a','#997f61'])

// Retain both bearings of the through stone under the jambs. The cart
// runs over two shallow tracks and the loading apron meets a rolled lip.
const sill=stockLoft('mill-loading-sill',[
  [-.5,0],[-.34,0],[-.267,2],[-.216,7],[-.17,5],[-.11,2],
  [.03,3],[.116,2],[.17,4],[.208,6],[.26,3],[.36,0],[.5,0]
].map(([x,track])=>[
  [-.5,108],[.5,108],[.5,14+track],[.483,5+track],[.445,1+track],
  [.21,track],[-.28,track],[-.47,2+track],[-.5,7+track]
].map(([z,drop])=>[x,.5-drop/108,z])))
export const loadingSill=sill('#b7aa90')
