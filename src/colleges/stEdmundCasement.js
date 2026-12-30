import {placed} from '../core/placement.js'
import {reliefColour} from '../architecture/materials.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {glassFaces,openingContour} from '../architecture/masonry/deepOpening.js'
import {course,profile} from '../architecture/geometry/moulding.js'
import {sweep} from '../architecture/geometry/surfaces.js'

const stone=reliefColour('#d5c19f','ashlar'),bed=reliefColour('#bfa987','ashlar')
const paint=reliefColour('#d9d1ba','paint'),putty=reliefColour('#b7af99','paint')
const glass=reliefColour('#758789'),seat=-.119
const weather=profile(-.025,-.093).projection(.129).drip(.013,.008).projection(.019)
  .line(.005,.006).fillet(.052).weather(.115,.035).projection(-.051).points
const label=profile(0,-.015).projection(.057).cavetto(.055,.058).projection(.015)
  .drip(.012,.007).projection(.019).fillet(.037).weather(.093,.032).projection(-.065).points

// RCHME pp.101–2, elliptical heads to individual lights. The west end
// of the 2021 Front Quad view shows the middle bar reaching the crown.
// Infer the whitened frame, four millimetre quirk and linseed putty bed
// from the surviving section. No claim for its precise 1914 paint.
function pane(f,width,height,rows,rise,pointed,meeting,spandrels){
  const a=width/2,top=height-.058,bottom=.052
  const edge=a-.047
  const hole=rise?openingContour({sill:bottom,width:2*edge,head:top,rise,pointed,steps:10}):
    [[-edge,bottom],[-edge,top],[edge,top],[edge,bottom]]
  const stonework=stoneTrace(mouldings(f,800))
  // On the lane, shallow sunk spandrels follow the individual heads.
  // Let the top fillet meet the hollow before it thins to nothing at
  // the crown. Mirror the same haunch across the middle of the light.
  const cuts=spandrels&&rise?[-1,1].map(k=>[[k*(edge+.025),height-.024],
    ...hole.slice(3,10).map(([x,y])=>[k*(.025-x),y+.022])]):[]
  stonework.plane(stone,.026,[[-a,0],[-a,height],[a,height],[a,0]],[hole,...cuts])
  for(const cut of cuts){
    const sink=insetContour(cut,.009)
    stonework.bevel(stone,cut,.026,sink,.009)
    stonework.plane(bed,.009,sink)
  }
  let prev=hole,z=.026
  // Carry the hollow around the head into the stop, and mitre the
  // rebate all the way round the foot of the casement.
  for(const [inset,d,c] of [[.005,.022,stone],[.012,.002,stone],[.019,-.009,stone],
    [.031,-.017,stone],[.036,-.019,stone],[.036,-.076,bed],[.041,-.076,paint],
    [.041,-.08,paint],[.045,-.08,paint],[.045,-.074,paint],[.065,-.074,paint],
    [.068,-.078,paint],[.068,-.104,paint],[.077,seat,putty]]){
    const next=insetContour(hole,inset)
    stonework.bevel(c,prev,z,next,d)
    prev=next
    z=d
  }
  stoneTrace(glassFaces(f,640)).plane(glass,seat,prev)
  const head=Math.max(...prev.map(p=>p[1])),sill=prev[0][1],r=prev.at(-1)[0]
  // The face of each bar is a narrow flat. The bevel on each side
  // beds the pane. Run the upright through, butt rails on both sides.
  const bar=[[-.018,0],[-.009,.014],[-.009,.027],[-.006,.03],[.006,.03],[.009,.027],[.009,.014],[.018,0]]
  const rail=(x,y,u,v)=>sweep(f,paint,[[x,y,seat],[u,v,seat]],bar,{up:[0,0,1],range:185})
  // Queen’s Lane pairs have a deepened meeting rail and a check
  // behind it. The upright dies into it on either side.
  if(meeting){
    const y=sill+(head-sill)*meeting/rows
    course(f,paint,[[-r,y,seat],[r,y,seat]],[[0,-.034],[.033,-.034],[.043,-.028],
      [.043,-.005],[.036,-.005],[.036,0],[.027,0],[.027,.028],[.022,.034],[0,.034]])
    rail(0,sill,0,y-.029)
    rail(0,y+.029,0,head)
  }else rail(0,sill,0,head)
  for(let j=1;j<rows;j++){
    if(j===meeting)continue
    const y=sill+(head-sill)*j/rows
    rail(-r,y,-.009,y)
    rail(.009,y,r,y)
  }
}

export function casement(f,id,x,y,width,height,lights,{split=false,hood=true,sill=true,pointed=false,square=false,spandrels=false,
    rows=Math.max(3,Math.round(height/.34)),meeting=0}={}){
  const pitch=width/lights,rise=square?0:Math.min(pointed?.237:.178,pitch*.29)
  const base=y-height/2,top=base+height
  const places=Array.from({length:lights},(_,i)=>({x:x+(i-(lights-1)/2)*pitch,y:base}))
  const draw=(group,w,suffix)=>f.opening({id:id+suffix,x:group.length===1?group[0].x:x,y,
    width:w,height,kind:'tracery',rise,lights:group.length,rows,bars:0},()=>{
    const emit=g=>pane(g,pitch,height,rows,rise,pointed,meeting,spandrels)
    if(group.length>1)repeatRelief(f,group,emit)
    else emit(placed(f,group[0].x,0,0,base))
  })
  if(split)places.forEach((p,i)=>draw([p],pitch,'-'+i))
  else draw(places,width,'')
  const left=x-width/2,right=x+width/2
  for(const [u,k] of [[left,-1],[right,1]]){
    const path=[[u,base,0],[u,top,0]]
    sweep(f,stone,path,[[0,-.04],[0,.026],[k*.043,.026],[k*.051,.018],[k*.051,-.04]],
      {up:[0,0,1],caps:true,closed:true})
  }
  if(sill)course(f,stone,[[left-.089,base,0],[right+.089,base,0]],weather)
  if(hood){
    const a=left-.068,b=right+.068,h=top+.019
    const drip=profile(0,-.026).projection(.134).ovolo(.018,.017).fillet(.018).weather(.076,.021).points
    for(const u of [a-.05,b+.05])course(f,bed,[[u-.088,top-.188,0],[u+.088,top-.188,0]],drip)
    sweep(f,bed,[[a,top-.192,0],[a,h,0],[b,h,0],[b,top-.192,0]],
      label.map(([z,d])=>[-d,z]),{up:[0,0,1],closed:true,caps:true})
  }
}
