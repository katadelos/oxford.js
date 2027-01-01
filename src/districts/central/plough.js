// The Plough, 38 Cornmarket, 1907. Oxford History, 38 Cornmarket
// (George Edward Dyer), Vernon from Ship Street, and Taunt HT10439,
// POX0104053. The end of the fascia and two tiers of lettering are
// visible in Taunt. The Victorian bar lights, stone flank and an older
// panelled dado and mantel are described in Old Houses in Oxford,
// p.13. The room with the mantel is not identified. Place it under
// the modelled stack, distinct from the stone fire upstairs. Plan,
// fittings and coloured glass are inferred, before Rayson's 1925 work.
import {placed} from '../../core/placement.js'
import {material} from '../../architecture/materials.js'
import {building} from '../../architecture/building.js'
import {returnWall} from '../../architecture/stoneRange.js'
import {lineWall,wallPiers} from '../../architecture/masonry/lining.js'
import {face,pi,sides} from '../../architecture/range.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {diamondQuarries} from '../../architecture/craft/leaded.js'
import {panel} from '../../architecture/craft/oak.js'
import {picture} from '../../architecture/sittingRoom.js'
import {elevation} from './cornmarket.js'
import {sashCase,cutGlass,hardware} from './ploughJoinery.js'
import {brass,old,elm,nut,ebony,frame,edge} from '../north/lambCabinet.js'
import {shade} from '../north/lambRooms.js'
import {frontDoor,sideDoor,depth,rise,step} from '../../survey/plough.js'
import {ploughBar} from './ploughBar.js'
import {furnish} from './ploughRoom.js'

const left=-2.46,right=2.237,back=12.26,front=.24,ceiling=2.74
const plaster=material('render','#e2cca3'),lime=material('render','#f0e0c1')
const deal=material('wood','#60422c'),iron=material('iron','#39342d')
const blue=material('paint','#283f5c'),ochre=material('paint','#bc853c')
const stone=material('ashlar','#bfb097')

export function ploughShell(s,tint){
  const w=s.w,h=6.37,top=rise+ceiling,base=-1.04,wall=material('render',tint)
  const model=building(s,{id:'cornmarket/38',period:1907,width:w,depth,eaves:h,wall,base,roof:{rise:2.96},
    source:'Oxford History, 38 Cornmarket. Vernon from Ship Street. Taunt POX0104053 (1907). Old Houses in Oxford, pp. 13–14 and Taunt pl. IX. OS 25-inch.',
    inferred:'Public room plan, joinery, lettering details, mantel position and fittings. St Michael’s window stations, roof heights and rear range.'})
  s.footprint(0,-depth/2,w,depth)
  const f=elevation(model,'front',s,{skin:true})
  f.rear=elevation(model,'rear',face(s,0,-depth,pi),{skin:true})
  for(const x of [-w/4,w/4])sashCase(f.rear,x,h-1.68,1.06,1.53,2)
  const side=face(s,w/2,-depth/2,pi/2),facing={depth:w/2-right,left:.16,right:.16}
  returnWall(side,{width:depth,base,eaves:h,wall:material('ashlar',tint)},facing)
  f.right=elevation(model,'right',side,{width:depth})
  f.right.facing=facing
  // Retain the upper core and the party wall, with a clear room below.
  s.box((right-w/2)/2,(h+top)/2,-depth/2,right+w/2,h-top,depth-.32,wall)
  s.box((left-w/2)/2,(top+base)/2,-depth/2,left+w/2,top-base,depth-.32,plaster)
  s.obstacle((left-w/2)/2,-depth/2,left+w/2,depth)
  for(const [g,d] of [[f,front],[f.rear,depth-back]])
    lineWall(g,{base,top,depth:d-g.cut.leaf,material:plaster})
  return f
}

export function entrance(f,id,x,w,h,paint,fanlight,fanHeight){
  const side=fanlight==='festoon',d=side?f.cut.leaf:front,z=side?-.386:-.046
  const top=rise+h+fanHeight
  f.door({id,x,z,width:w,height:h,sill:rise,paint,trim:'#3b3028',kind:'clear',paired:true,
    walkThrough:'both',fanlight,fanHeight})
  const p=face(f,x,0),length=w/2-.012
  for(const k of sides){
    const u=k*(w/2+.044)
    p.box(u,(top+rise)/2,-d/2,.092,top-rise,d+.013,deal)
    p.box(u,(top+rise)/2,-d-.023,.128,top-rise,.052,nut)
    p.box(u,1.331,.022,.043,2.373,.099,ebony)
    const leaf=face(p,k*(w/2-.006),z-length/2,-k*pi/2)
    for(const j of sides)clearPane(face(leaf,0,j*.13,j<0?pi:0),0,rise+h*.745,length*.654,h*.381)
    hardware(p,leaf,k,w,length,z)
    p.obstacle(k*(w/2-.006),z-length/2,.064,length)
    for(const y of [.363,1.035,2.021]){
      p.cyl(k*w/2,y,z,.011,.011,.086,old,10)
      p.ball(k*w/2,y+.043,z,.013,.013,.013,brass)
    }
  }
  p.box(0,top+.033,-d/2,w+.22,.074,d+.086,deal)
  p.box(0,top+.028,-d-.034,w+.259,.034,.054,elm)
  p.box(0,rise-.156,(step-d)/2,w+.216,.31,step+d,stone)
  p.box(0,rise+.001,-d+.031,w,.005,.065,brass)
  for(let j=-3;j<=3;j++)p.box(.14*j,rise,.212,.089,.003,.109,'#817368')
  return top
}

export function barWindow(f,x,side){
  const w=side?1.61:1.641,h=side?1.51:1.792,y=side?1.623:1.718
  const depth=side?f.cut.leaf:front,z=side?-.076:-.105
  f.opening({id:f.key(side?'window':'bar'),x,y,width:w,height:h,kind:'fixed',
    lights:3,rows:side?4:3,trim:deal},()=>{
    const p=face(f,x,0),r=w/2,a=h/2,b=y-a,t=y+a
    for(const k of sides){
      p.box(k*(r-.032),y,-depth/2,.064,h,depth+.034,deal)
      p.box(k*(r+.026),y,-depth-.021,.087,h+.136,.042,nut)
      p.box(0,y+k*(a-.03),-depth/2,w-.128,.06,depth+.021,deal)
      p.box(0,y+k*(a+.029),-depth-.031,w+.211,.06,.089,nut)
      if(side)clearPane(face(p,0,z+.13*k,k<0?pi:0),0,y,w-.11,h-.113)
    }
    p.box(0,b-.038,.012,w+.184,.079,.228,stone)
    p.box(0,b-.004,-depth-.046,w+.22,.034,.149,elm)
    const inside=face(p,0,-depth,pi)
    frame(inside,0,y,.023,w+.062,h+.078,deal,.021)
    // Side lights keep the old diagonal lead and deep stone stools.
    // The Cornmarket fan band has amber and blue margin slips.
    if(side){
      diamondQuarries(p,[[-r+.051,b+.041],[-r+.051,t-.041],[r-.051,t-.041],[r-.051,b+.041]],
        {z:z+.002,pitch:.197,gauge:.006})
      for(const k of sides)p.box(0,y+k*.351,z,w-.107,.018,.024,iron)
    }else{
      // Keep the two outer jambs fixed. Take up the shallow bow in
      // three chords. The 61 mm throw within the reveal is inferred.
      const nose=z+.061
      for(const k of sides){
        p.box(k*.265,y,nose,.048,h,.091,deal)
        p.cyl(k*.265,y,nose+.042,.011,.011,h,nut,10)
      }
      for(const j of [-1,0,1]){
        const run=j?r-.318:.53,fall=j*.061
        const pane=face(p,j*(.265+run/2),j?(z+nose)/2:nose,Math.atan2(fall,run))
        const length=Math.hypot(run,fall)
        cutGlass(pane,length,j)
        for(const v of [1.342,2.239])pane.box(0,v,0,length,.061,.115,deal)
        for(const k of sides){
          clearPane(face(pane,0,.13*k,k<0?pi:0),0,y,length,h-.113)
          pane.box(k*.199,2.408,0,.036,.276,.019,blue)
          pane.box(0,2.408+k*.121,0,.362,.034,.019,ochre)
          pane.beam(k*.178,2.408,.009,0,2.506,.009,.012,iron)
          pane.beam(k*.178,2.408,.009,0,2.31,.009,.012,iron)
        }
        pane.box(0,2.408,0,.071,.071,.018,ochre,0,pi/4)
      }
    }
    // Thrust rail carried by sockets screwed into the two jambs.
    const v=b+.306
    for(const a of [-r,r]){
      inside.cyl(a,v,.047,.013,.013,.121,old,10,0,pi/2)
      inside.ball(a,v,.107,.024,.024,.024,brass)
    }
    inside.cyl(0,v,.106,.014,.014,w+.055,brass,12,pi/2)
  })
}

function boards(p){
  const colours=['#996742','#8e5d3b','#996343','#a57351'].map(c=>material('wood',c))
  const w=right-left,d=back-front,x=(left+right)/2,z=-(front+back)/2
  p.box(x,-.292,z,w,.536,d,ebony)
  p.box(x,ceiling-.009,z,w,.018,d,lime)
  const n=31,pitch=w/n
  for(let i=0;i<n;i++){
    let a=front
    for(let j=0;a<back-.001;j++){
      const b=Math.min(back,a+(j?3.43:1.263+.686*(i%4))),u=left+pitch*(i+.5)
      p.box(u,-.012,-(a+b)/2,pitch-.003,.024,b-a-.003,colours[(i*3+j)%4])
      if(b<back)for(const k of sides)for(const m of sides)
        p.cyl(u+k*.045,0,-b+m*.022,.003,.003,.001,iron,6)
      a=b
    }
  }
  // Headed beams carry the chambers across the narrow plot. Stop the
  // chamfer beads short of the wall plates at both ends.
  for(const d of [2.516,5.986,9.398]){
    p.box(x,ceiling-.089,-d,w,.184,.206,deal)
    for(const k of sides){
      p.box(x,ceiling-.173,-d+.084*k,w-.248,.029,.031,nut,0,0,pi/4)
      p.box(x+k*(w/2-.053),ceiling-.143,-d,.106,.283,.258,deal)
      p.beam(x+k*(w/2-.036),ceiling-.374,-d,x+k*(w/2-.342),ceiling-.136,-d,.091,deal)
    }
  }
}

function dado(p,a,b,h){
  const w=b-a,n=Math.ceil(w/.548),mid=(a+b)/2
  for(let i=0;i<n;i++)
    panel(face(p,a+w*(i+.5)/n,.034),{width:w/n,height:h,colour:deal,style:'raised'})
  p.box(mid,.068,.044,w,.136,.092,ebony)
  p.box(mid,h-.016,.046,w,.056,.094,nut)
  edge(p,mid,h-.023,.073,w,elm)
  p.box(mid,h+.032,.057,w,.029,.119,deal)
}

function finishes(p){
  const rear=face(p,0,-back),party=face(p,left,0,pi/2)
  const street=face(p,right,0,-pi/2),bow=face(p,0,-front,pi)
  dado(rear,left,right,.981)
  dado(party,front,2.777,.981)
  dado(party,6.923,7.414,.981)
  dado(party,9.106,back,.981)
  dado(bow,-right,-frontDoor-.677,.596)
  dado(street,-sideDoor+.757,-front,.62)
  dado(street,-back,-sideDoor-.757,.981)
  for(const [g,a,b] of [[party,front,back],[rear,left,right],[street,-back,-front],[bow,-right,-left]]){
    g.box((a+b)/2,2.662,.03,b-a,.156,.059,deal)
    edge(g,(a+b)/2,2.568,.035,b-a,nut)
  }
  for(const [g,a,b] of [[rear,left,right],[party,.36,2.742],[party,9.18,back],
    [street,-10.258,-8.826],[street,-7.012,-5.378],[street,-3.577,-2.689]]){
    g.box((a+b)/2,2.373,.018,b-a,.065,.037,nut)
    edge(g,(a+b)/2,2.361,.032,b-a,elm)
  }
  picture(rear,-.72,1.762,0,2,1.361,2.373)
  picture(party,1.451,1.73,0,1,1.07,2.373)
  picture(street,-6.173,1.698,0,3,.957,2.373)
  picture(street,-9.491,1.727,0,0,.916,2.373)
}

function pendant(f,x,d,y){
  const p=face(f,x,-d)
  p.cyl(0,(ceiling+y)/2,0,.014,.014,ceiling-y,old,12)
  p.ball(0,y,0,.161,.175,.161,{gas:'#ffe4ac',burner:3})
  shade(p,y,ceiling)
}

export function publicRoom(f){
  wallPiers(f,front)
  wallPiers(f.rear,depth-back)
  wallPiers(f.right,f.right.cut.leaf)
  const p=placed(f,0,0,0,rise)
  boards(p)
  finishes(p)
  ploughBar(face(p,-1.46,-4.65,pi/2))
  furnish(p)
  pendant(p,.71,1.24,2.196)
  pendant(p,-.812,3.802,2.303)
  pendant(p,.913,5.115,2.251)
  pendant(p,-.426,7.433,2.283)
  pendant(p,-.72,10.95,2.142)
}
