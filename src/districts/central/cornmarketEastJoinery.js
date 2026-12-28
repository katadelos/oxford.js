import {spray,trailing} from '../../architecture/beddingPlants.js'
import {placed,retain} from '../../core/placement.js'
import {face,iron,trim,sides,pi} from '../../architecture/range.js'
import {profile,runMoulding} from '../../architecture/geometry/moulding.js'
import {archPath} from '../../architecture/profiles.js'
import {bracket} from '../../architecture/craft/wrought.js'
import {downpipe,gutter} from '../../architecture/roofs/rainwater.js'

export const ledge=profile(-.014).projection(.076).ovolo(.034,.031).fillet(.018)
  .projection(.056).drip(.024,.014).fillet(.055).weather(.18,.024).points
export const crown=profile(-.018).projection(.091).cavetto(.053,.051).fillet(.03)
  .projection(.111).drip(.032,.022).fillet(.065).projection(.019).cymaRecta(.066,.074)
  .fillet(.038).weather(.368,.054).points

export function band(f,y,w=f.w,x=0,colour=trim,section=ledge){
  runMoulding(f,{path:[[x-w/2,y,0],[x+w/2,y,0]],section,colour})
}

export function archivolt(f,x,spring,w,rise,colour=trim){
  runMoulding(f,{path:archPath(x,spring,w/2,rise,false).map(p=>[...p,0]),plane:'elevation',colour,
    section:[[0,-.028],[0,.045],[.024,.069],[.049,.069],[.054,.05],[.09,.05],
      [.093,.087],[.122,.103],[.142,.103],[.142,-.028]]})
}

export function eaves(f,h,hand=1){
  const end=f.w/2,x=hand*(end-.208)
  band(f,h-.351,f.w,0,trim,crown)
  gutter(f,{path:[[-end,h-.042,.206],[end,h-.042,.206]]})
  downpipe(f,{radius:.048,path:[[x,h-.42,.217],[x,3.912,.217],[x,3.536,.322],[x,.19,.322],[x,.09,.43]]})
}

// Hot-house foliage and bedding colours inferred. On Taunt's plates some
// plants spill through the lattice while others stand well above the rail.
export function flowerBox(f,x,y,z,width,stand){
  const box=retain(f,'flower-box'),n=Math.ceil(width/.21)
  box.box(x,y+.098,z,width,.198,.272,'#53402d')
  box.box(x,y+.179,z,width+.046,.046,.304,'#745439')
  // Raised troughs on the deep galleries need uprights down to the
  // iron floor. At a wall the seat and its brace land on the masonry.
  for(const k of sides){
    const u=x+k*width*.32
    if(stand){
      const {deck,rail}=stand
      box.box(u,y-.014,z,.048,.03,.317,iron)
      for(const j of sides){
        const v=z+.122*j
        box.box(u,(y+deck)/2,v,.028,y-deck,.028,iron)
        box.box(u,deck+.011,v,.082,.031,.091,iron)
        box.box(u,y+.023,z+.146*j,.046,.081,.021,iron)
      }
      box.beam(u,deck+.036,z-.122,u,y-.034,z+.122,.021,iron)
      box.box(u,deck+.08,(z+.122+rail)/2,.028,.026,rail-z-.122,iron)
    }else{
      box.box(u,y-.012,z-.021,.044,.03,.346,iron)
      box.beam(u,y-.139,z-.177,u,y-.021,z+.102,.033,iron)
    }
  }
  box.box(x,y+.202,z,width-.032,.012,.244,'#32261d')
  // POX0104141 and POX0103780 show foliage above and through the rail.
  const phase=Math.abs(Math.round(5*x+3*y))
  for(let i=0;i<n;i++){
    const u=x+width*((i+.5)/n-.5),j=i+phase
    const tint=['#b34739','#993832','#e3c19b','#bb6752','#f2dfbd'][Math.floor(j/2)%5]
    spray(f,u,y+.207,z+(j%2?.044:-.049),j,tint)
    if(stand&&(i===1||i===n-2||i===3&&phase%3===0)){
      trailing(f,u,y+.207,z+.102,stand.rail,[.313,.19,.236,.337,.175][j%5],i===1?-.157:.091,tint)
    }
  }
}

// Roebuck's broad criss-cross guard, including the rails that die back
// against the house. Hookham's guard, by contrast, has straight uprights.
export function gallery(f,{y=3.7,depth=.98,width=f.w-.18,height=.816,lattice=false,bearings}={}){
  const g=retain(f,'balcony'),half=width/2
  g.box(0,y-.07,depth/2,width+.114,.134,depth+.114,iron)
  runMoulding(f,{path:[[-half,y-.134,0],[-half,y-.134,depth],[half,y-.134,depth],[half,y-.134,0]],
    section:ledge,colour:'#4a4540'})
  function guard(p,w){
    const count=Math.ceil(w/(lattice?.346:.164))
    for(const h of [.08,height-.119,height])p.box(0,y+h,0,w,.037,.05,iron)
    for(let i=0;i<count;i++){
      const x=w*(i/count-.5),u=x+w/count
      if(lattice){
        p.beam(x,y+.08,0,u,y+height-.119,0,.024,iron)
        p.beam(u,y+.08,.012,x,y+height-.119,.012,.024,iron)
      }
      p.box(x,y+height/2,0,.025,height,.026,iron)
      p.ball(x,y+height-.06,0,.042,.064,.035,iron)
    }
    p.box(w/2,y+height/2,0,.043,height,.041,iron)
  }
  guard(face(g,0,depth),width)
  for(const k of sides)guard(face(g,k*half,depth/2,pi/2),depth)
  const n=Math.ceil(width/1.67)
  for(const x of bearings??Array.from({length:n+1},(_,i)=>(width-.24)*(i/n-.5)))
    bracket(placed(f,x,0,-pi/2,y-.551),{width:depth-.056,height:.42})
}
