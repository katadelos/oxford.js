import {Color} from 'three'
import {openGable} from '../../architecture/classical/openGable.js'
import {pediment} from '../../architecture/classical/portico.js'
import {wallOpening,openingContour} from '../../architecture/masonry/deepOpening.js'
import {profile} from '../../architecture/geometry/moulding.js'
import {carving,carvedLeaf} from '../../architecture/ornament/relief.js'
import {face,pi,sides} from '../../architecture/range.js'
import {cornice} from './blenheimOrder.js'

const stone='#c9b28a',trim='#dbc79e',bed='#b39a73',gold='#cea244'

// WGA Vanbrugh blenhei3 (court) and blenhei31 (oblique), and Commons
// Blenheim Palace (portico).jpg. The hall gable stands well behind the
// split front. Each projecting end has an open and a blind side arch.
// Depths and the relief below the gilt ball are estimated.
export function hallFront(p,b,levels,stair){
  const {hallFront:z,eaves,clerestory:h,ridge}=levels
  // Set the responds behind the carved tympanum, clear of its rake.
  const end=face(p,0,z,pi),depth=z-stair.z-.49
  const width=16.1,gap=9.42,span=(width-gap)/2,base=18.52,top=h-.87
  const front=b.elevation('hall-north',end,{width,base:eaves,top:h,skin:true})
  front.part('open-gable',{kind:'gable',x:0,y:(base+ridge)/2,z:depth/2,
    width,height:ridge-base+3,depth})
  const projection=face(front,0,depth)
  const rake=profile(-.02,0,.004).projection(.147).fillet(.063).ovolo(.073,.071)
    .projection(.118).fillet(.124).cymaRecta(.084,.09).fillet(.062).points
  openGable(projection,{width,gap,base:top,eave:h-.14,rise:3.33,depth,
    section:rake,dentils:.244,colour:stone,dress:trim})
  // Recessed field and spring courses behind Britannia.
  pediment(end,{width,y:h,rise:ridge-h,depth:.32,colour:trim,stonework:stone})
  for(const k of sides){
    const x=k*(width+gap)/4
    front.part(k<0?'left-return':'right-return',{kind:'gable',x,y:(base+h)/2,
      width:span,height:h-base+2,z:depth/2,depth})
    const edge=face(projection,x,0)
    for(const j of sides){
      const u=j*span*.263
      edge.box(u,(base+top)/2,.085,span*.466,top-base,.24,stone)
      edge.box(u,base+.16,.128,span*.48,.32,.35,trim)
      edge.box(u,top-.18,.134,span*.48,.36,.36,trim)
    }
    const side=face(projection,k*width/2,-depth/2,k*pi/2)
    for(const j of sides){
      const g=face(side,-k*j*depth/4,0)
      const cut=openingContour({width:1.62,sill:base+.028,head:top-.24,rise:.81})
      const tint=new Color(stone)
      wallOpening(g,{width:depth/2,base,top,depth:span,front:tint,back:tint,lining:tint,
        blindColour:new Color(bed),layers:[{depth:0,cut},{depth:j>0?span:.235,cut}]})
      for(const n of sides)g.box(n*.887,top-1.12,.065,.286,.161,.286,trim)
    }
    const stops=[-depth/2+.267,0,depth/2-.267]
    for(const u of stops)side.box(u,(base+top)/2,.069,.49,top-base,.19,stone)
    const pier=b.elevation(k<0?'left-rake':'right-rake',edge,{width:span,base,top:h})
    cornice(pier,h-.24,{mitres:[1,1]})
    for(const j of sides){
      const cheek=b.elevation((k<0?'left':'right')+(j===k?'-arcade':'-inside'),
        face(edge,j*span/2,-depth/2,j*pi/2),{width:depth,base,top:h})
      // Outside the arcade the same course continues down the hall.
      // Inside it turns back across the recessed field below the gable.
      const back=j===k?0:-1
      cornice(cheek,h-.24,{mitres:j>0?[1,back]:[back,1]})
    }
    // Pilasters under the rake of the rear gable.
    end.box(k*3.6,21.16,.109,.98,6.4,.31,stone)
    end.box(k*3.6,24.18,.18,1.25,.31,.54,trim)
  }
  cornice(front,h-.24,{from:-gap/2,to:gap/2,mitres:[-1,-1]})
  const g=carving(end,{y:h+.79,z:-.02,colour:trim,range:640})
  for(const k of sides){
    g.tube([[0,.52,.12],[k*1.53,.46,.06],[k*2.22,.03,.1],[k*3.84,-.37,.05]],.17,
      {scale:t=>1-.8*t})
    for(let i=0;i<7;i++){
      const u=.4+i*.42
      carvedLeaf(g.child(k*u,.51-.25*u,.069,.85-.054*i,-k*1.96),{veins:false,curl:.66})
    }
  }
  for(const [y,r,R,t] of [[0,.68,.5,.28],[.28,.49,.34,.32],[.6,.42,.56,.15]])
    end.cyl(0,ridge+y+t/2,-.15,R,r,t,trim,12)
  end.ball(0,ridge+1.46,-.15,.77,.77,.77,gold)
}
