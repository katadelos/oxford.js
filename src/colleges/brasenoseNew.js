import {Color} from 'three'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {face,run,sides,pi,gradedSill} from '../architecture/range.js'
import {streetRange,stoneLight} from '../architecture/stoneRange.js'
import {projection,cantedPlan} from '../architecture/masonry/facetedBay.js'
import {mouldings} from '../architecture/nearby.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {portals} from '../architecture/portal.js'
import {archPath} from '../architecture/profiles.js'
import {perimeter} from '../architecture/geometry/perimeter.js'
import {parcel,lawn,oval,surround,path} from '../landscape/cover.js'
import {marysEntry} from '../districts/radcliffe/marysPassage.js'
import {mask,lodge,royalArms} from './brasenoseCarving.js'
import {gableFace} from '../architecture/gable.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'

// 1914. BNC Library & Archives, Gargoyles, Grotesques and Statues (6 Nov
// 2025), tower and right four 1887, left three 1911. Compare Taunt
// POX0101635 (1907) with POX0103891 and POX0103779 (6 October 1911).
// The last campaign starts beyond the old Amsterdam Passage, by No. 23.
const stone='#c1a887',trim='#dbc5a1',warm='#cdb591',shade='#907859',tile='#725149'
const wall=material('ashlar',stone),cover=material('slate',tile)
const portal=portals({stone:warm,trim})
function spec(id){
  return {id,period:1914,wall,source:'OS 25 inch. Taunt POX0103779, POX0103891. BNC Library, Gargoyles, Grotesques and Statues. Oxford Men and their Colleges, New Quadrangle.',
    inferred:'Levels from existing DSM survey. Roof valleys, unphotographed backs, heraldic carving and leading estimated.'}
}

// Jackson's square labels contain a row of little cusped lights. The
// spandrels admit light separately, even over a single narrow return.
const honey=new Color(warm),edge=new Color(trim),reveal=new Color(shade)
function cusps(f,id,x,y,w,h,n,bars=1){
  const r=(w-.16)/n/2,H=h/2,R=r-.038,t=y+H-.083,b=y-H+.083
  const {plane,bevel}=stoneTrace(mouldings(face(f,x,0),900))
  const holes=[]
  for(let i=0;i<n;i++){
    const u=(2*i+1-n)*r,rise=Math.min(.46,1.25*R,h*.29)
    const half=k=>[[0,1],[.31,.91],[.56,.73],[.66,.49],[.59,.36],[.78,.35],[.94,.21],[1,0]]
      .map(([a,v])=>[u+k*a*R,t-rise*(1-v)])
    holes.push([[u-R,b],...half(-1).reverse(),...half(1).slice(1),[u+R,b]])
    for(const k of sides)holes.push([[.36,1],[1,1],[1,.46],[.81,.71],[.66,.84]].map(([a,v])=>[u+k*a*R,t-rise*(1-v)]))
  }
  const rect=d=>[[-w/2+d,y-H+d],[w/2-d,y-H+d],[w/2-d,y+H-d],[-w/2+d,y+H-d]]
  bevel(edge,rect(0),.018,rect(.045),-.024)
  plane(honey,-.024,rect(.045),holes)
  for(const hole of holes){
    const inner=insetContour(hole,.021)
    bevel(edge,hole,-.024,inner,-.052)
    bevel(reveal,inner,-.052,inner,-.123)
  }
  f.opening({id,x,y,width:w,height:h,kind:'square',lights:n,bars,rows:Math.round(h/.34)},item=>{
    f.box(x,y,-.025,w-.07,h-.07,.06,{window:{...item,width:w-.07,height:h-.07,lights:1,bars:0,sill:false,record:f.describe&&item}})
  })
  if(bars)f.box(x,y+h*.062,-.015,w-.09,.092,.136,warm)
  f.box(x,y-H-.044,.041,w+.155,.095,.228,trim)
  f.box(x,y+H+.046,.018,w+.214,.093,.187,warm)
}

function tower(){
  const s=run(550.56,260.86,556.98,259.36),d=10.65,h=17.45,r=1.7,top=4.4
  const model=building(s,{...spec('brasenose/high-gate'),width:s.w,depth:d,eaves:h})
  const [f,c]=[s,face(s,0,-d,pi)].map((p,i)=>model.elevation(i?'court':'street',p,{base:top,skin:true}))
  for(const k of sides){
    const w=s.w/2-r,x=k*(r+w/2)
    s.box(x,1.6,-d/2,w,5.6,d,wall)
    s.block(x,-d/2,w,d)
  }
  s.box(0,(top+h)/2,-d/2,s.w,h-top,d-.32,wall)
  portal(f,{id:'passage',width:2*r,height:top,depth:d,spring:3.03,gates:true})
  const bay=projection(f,cantedPlan({width:5.96,frontWidth:5.48,projection:.64}))
  const block=bay.storey(model,{id:'oriel-0',base:5.87,top:9.36,wall})
  bay.deck(5.87,warm,true)
  bay.deck(9.36,shade)
  for(let i=-1;i<=1;i++){
    const x=i*1.41
    cusps(block.front,i?'light-'+i:'light',x,7.39,1.34,2.58,2)
    const a=archPath(x,8.29,.693,.61,true,8)
    ribs(block.front,a,.061,.094)
    rosette(block.front,x,8.683,.097,.126)
  }
  for(const k of sides){
    for(const x of [.705,2.115,2.717])block.front.box(k*x,7.699,.061,.094,3.68,.141,trim)
    niche(block.front,k*2.39,6.08,.45,2.79)
    niche(f,k*2.035,11.96,.796,2.41)
    for(const x of [2.48,2.94]){
      f.box(k*x,4.81,.19,.109,3.427,.402,warm)
      mask(f,k*x,3.21,.392)
    }
    f.box(k*2.67,.54,.026,1.25,.17,.296,trim)
    f.box(k*2.67,.719,.029,1.25,.081,.332,warm)
    cusps(f,'upper-'+k,k*.673,13.642,1.277,2.782,2)
    cusps(f,'middle-'+k,k*.673,10.641,1.277,2.122,2)
    for(let j=0;j<4;j++)niche(f,k*(.183+.306*j),11.798,.23,.428)
    stoneLight(c,'slit-'+k,k*1.09,14.66,.493,1.86,1,0)
  }
  for(const y of [5.95,8.98])bay.weather({y,rise:.066,out:.126,thickness:.104,colour:trim})
  crest(block.front,9.296,8)
  f.box(0,11.768,.045,s.w,.136,.243,trim)
  royalArms(f)
  lodge(f,d,r)
  for(const end of [f,c, ...sides.map(k=>({...face(s,k*s.w/2,-d/2,k*pi/2),w:d}))]){
    end.box(0,h-.229,0,end.w,.214,.449,trim)
    end.box(0,h+.13,-.13,end.w,.521,.363,stone)
    crest(end,h+.379,end.w===d?8:5)
    for(let i=0;i<5;i++)mask(end,(i-2)*(end.w-.28)/4,h-.24,.298)
  }
  const stair=face(s,2.25,-1.01)
  stair.box(0,18.12,0,2.057,1.72,2.08,wall)
  stair.box(0,18.949,0,2.19,.167,2.22,trim)
  for(let j=0;j<4;j++)crest({...face(stair,1.01*Math.sin(j*pi/2),1.01*Math.cos(j*pi/2),j*pi/2),w:2.06},19,3)
  s.cyl(1.08,20.1,-1.8,.026,.053,5.4,'#987454',8)

  // POX0079494. The court oriel and its gable hide the lower tower,
  // leaving two tall single lights visible above the ridge.
  const back=projection(c,cantedPlan({width:4.78,frontWidth:4.08,projection:.775}))
  const b=back.storey(model,{id:'court-oriel',base:4.823,top:8.374,wall})
  back.deck(4.823,trim,true)
  back.deck(8.374,stone)
  for(const k of sides)cusps(b.front,'pair-'+k,k*.964,6.597,1.772,2.338,3)
  back.weather({y:4.934,rise:.094,out:.124,thickness:.148,colour:trim})
  crest(b.front,8.127,8)
  const g=face(c,0,.29)
  g.box(0,9.66,-.173,4.945,2.619,.33,stone)
  const gf=model.elevation('court-gable',face(c,0,.455),{width:4.945,base:8.351,top:10.97,skin:true})
  cusps(gf,'attic',0,9.775,2.56,1.842,4)
  g.gable(0,10.969,-.064,.422,2.94,4.94,wall,pi/2)
  for(const k of sides)g.beam(k*2.55,10.91,.182,0,13.99,.182,.139,trim)
  lantern(model,c)
}

function crest(f,y,n){
  const step=f.w/(n-.44)
  for(let i=0;i<n;i++){
    const x=(i-(n-1)/2)*step
    f.box(x,y+step*.238,-.094,step*.56,step*.49,.315,wall)
    f.box(x,y+step*.483,-.094,step*.56+.076,.077,.383,trim)
  }
}
function ribs(f,path,z,w){
  for(let i=1;i<path.length;i++)f.beam(...path[i-1],z,...path[i],z,w,{ornament:trim})
}
function rosette(f,x,y,z,r){
  for(let j=0;j<4;j++)f.ball(x+.51*r*Math.cos(j*pi/2),y+.51*r*Math.sin(j*pi/2),z,r*.417,r*.417,r*.296,{ornament:trim})
}
function niche(f,x,y,w,h){
  const spring=y+h-w*.57
  f.box(x,(y+spring)/2,.016,w,spring-y,.046,shade)
  for(const k of sides)f.box(x+k*w/2,(y+spring)/2,.112,.062,spring-y,.213,warm)
  ribs(f,archPath(x,spring,w/2,w*.57,true,6),.13,.074)
  f.box(x,y,.108,w+.106,.082,.315,trim)
  if(h>1&&w>.65){
    f.cyl(x,y-.126,.204,w*.56,.224,.209,stone,8)
    f.cyl(x,y+h-.015,.164,.226,w*.584,.341,warm,8)
    for(const k of [-1,0,1])finial(f,x+k*.306,y+h+.018,.287,.426)
  }
}
function finial(f,x,y,z,h){
  f.cyl(x,y+h*.36,z,.049,.117,h*.73,{ornament:trim},6)
  f.ball(x,y+h*.68,z,.088,.094,.088,{ornament:warm})
  f.cyl(x,y+h*.839,z,.01,.058,.32*h,{ornament:trim},6)
}
function lantern(model,c){
  const g=face(c,-3.962,0),R=1.553
  const plan=Array.from({length:5},(_,i)=>[-R*Math.cos(i*pi/4),R*Math.sin(i*pi/4)])
  const bay=projection(g,plan)
  const {leaves}=bay.storey(model,{id:'stair',base:-.79,top:12.029,wall})
  for(const [i,p] of leaves.entries()){
    if(i!==3)for(const y of [1.09,3.71,6.317])stoneLight(p,'slit-'+y,0,y,.362,1.241,1,0)
    p.opening({id:'belfry',kind:'tracery',x:0,y:10.117,width:.891,height:2.746,lights:2,bars:1,pattern:'panel'})
    crest(p,12.008,2)
  }
  for(const y of [.499,5.028,8.281,11.961])bay.weather({y,rise:.105,out:.118,thickness:.133,colour:trim})
  bay.deck(12.024,stone)
  g.block(0,.535,2.31,1.08)
  const green='#608d7b'
  for(let j=0;j<8;j++){
    const t=j*pi/4
    g.cyl(.757*Math.sin(t),12.91,.757*Math.cos(t),.083,.086,1.781,warm,8)
  }
  for(const [y,r,R,h] of [[13.718,.92,.931,.168],[14.026,.66,.981,.461],[14.406,.241,.66,.32],[14.679,.102,.241,.23]])
    g.cyl(0,y,0,r,R,h,green,8)
  finial(g,0,14.764,0,.683)
}
export function jacksonRanges(ground){
  tower()
  westRange()
  easternCourt()
  quadrangle()
  highWing("brasenose/high-east",[556.98,259.36],[579.46,254.08],true)
  highWing("brasenose/high-west",[528.08,266.2],[550.56,260.86],false)
}

// POX0079491 includes the plan below the elevation. One light on each
// canted cheek, two on the table. The corner has a further face on the
// passage, and a spire in place of the four-light gable.
function oriel(model,f,id,x,corner=false){
  const g=face(f,x,0)
  const plan=corner?[[-1.32,0],[-.64,.716],[.36,.716],[1.013,.061],[1.013,-.923],[.422,-1.374]]:
    cantedPlan({width:2.862,frontWidth:1.462,projection:.792})
  const bay=projection(g,plan)
  const base=4.219,top=8.812
  const {leaves}=bay.storey(model,{id,base,top,wall})
  bay.support({colour:warm,strips:[[[3.292,.316,.124],[3.373,.39,.28],[3.471,.565,.426]],
    [[3.497,.644,.508],[3.563,.644,.508]],[[3.644,.748,.642],[3.739,.798,.682]],
    [[3.791,.916,.813],[3.89,.916,.813]],[[3.98,.983,.968],[4.057,1.042,1.071]],[[base,1,1]]]})
  bay.deck(top,warm)
  for(const [i,p] of leaves.entries()){
    cusps(p,'light',0,6.772,p.w-.119,2.841,i===1&&!corner?2:1)
    const n=Math.round(p.w/.267)
    for(let j=0;j<n;j++){
      const u=p.w*((j+.5)/n-.5),r=p.w/n/2
      const a=archPath(u,9.165,r,.221,true,4)
      ribs(p,a,.029,.052)
      p.box(u-r,9.037,.03,.044,.491,.085,{ornament:stone})
      for(const k of sides)p.beam(u+k*r,9.1,.03,u,8.859,.03,.049,{ornament:warm})
    }
    mask(p,-p.w/2,8.817,.101)
  }
  for(const y of [4.303,5.185,8.79,9.395])bay.weather({y,rise:.072,out:.098,thickness:.092,colour:trim})
  for(const [u,z] of plan.slice(1,-1))finial(g,u,9.296,z,.546)
  if(corner){
    g.cyl(0,9.65,-.211,.692,1.069,1.145,stone,8)
    g.cyl(0,10.22,-.211,.77,.77,.146,trim,8)
    g.cyl(0,11.461,-.211,.07,.694,2.418,stone,8)
    finial(g,0,12.572,-.211,.723)
  }
}

function stack(s,x,z,y){
  s.box(x,y-.85,z,1.163,3.87,.737,wall)
  for(const a of [-.401,0,.401]){
    s.box(x+a,y,z,.321,2.479,.814,warm)
    s.cyl(x+a,y+1.55,z,.107,.151,.588,'#984d35',8)
    s.cyl(x+a,y+1.787,z,.149,.145,.087,'#b56947',8)
  }
  for(const h of [.891,1.207])s.box(x,y+h,z,1.384,.14,.962,trim)
}
function gable(model,f,id,x,w,h,rise,n=4,z=.053){
  const p=face(f,x,z)
  gableFace(p,{width:w,base:h,eaves:h,rise,wall})
  const g=model.elevation(id,p,{width:w,base:h,top:h+rise})
  const width=Math.min(w*.481,n*.617)
  cusps(g,'attic',0,h+Math.min(.921,rise*.277),width,Math.min(1.551,rise*.455),n)
  stoneLight(g,'vent',0,h+rise*.766,.142,.57,1,0)
  for(const k of sides)p.beam(k*w/2,h+.031,.039,0,h+rise+.058,.039,.144,trim)
  finial(p,0,h+rise,.04,.434)
}
function rail(f,y){
  f.course({y,z:.038,height:.146,depth:.268,material:trim})
  f.course({y:y-.127,z:.022,height:.126,depth:.162,material:warm})
}
function drain(f,x,h){
  f.cyl(x,h/2,.211,.058,.058,h,'#4b4540',8)
  for(const y of [.679,4.238,h-.57])f.box(x,y,.133,.18,.094,.296,'#554c44')
  f.box(x,h,.153,.343,.369,.354,'#53493f')
  mask(f,x,h+.139,.309)
}

function highWing(id,from,to,east){
  const depth=east?8.11:10.65,h=9.382,rise=4.087,n=east?4:3
  const {model,front:f,rear:c,ends}=streetRange({...spec(id),from,to,depth,eaves:h,gableEnds:east?[1]:[],
    roof:{kind:'pitched',rise,cover}},undefined,(s)=>{
    const wings=[{y:h,z:-depth/2,width:s.w,depth,rise}]
    for(let i=0;i<n;i++){
      const end=east&&i===3
      wings.push({x:s.w*((i+.5)/n-.5)-(end?.52:0),y:h,z:-depth/4,width:depth/2,
        depth:s.w/n-(end?1.17:.329),rise,yaw:pi/2})
    }
    for(const x of east?[7.296]:[-7.983,-2.564])
      wings.push({x:-x,y:h,z:-.75*depth,width:depth/2,depth:4.734,rise:3.507,yaw:pi/2})
    roofPlanes(s,{wings,colour:tile,thickness:.088})
    s.gable(-s.w/2+.091,h,-depth/2,.18,rise,depth,wall)
  })
  const w=f.w/n
  for(const [i,x] of Array.from({length:n},(_,i)=>w*(i-(n-1)/2)).entries()){
    const u=east&&i===3?x-.52:x
    gable(model,f,'gable-'+i,u,east&&i===3?w-1.17:w-.329,h,rise)
    oriel(model,f,'oriel-'+i,u)
    for(const k of sides){
      if(east&&i===3&&k>0)continue
      const a=u+k*(east?1.984:2.54),count=east?2:3
      cusps(f,'lower-'+i+(k<0?'-left':'-right'),a,2.309,count*.509+.126,1.77,count)
      cusps(f,'flank-'+i+'-'+k,a,6.771,.794,2.83,1)
    }
    if(east&&i===2)portal(f,{id:'side-door',x:u,width:1.203,height:2.892,spring:2.058,cut:true})
    if(i){
      drain(f,x-w/2,h-.207)
      stack(f,x-w/2,-depth/2,h+rise+.32)
    }
  }
  const belt=perimeter(east?[f,ends[1]]:[f],{closed:false})
  for(const y of [.66,4.224,5.204,8.832])belt.moulding({y,profile:[[0,-.162],[.095,-.162],[.104,-.063],[.174,-.035],[.174,.047],[.022,.1]],colour:trim})
  if(east){
    // POX0079491: the last lower pair sits between the two corbels,
    // with only a narrow pier left at the St Mary's Passage corner.
    cusps(f,'lower-3-right',f.w/2-1.531,2.309,1.144,1.77,2)
    oriel(model,f,'corner',f.w/2-.422,true)
    const end=ends[1]
    for(const x of [-2.41,.08,2.536]){
      cusps(end,'lower-'+x,x,2.218,1.329,1.794,2)
      cusps(end,'upper-'+x,x,6.719,1.733,2.824,3)
    }
    cusps(end,'attic',0,10.561,2.272,1.731,4)

  }
  // The east stair and west return consume the end bays on the quad.
  const xs=east?[7.296]:[-7.983,-2.564]
  for(const [j,x] of xs.entries()){
    for(const y of [2.093,6.291])cusps(c,'room-'+j+'-'+y,x,y,2.036,2.499,3)
    gable(model,c,'rear-gable-'+j,x,4.734,h,3.507)

  }
  if(!east){
    for(const x of [-10.111,-5.19,.103]){
      cusps(c,'side-'+x,x,6.392,.714,2.171,1)
      if(x===-5.19)stoneLight(c,'stair',x,2.19,.687,1.889,1,1)
      else portal(c,{id:'door-'+x,x,width:1.202,height:2.605,spring:1.929,cut:true})
    }
  }
  for(const y of [.57,4.157,8.213])rail(c,y)
}

// Fig. 8 in Oxford Archaeology, BNC kitchen works, shows the polygonal
// stair projections continuing past the kitchen. Oxford Men and their
// Colleges, New Quadrangle, looking north, shows the flat balustraded
// parapets between four-storey gables. The west back is conjectural.
function westRange(){
  const h=11.264,d=8.694,rise=3.909
  const stairs=[6.02,18.32,30.87,43.64],bays=[2.086,12.139,24.552,37.255,49.405]
  const {model,front:f,rear:c}=streetRange({...spec('brasenose/new-west'),from:[534.06,253.83],to:[522.1,196.65],
    depth:d,eaves:h,gableEnds:[1],roof:{kind:'pitched',rise,cover}},undefined,s=>{
    const wings=[{width:s.w,y:h,z:-d/2,depth:d,rise}]
    for(const a of bays.slice(1))wings.push({width:d/2,y:h,z:-d/4,x:a-s.w/2,depth:7.35,rise,yaw:pi/2})
    roofPlanes(s,{wings,colour:tile,thickness:.118})
    s.gable(-s.w/2+.081,h,-d/2,.16,rise,d,wall)
  })
  for(const [i,a] of stairs.entries()){
    const x=a-f.w/2,g=face(f,x,0)
    const bay=projection(g,cantedPlan({width:3.962,frontWidth:2.411,projection:1.487}))
    const {front:p,leaves}=bay.storey(model,{id:'stair-'+i,base:-.952,top:14.017,wall})
    g.block(0,.648,3.109,1.31)
    bay.deck(14.017,'#756f69')
    portal(p,{id:'door',width:1.267,height:2.789,spring:2.144,cut:true})
    for(const [j,y] of [5.688,9.093,12.559].entries()){
      stoneLight(p,'landing-'+j,0,y,1.487,1.879,2,0)
      for(const k of [0,2])if((k===2)===(i%2===0))stoneLight(leaves[k],'return-'+j,0,y,.648,1.874,1,0)
    }
    for(const y of [.671,3.952,7.413,10.925,13.971])bay.weather({y,rise:.084,out:.135,thickness:.168,colour:trim})
    for(const l of leaves){
      for(let j=0;j<5;j++){
        const u=l.w*((j+.5)/5-.5)
        l.cyl(u,14.474,0,.067,.086,.844,{ornament:warm},6)
        l.cyl(u,14.517,0,.101,.067,.251,{ornament:trim},6)
      }
      l.box(0,14.839,0,l.w+.106,.17,.311,warm)
    }
    for(const [u,z] of bay.plan.slice(1,-1))finial(g,u,14.796,z,.49)
    stack(f,x,-d/2,h+rise+.294)
  }
  for(const [i,a] of bays.entries()){
    const x=a-f.w/2
    if(i)gable(model,f,'peak-'+i,x,7.35,h,rise,5)
    for(const [j,y] of [2.211,5.688,9.093].entries()){
      if(!i)stoneLight(f,'end-'+j,x,y,1.65,1.99,3,1)
      else if(i===2||i===4)stoneLight(f,'group-'+i+'-'+j,x,y,3.72,2.365,6,1)
      else for(const k of sides)stoneLight(f,'pair-'+i+'-'+j+'-'+k,x+k*1.393,y,2.078,2.398,3,1)
    }
    if(i)drain(f,x-3.497,h)
  }
  for(const y of [.698,3.952,7.413,10.925])rail(f,y)
  for(let i=0;i<14;i++){
    const x=(i-6.5)*3.986
    for(const y of [2.121,5.563,9.06])stoneLight(c,'rear-'+i+'-'+y,x,y,i%3?1.67:1.049,1.996,i%3?3:2,1)
  }
  for(const y of [.583,10.896])rail(c,y)
}

// POX0079494, backed by the photograph of New Quad c.1900. The low
// chapel end and its long blank wall precede the projecting window.
function easternCourt(){
  const xs=[-7.773,-2.208,3.23]
  const {model,front:f,rear:c,ends}=streetRange({...spec('brasenose/new-east'),from:[552.49,229.05],to:[556.94,250.953],
    depth:8.11,eaves:9.219,gableEnds:[-1],roof:{kind:'pitched',rise:3.45,cover}},undefined,s=>{
      roofPlanes(s,{colour:tile,thickness:.097,wings:[{width:s.w,depth:8.11,z:-4.055,y:9.219,rise:3.45},
        ...xs.map(x=>({x,z:-2.0275,width:4.055,depth:4.653,y:9.219,rise:3.268,yaw:pi/2}))]})
      s.gable(s.w/2-.094,9.219,-4.055,.188,3.45,8.11,wall)
    })
  for(const [i,x] of xs.entries()){
    gable(model,f,'peak-'+i,x,4.653,9.219,3.268,3)
    if(i===0){
      const bay=projection(face(f,x,0),cantedPlan({width:4.038,frontWidth:2.474,projection:1.067}))
      const {leaves}=bay.storey(model,{id:'study',base:-.834,top:8.465,wall})
      bay.deck(8.465,shade)
      f.block(x,.467,3.285,.934)
      for(const [j,p] of leaves.entries())for(const y of [2.285,6.277])stoneLight(p,'room-'+y,0,y,p.w-.343,2.652,j===1?3:1,1)
      for(const y of [.589,4.085,8.368])bay.weather({y,rise:.107,out:.148,thickness:.166,colour:trim})
      crest(leaves[1],8.397,6)
    }else{
      for(const y of [2.234,6.285])stoneLight(f,'room-'+i+'-'+y,x,y,2.199,2.496,3,1)
      stack(f,x-2.448,-4.06,13.107)
    }
    for(const y of [2.04,5.911])stoneLight(c,'yard-'+i+'-'+y,-x,y,1.577,1.944,3,1)
  }
  portal(f,{id:'stair',x:.462,width:1.256,height:2.903,spring:2.176,cut:true})
  for(const y of [.589,4.085,8.368])rail(f,y)
  stoneLight(ends[-1],'attic',0,10.317,1.34,1.565,2,0)

  // St Mary's Entry. Preserve the original door station, carved fauns,
  // leaf mask and jetty. Its first 7.89 m belong to the college return.
  const line=run(579.46,254.08,576.25,233.02),start=line.survey(7.89-line.w/2,0)
  const entry=face(line,-line.w/2,0)
  entry.w=line.w
  const {front:e,rear:b,model:house}=streetRange({...spec('brasenose/marys-entry'),from:start,to:[576.25,233.02],
    wall:material('render','#deceab'),depth:6.79,eaves:8.952,roof:{kind:'pitched',rise:3.48,cover}},undefined,s=>{
      const wings=[{width:s.w,depth:6.79,y:8.952,z:-3.395,rise:3.48}]
      for(const a of [9.67,13.08,16.53,19.8])wings.push({x:a-(line.w+7.89)/2,width:3.937,depth:3.299,y:8.952,z:-1.4265,rise:2.643,yaw:pi/2})
      roofPlanes(s,{wings,colour:tile,thickness:.096})
      for(const k of sides)s.gable(k*(s.w/2-.084),8.952,-3.395,.168,3.48,6.79,wall)
    })
  marysEntry(entry)
  for(const [i,a] of [9.67,13.08,16.53,19.8].entries()){
    const x=a-(line.w+7.89)/2
    gable(house,e,'jetty-'+i,x,3.299,8.952,2.643,2,.542)
    for(const y of [1.641,4.424,7.349])b.opening({id:'yard-'+i+'-'+y,kind:'casement',x:-x,y,width:1.512,height:1.766,lights:3,rows:4})
  }
  for(const x of [8.45,17.66])stack(e,x-(line.w+7.89)/2,-3.28,12.01)
  const {front:a,rear:back,model:stamford}=streetRange({...spec('brasenose/stamford'),from:[576.3,233.07],to:[574.99,222.98],
    depth:10.91,eaves:9.24,roof:{kind:'pitched',rise:2.42,cover}})
  for(const x of [-3.127,0,3.127]){
    for(const y of [1.854,5.047,7.995]){
      if(x||y>7)stoneLight(a,'street-'+x+'-'+y,x,y,1.879,1.681,3,0)
      stoneLight(back,'yard-'+x+'-'+y,-x,y,1.409,1.651,2,0)
    }
  }
  a.door({id:'door',width:1.168,height:2.374,sill:gradedSill(a,0,1.168),kind:'boarded'})
  const bay=projection(a,cantedPlan({width:2.636,frontWidth:1.817,projection:.487}))
  const {leaves}=bay.storey(stamford,{id:'oriel',base:3.719,top:6.394,wall})
  for(const [i,p] of leaves.entries())stoneLight(p,'light',0,5.1,p.w-.147,2.223,i===1?3:1,1)
  bay.deck(6.394,shade)
  bay.support({colour:warm,strips:[[[3.218,.597,.133],[3.552,.91,.789],[3.719,1,1]]]})
}

function quadrangle(){
  parcel([[525.02,210.19],[545.26,210.01],[551.89,227.543],[557.34,250.65],[534.02,254.72]],surround)
  // Independent grass islands and gravel, before the continuous turf.
  oval(538.78,217.64,7.541,5.992,-.2,lawn)
  oval(543.328,236.933,7.941,10.824,-.203,lawn)
  path([[554.42,262.894],[551.139,248.866],[548.197,246.31]],3.454)
  path([[549.038,222.03],[545.92,209.17],[544.66,204.07]],2.193)
}
