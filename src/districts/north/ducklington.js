import {windrushLevel,dikeLevel} from '../../survey/windrush.js'
import {cow} from '../../activity/cattle.js'
import {pondPlants} from './pondPlants.js'
import {framedSash,casements} from '../../core/sash.js'
import * as T from 'three'
import {site} from '../../core/site.js'
import {facade} from '../../core/facade.js'
import {run,face,pi,sides,pitch,arch} from '../../architecture/range.js'
import {masonry} from '../../architecture/materials.js'
import {lancet} from '../../colleges/collegeGothic.js'
import {tree,broadleaf,willow} from '../../landscape/trees.js'
import {path,parcel,lawn,pasture,gravel,oval} from '../../landscape/cover.js'
import {heightAt} from '../../landscape/terrain.js'
import {world} from '../../survey/southRoads.js'

const stone='#beae94',honey='#b8a07c',trim='#dbcca9',slab='#787164'
const thatch='#978565',tile='#86543e',slate='#54595e',ivory='#e7dcc5'
const glass='#39464c',oak='#56402c',iron='#373633',green='#354e41'

// The north aisle's flowing lights and hood string, as on p.4 of
// WODC, Ducklington Conservation Area Character Appraisal. The cusps
// are simplified, especially the figures in the east window.
function flowingWindow(f,x,w,n){
  const y=1.34,h=3.96,r=w*.56
  lancet(f,x,y,w,h,n,r)
  const spring=y+h-r
  for(let j=0;j<n;j++){
    const u=x+w*((j+.5)/n-.5),s=w/n
    for(const k of sides){
      f.beam(u+k*s*.43,spring-.54,.303,u+k*s*.28,spring-.31,.303,.075,trim)
      f.beam(u+k*s*.28,spring-.31,.303,u,spring-.13,.303,.075,trim)
      f.beam(u,spring-.13,.303,u+k*s*.31,spring+.12,.303,.071,trim)
      f.beam(u+k*s*.31,spring+.12,.303,u,spring+.34,.303,.071,trim)
    }
  }
  for(const k of sides){
    const u=t=>x+k*(w/2+.18)*(1-t*t)
    for(let i=0;i<7;i++)f.beam(u(i/7),spring+(r+.18)*i/7,.228,
      u((i+1)/7),spring+(r+.18)*(i+1)/7,.228,.106,honey)
    if(n>2){
      const v=x+k*w*.21
      f.beam(v,spring+.36,.29,v-k*w*.13,spring+.69,.29,.077,trim)
      f.beam(v-k*w*.13,spring+.69,.29,x,spring+r-.16,.29,.077,trim)
    }
  }
}

// St Bartholomew after Bruton's 1871 restoration, NHLE 1183324.
// EA 1 m DSM/DTM, SP35908 07588, and north porch view, Cotswolds
// visitor photograph Ducklington_1498977449. Pictures of England 1218154
// shows the tower over the pond. Omit the later war memorial cross.
// Stone tracery, caps, grave positions and porch depth approximate.
function church(g){
  const f=site(0,0,-15105,-1092.5,.267)
  const block=(x,z,w,d,h)=>{
    masonry(f,x,h/2-1,z,w,h+2,d,stone)
    f.block(x,z,w,d)
    f.box(x,.23,z,w+.24,.74,d+.24,honey)
    f.box(x,.64,z,w+.36,.16,d+.36,trim)
  }
  block(0,0,5.08,5.19,13.69)
  for(const y of [5.66,9.22,12.93,13.69])f.box(0,y,0,5.34,.17,5.45,trim)
  for(let i=0;i<4;i++){
    const front=face(face(f,0,0,i*pi/2),0,i%2?2.54:2.595)
    for(let u=-1.5;u<=1.5;u++){
      front.box(u*1.49,14.01,-.107,.654,.596,.425,stone)
      front.box(u*1.49,14.36,-.107,.77,.114,.51,trim)
    }
    lancet(front,i===0?-.72:0,10.14,1.14,1.89,2,.51,true)
    for(const k of sides){
      for(let j=0;j<25;j++){
        const w=j%2?.53:.35
        front.box(k*(2.54-w/2),(j+.5)*.506,.009,w,.493,.084,j%4?stone:trim)
      }
    }
    if(i===3)lancet(front,0,1.49,2.06,4.08,3,1.18)
  }
  // Stair turret and vane on the SW merlon, pond view (WODC p.3).
  block(1.69,2.97,1.69,.78,11.15)
  for(const y of [5.66,9.22])f.box(1.69,y,2.98,1.91,.17,1.01,trim)
  f.box(1.69,11.61,2.98,1.87,.17,1.38,slab,0,0,.75)
  for(const y of [3.88,7.39])f.box(1.71,y,3.378,.139,.88,.077,iron)
  const vane=face(f,-2.26,2.34)
  vane.cyl(0,15.06,0,.064,.235,1.39,honey,8)
  vane.cyl(0,16.06,0,.029,.047,1.47,iron,8)
  vane.ball(0,15.82,0,.092,.094,.091,'#b9904e')
  for(const a of [0,pi/2])vane.box(0,16.057,0,1.22,.047,.048,iron,a)
  vane.box(0,16.49,0,1.36,.053,.058,iron)
  for(const k of sides){
    vane.beam(.37,16.49+.132*k,0,.69,16.49,0,.072,iron)
    vane.beam(-.69,16.49+.156*k,0,-.38,16.49,0,.086,iron)
  }
  block(10.52,0,15.96,6.34,6.11)
  pitch(f,10.52,6.11,0,15.96,6.34,2.93,slab,stone)
  block(23.46,0,9.92,5.79,5.26)
  pitch(f,23.46,5.26,0,9.92,5.79,2.76,slab,stone)
  const east=face(f,28.42,0,pi/2)
  lancet(east,0,1.26,2.98,4.72,4,1.23)
  for(const k of sides){
    const d=k>0?4.79:5.89
    const z=k*(3.17+d/2)
    block(10.52,z,15.96,d,5.63)
    pitch(f,10.52,5.63,z,15.96,d,2.65,slab,stone)
    for(const j of sides){
      const end=face(f,10.52+j*7.98,z,j*pi/2)
      if(k<0){
        const w=j===1?3.04:2.43
        flowingWindow(end,0,w,j===1?4:3)
        for(const s of sides)end.box(s*(d+w+.36)/4,5.3-w*.56,.087,(d-w-.36)/2,.158,.23,trim)
      }else lancet(end,0,1.23,2.15,3.95,3,1.16)
      end.box(0,8.52,0,.174,1.14,.2,trim)
      end.box(0,8.77,0,.74,.164,.213,trim)
    }
    const flank=face(f,10.52,k*(3.17+d),k===1?0:pi)
    if(k<0){
      for(const x of [-5.98,-2.42,1.09])flowingWindow(flank,x,1.63,2)
      for(const x of [-7.62,-4.19,-.66,2.72]){
        flank.box(x,4.387,.075,1.61,.176,.24,trim)
        masonry(flank,x,1.88,.277,.62,4.86,.74,stone)
        flank.box(x,4.44,.206,.733,.151,1.07,trim,0,0,.47)
        const niche=face(flank,x,.65)
        lancet(niche,0,2.53,.296,.982,1,.31)
        for(const s of sides)niche.ball(s*.114,3.2,.167,.073,.129,.121,honey)
        flank.obstacle(x,.277,.62,.74)
      }
    }else{
      // The south wall has a much smaller window area, with a
      // single lancet west of the porch and a square hood to the east.
      for(const x of [-6.51,6.63])lancet(flank,x,1.83,.48,2.27,1,.46)
      flank.box(2.96,2.88,.064,2.21,2.28,.134,glass)
      for(let i=0;i<=3;i++)flank.box(1.86+i*.733,2.88,.143,.129,2.29,.246,trim)
      for(let i=0;i<3;i++)arch(flank,2.227+i*.733,3.69,.359,.312,.183,.078,trim)
      for(const y of [1.74,4.036])flank.box(2.96,y,.137,2.67,.167,.361,trim)
    }
    const porch=face(flank,k>0?-3.41:5.21,2.9)
    masonry(porch,0,.89,-1.45,3.38,3.48,2.9,stone)
    porch.block(0,-1.45,3.38,2.9)
    pitch(face(porch,0,-1.45,pi/2),0,2.63,0,2.9,3.38,1.93,slab,stone)
    for(const j of sides)porch.beam(j*1.76,2.64,.13,0,4.66,.13,.151,trim)
    const rise=k>0?.47:1.06
    if(k<0){
      lancet(porch,0,.048,1.55,2.99,1,rise)
      for(const j of sides){
        porch.cyl(j*.964,.99,.251,.112,.112,1.98,honey,9)
        for(const y of [.16,1.88,2])porch.cyl(j*.964,y,.251,.162,.187,.126,trim,9)
        for(let i=0;i<8;i++){
          const t=i/8
          porch.ball(j*.951*(1-t*t),2.077+t*1.044,.242,.079,.074,.081,honey)
        }
      }
    }else{
      for(const j of sides)porch.box(j*.836,.986,.043,.166,2.05,.139,trim)
      arch(porch,0,1.982,.827,rise,.12,.219,trim)
      porch.box(0,2.959,.024,.31,.561,.094,honey)
    }
    for(let j=-5;j<=5;j++){
      const h=1.986+rise*(k>0?Math.sqrt(1-(j/5.5)**2):Math.sqrt(1-Math.abs(j)/5.5))
      porch.box(j*.137,h/2,.158,.133,h,.071,oak)
    }
    for(const h of [.55,1.65]){
      porch.box(-.128,h,.215,1.238,.085,.056,iron)
      for(const j of sides)porch.beam(.41,h,.217,.559,h+j*.132,.217,.049,iron)
    }
    porch.ball(.542,1.02,.258,.059,.123,.066,iron)
  }
  const north=face(f,23.46,-2.895,pi),south=face(f,23.46,2.895)
  for(const x of [-3.32,0,3.32])lancet(north,x,1.46,.68,2.84,1,.71)
  lancet(south,-3.17,1.34,1.86,3.15,3,.92)
  for(const x of [-.79,3.54])lancet(south,x,1.53,.64,2.7,1,.67)
  south.box(1.47,1.06,.064,1.07,2.12,.12,oak)
  south.box(1.47,2.14,.121,1.38,.22,.23,trim)
  churchyard(g,f)
}

function stoneGate(a,b,A,B){
  const f=run(a,b,A,B)
  for(const k of sides){
    const x=k*f.w/2
    masonry(f,x,.39,0,.493,1.96,.488,honey)
    f.box(x,1.41,0,.581,.123,.575,trim)
    f.cyl(x,1.619,0,.097,.388,.302,stone,4,0,0,pi/4)
    f.obstacle(x,0,.5,.5)
  }
}

// OS dotted walk to the southern wall. WODC pp.3–5, 7–8, nos.
// 18/80–87. Use the catalogue distances from the fabric for the
// listed monuments. Remaining stones, gate piers and growth inferred.
function churchyard(g,f){
  parcel([[-15121,-1075],[-15119,-1082],[-15090,-1112],
    [-15058,-1082],[-15094,-1047]],lawn)
  boundary([[-15104,-1058],[-15120.2,-1074.3],[-15119,-1082],[-15110.7,-1092.1]])
  stoneGate(-15110.7,-1092.1,-15108.5,-1094.4)
  boundary([[-15108.5,-1094.4],[-15097.1,-1105.2]])
  stoneGate(-15097.1,-1105.2,-15094.7,-1107.4)
  boundary([[-15094.7,-1107.4],[-15090,-1111.8],[-15073,-1097],[-15057,-1083],[-15091,-1050]])
  stoneGate(-15104,-1058,-15101.5,-1055.5)
  boundary([[-15101.5,-1055.5],[-15094,-1048]])
  path([f.point(5.31,-11.96),[-15095.9,-1106.3],[-15095,-1111]],1.54)
  path([[-15112,-1096],[-15109.6,-1093.3],[-15109.6,-1087],[-15106,-1083],
    [-15101,-1079]],1.33)
  path([f.point(7.11,10.86),[-15101,-1079],[-15102,-1069],[-15102.75,-1056.75],
    [-15108,-1051]],1.46)
  // C14 cross slab (NHLE 1052421) and six limestone chests. Ballow
  // and Kelly have panelled sides, the 1718/1731 chest reeded ends.
  const slab=site(0,0,...f.point(14.3,-10.42),.267)
  slab.box(0,.033,0,1.84,.146,.667,stone)
  slab.box(0,.119,0,1.48,.032,.092,trim)
  slab.box(-.44,.119,0,.089,.032,.47,trim)
  for(const [x,z,kind] of [[24.3,11.4,0],[21.7,8.95,0],[11.3,9.74,2],
    [3.62,13.69,1],[1.88,16.09,1],[3.29,26.14,0]]){
    const p=site(0,0,...f.point(x,z),.267)
    masonry(p,0,.476,0,1.76,.837,.814,stone)
    for(const y of [.157,.883])p.box(0,y,0,1.91,.121,.959,honey)
    for(const y of [.055,.991])p.box(0,y,0,2.01,.104,1.031,trim)
    if(kind)for(const k of sides){
      p.box(0,.521,.419*k,1.23,.57,.074,trim)
      p.box(0,.521,.443*k,1.11,.456,.049,stone)
      for(const j of sides){
        p.box(j*.756,.521,k*.419,.172,.604,.066,honey)
        if(kind===2)for(let i=-1;i<=1;i++)p.cyl(j*.756+i*.06,.521,k*.452,.031,.031,.612,trim,6)
      }
    }
    p.obstacle(0,0,2.01,1.03)
  }
  // Paired stones adjoining the path (NHLE 1052423), the second
  // dated 1696 beneath a scrolled pediment.
  for(const [x,z,high] of [[-15099.7,-1068.2,false],[-15099.7,-1067.1,true]]){
    const p=site(0,0,x,z,.267-pi/2)
    p.box(0,.434,0,.74,1.21,.164,stone)
    if(high){
      p.box(0,.555,.089,.581,.746,.056,honey)
      p.box(0,.555,.119,.502,.668,.033,stone)
      for(const k of sides)p.beam(k*.39,1.03,0,k*.132,1.249,0,.133,honey)
      p.ball(0,1.119,.043,.122,.163,.108,trim)
    }else p.cyl(0,1.016,0,.37,.37,.164,stone,14,0,pi/2)
    p.obstacle(0,0,.74,.18)
  }
  for(const [x,z,n] of [[-15115,-1081,4],[-15112,-1077,5],[-15098,-1076,5],
    [-15093,-1075,7],[-15088,-1072,4],[-15084,-1078,5],[-15077,-1080,5],[-15071,-1084,4]]){
    for(let i=0;i<n;i++){
      const p=site(0,0,x+.23*Math.sin(i+x),z+1.67*i,.267)
      const h=.76+.13*((i-z)%5),w=.296+.03*Math.cos(x+i)
      p.box(0,h/2-.14,0,.178,h+.28,2*w,honey)
      if(i%3)p.cyl(0,h,0,w,w,.176,honey,14,pi/2)
      else p.box(0,h,0,.203,.089,2*w+.095,trim)
      p.obstacle(0,0,.178,2*w)
    }
  }
  for(const [x,z,h] of [[-15111.3,-1088,7.41],[-15115,-1083,7.85],[-15108,-1081,6.67],
    [-15082,-1070,6.91],[-15075,-1095,5.41]])tree(g,x,z,h,0,true)
  broadleaf(g,-15105,-1080,7.34,true)
  broadleaf(g,-15067,-1082,8.15)
}

// OS 25-inch, BM by School and parcels 180, 183, 239 and 246.
// Ridge orientation from the EA composite DSM. Where there is no
// surviving elevation, infer timber openings and end stacks locally.
function range(ends,d,h,r,roof,shape='gable'){
  const f=run(...ends),w=f.w
  masonry(f,0,h/2-.86,-d/2,w,h+1.72,d-.32,stone)
  f.block(0,-d/2,w,d)
  f.back=face(f,0,-d,pi)
  for(const side of [f,f.back]){
    side.cut=facade(side,w,h,-1.72,(...args)=>masonry(side,...args,stone))
    side.box(0,.116,.026,w,.4,.114,honey)
    if(roof===thatch){
      side.box(0,h-.066,.148,w+.36,.394,.514,thatch)
      side.box(0,h-.233,.149,w+.33,.178,.412,'#776448')
    }else if(shape!=='cross')side.box(0,h-.086,.048,w,.124,.196,iron)
  }
  if(shape==='cross')pitch(face(f,0,-d/2,pi/2),0,h,0,d,w,r,roof,stone)
  else if(shape==='hip-left'){
    const l=-w/2-.171,b=w/2+.145,t=h+r
    const A=[l,h,.141],B=[b,h,.141],C=[b,h,-d-.141],D=[l,h,-d-.141]
    const ridge=[l+d/2,t,-d/2],end=[b,t,-d/2]
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(
      [A,B,end,A,end,ridge,D,C,end,D,end,ridge,D,A,ridge].flat(),3))
    geo.computeVertexNormals()
    const hip=new T.Mesh(geo,new T.MeshLambertMaterial({color:roof,side:T.DoubleSide}))
    hip.castShadow=hip.receiveShadow=true
    f.add(hip)
    for(const p of [A,D,end])f.beam(...p,...ridge,.158,roof)
    f.gable(w/2-.09,h,-d/2,.18,r,d,stone)
    f.box(-w/2,h-.06,-d/2,.39,.377,d+.49,roof)
  }
  else pitch(f,0,h,-d/2,w,d,r,roof,stone)
  if(roof===thatch){
    const cut=shape==='hip-left'?d/2:0
    f.box(cut/2,h+r+.057,-d/2,w+.28-cut,.32,.52,'#af9970')
    for(const k of sides)f.box(cut/2,h+r-.27,-d/2+k*.38,w+.31-cut,.24,.79,'#aa9268',0,0,k*Math.atan2(2*r,d))
  }
  return f
}

function windowAt(f,x,y,w=1.27,h=1.06,sash=false){
  const z=f.cut?.(x,y,w,h)??.029
  const frame=sash?framedSash:casements
  frame(f.box,x,y,0,w,h,glass,ivory,trim,sash?2:4,sash?4:3,1,z)
  f.box(x,y+h/2+.094,.036,w+.4,.18,.164,oak)
}

function door(f,x,paint=green,w=.95,h=2.06){
  const z=f.cut(x,h/2+.086,w,h)
  f.box(x,h/2+.086,z,w,h,.062,{inset:paint})
  for(const k of sides){
    f.box(x+k*(w/2+.047),h/2+.086,.018,.094,h,.146,ivory)
    for(const y of [.51,1.11,1.76]){
      f.box(x+k*w*.217,y,z+.05,w*.38,.542,.043,iron)
      f.box(x+k*w*.217,y,z+.069,w*.334,.495,.045,y>1.5?glass:paint)
    }
  }
  f.box(x,h+.166,.028,w+.46,.173,.184,oak)
  f.box(x,.062,.169,w+.36,.156,.462,trim)
  f.ball(x+w*.36,1,z+.12,.053,.053,.053,'#a68b43')
}

function stack(f,x,y,z,rock=false){
  masonry(f,x,y-.11,z,.979,2.43,.749,rock?honey:'#97583e',0,rock?'rubble':'brick')
  for(const u of [.69,1.08])f.box(x,y+u,z,1.11,.17,.87,rock?trim:'#7e4435')
  for(const k of sides){
    f.cyl(x+k*.223,y+1.38,z,.127,.159,.52,'#a86b4e',10)
    f.cyl(x+k*.223,y+1.61,z,.157,.157,.098,'#8f5138',10)
  }
}

export function house(ends,d,h,r,down,up,roof=slab,stacks='lr'){
  const f=range(ends,d,h,r,roof)
  for(const [y,row] of [[1.45,down],[h-(roof===thatch?1.17:1.01),up]]){
    for(let i=0;i<row.length;i++){
      const x=f.w*((i+.5)/row.length-.5),kind=row[i]
      if(kind==='-')continue
      if(kind==='d')door(f,x,i%2?green:oak)
      else{
        const sash=kind==='s'
        windowAt(f,x,y,Math.min(sash?1.08:1.32,f.w/row.length-.5),sash?1.41:1.05,sash)
        if(y>2)windowAt(f.back,-x,y,.98,.99)
      }
    }
  }
  for(const s of stacks){
    const x=(f.w/2-.57)*(s==='l'?-1:s==='r'?1:0)
    stack(f,x,h+r,-d/2,roof===thatch)
    if(roof!==thatch)f.cyl(x,h/2,.128,.057,.057,h,iron,8)
  }
  if(f.w>5)door(f.back,f.w/2-1.12,oak)
  return f
}

export function barn(ends,d,h=2.67,r=1.46,roof=tile){
  const f=range(ends,d,h,r,roof),n=Math.ceil(f.w/6.42)
  for(let i=0;i<n;i++){
    const x=f.w*((i+.5)/n-.5),w=Math.min(f.w/n-.63,h>3?2.79:1.58),y=h/2-.035
    const z=f.cut(x,y,w,h-.23)
    for(let j=0;j<8;j++)f.box(x+w*((j+.5)/8-.5),y,z,w/8-.012,h-.23,.083,oak)
    for(const v of [.38,h-.54])f.box(x,v,z+.054,w,.077,.067,iron)
    f.box(x,h-.114,.067,w+.41,.193,.22,honey)
  }
}

export function boundary(points,h=.98){
  for(let i=1;i<points.length;i++){
    const f=run(...points[i-1],...points[i])
    masonry(f,0,h/2-.49,0,f.w,h+.98,.382,honey)
    f.box(0,h,0,f.w+.086,.143,.457,stone)
    f.obstacle(0,0,f.w,.41)
  }
}

// School (NHLE 1284104) after 1858. Prints Online 4368895,
// Ducklington Schoolhouse and Duckpond. WODC p.3 for the mullions,
// high transoms and low curved forecourt wall. Wing divisions and
// the earlier glazing in the adjacent cottages inferred.
function school(){
  const f=range([-15148.3,-1092.61,-15134.8,-1081.41],7.36,3.63,4.08,slab)
  function classroom(side,x,w,n){
    const z=side.cut?.(x,2.302,w,2.021)??.042
    framedSash(side.box,x,2.302,0,w,2.021,glass,trim,honey,n,1,1,z)
    for(let i=0;i<=n;i++)side.box(x+w*(i/n-.5),2.302,.071,.114,2.053,.164,trim)
    for(const y of [1.733,2.165])side.box(x,y,z+.028,w,.039,.041,ivory)
    side.box(x,2.661,.076,w+.16,.123,.168,trim)
    side.box(x,3.404,.083,w+.44,.147,.246,trim)
  }
  for(const x of [-5.95,-2.36,2.36,5.95]){
    classroom(f,x,2.712,4)
    if(x<1)windowAt(f.back,-x,2.21,2.33,1.87)
  }
  masonry(f,0,1.81,.18,1.39,4.37,.72,stone)
  f.box(0,4.01,.175,1.54,.176,.847,trim)
  const bell=face(f,0,.54)
  for(const k of sides){
    bell.box(k*.512,4.89,-.36,.326,1.66,.72,stone)
    bell.beam(k*.773,5.54,.029,0,6.62,.029,.17,trim)
    bell.beam(k*.423,5.18,.051,0,5.89,.051,.144,trim)
    bell.box(k*.512,4.39,.032,.388,.147,.117,trim)
    f.box(k*.64,2.061,.193,.177,3.783,.812,honey)
  }
  bell.gable(0,5.56,-.361,.73,1.01,1.41,stone,pi/2)
  bell.box(0,5.43,-.334,.132,.61,.152,iron)
  bell.cyl(0,5.03,-.334,.12,.291,.439,'#7d5d35',12)
  bell.cyl(0,4.81,-.334,.31,.34,.077,iron,12)
  bell.ball(0,4.68,-.332,.095,.131,.095,iron)
  f.obstacle(0,.265,1.46,.58)
  const cottage=house([-15156.7,-1099.58,-15148.3,-1092.61],6.47,4.92,2.8,'wd-','www',slab,'l')
  const porch=face(cottage,3.34,1.94)
  masonry(porch,0,1.03,-.97,2.24,3.15,1.94,honey)
  porch.block(0,-.97,2.24,1.94)
  pitch(face(porch,0,-.97,pi/2),0,2.61,0,1.94,2.24,1.77,slab,stone)
  arch(porch,0,2.04,.64,.49,.112,.149,trim)
  for(let i=-4;i<=4;i++){
    const h=2.033+.451*Math.sqrt(1-i*i/21)
    porch.box(i*.131,h/2,.046,.126,h,.085,oak)
  }
  for(const y of [.441,1.67])porch.box(.212,y,.101,.719,.067,.064,iron)
  for(const k of sides){
    porch.box(k*.675,1.02,.065,.169,2.04,.16,trim)
    porch.beam(k*1.174,2.564,.107,0,4.449,.107,.146,trim)
  }
  path([cottage.point(...porch.point(0,0)),cottage.point(...porch.point(0,6.94))],1.53)
  path([cottage.point(0,0),cottage.point(0,9.69)],1.243)
  const end=face(f,f.w/2,-3.68,pi/2)
  for(const k of sides)classroom(end,k*1.716,2.318,3)
  const wing=range([...f.point(f.w/2,-7.36),...f.point(f.w/2,-14.26)],6.32,3.63,3.31,slab)
  classroom(wing,-.94,2.591,4)
  windowAt(wing.back,.44,2.16,1.51,1.94)
  stack(wing,-1.09,6.81,-3.16)
  const rear=face(wing,wing.w/2,-3.16,pi/2)
  lancet(rear,-.964,1.513,2.384,3.611,3,.986)
  for(const k of sides)rear.ball(-.964+k*1.33,4.141,.247,.169,.181,.169,honey)
  const doorFrame=face(rear,1.944,1.64)
  masonry(doorFrame,0,.94,-.82,2.14,3.12,1.64,stone)
  doorFrame.block(0,-.82,2.14,1.64)
  pitch(face(doorFrame,0,-.82,pi/2),0,2.5,0,1.64,2.14,1.31,slab,stone)
  arch(doorFrame,0,1.961,.579,.387,.147,.17,trim)
  for(let i=-4;i<=4;i++){
    const h=1.978+.349*Math.sqrt(1-i*i/21)
    doorFrame.box(i*.119,h/2,.072,.114,h,.111,oak)
  }
  for(const x of [-6.22,-2.09]){
    f.box(x,3.27,-7.435,.881,8.879,.74,stone)
    f.box(x,7.76,-7.435,.954,.146,.873,trim)
    f.cyl(x,8.091,-7.435,.141,.166,.571,'#a96847',9)
    f.obstacle(x,-7.435,.881,.74)
  }
  boundary([f.point(-18.99,.18),f.point(-18.99,5.83),f.point(-15.31,5.18)],.592)
  boundary([f.point(-13.12,4.93),f.point(-12.11,4.77)],.592)
  boundary([f.point(-9.58,4.38),f.point(-4.11,3.49),f.point(2.78,2.19),f.point(7.47,1.17),f.point(8.81,.51)],.536)
  for(const [x,z,h,c] of [[-18.23,2.71,1.44],[-16.53,3.344,1.238,'#d0a84c'],[-8.36,2.149,.89,'#ebe3bd'],
    [-6.43,2.396,.742],[-4.94,2.093,.827,'#b9554c'],[-2.15,1.513,.719,'#f3ca54'],[1.95,1.09,.685],[5.28,.649,.51,'#e59e52']]){
    shrub(f,x,z,h,c)
  }
}

function pond(g){
  const edge=[[-15166,-1064],[-15159,-1068],[-15151,-1071.2],[-15145,-1071.9],
    [-15139,-1071.2],[-15132,-1068.2],[-15131.4,-1065],[-15139.6,-1033.8],
    [-15147,-1036.6],[-15159.6,-1043.8],[-15161.3,-1050.1],[-15165,-1059]]
  const a=-15149,b=-1054,f=site(0,0,a,b)
  const level=Math.max(f.height,...edge.map(p=>heightAt(...world(...p))))+.08
  for(const [x,z,heading] of [[-7,2,.6],[-6.3,.8,.8],[-4.5,1.5,.4],[4,-6,2],[5,-5,2.3],[5.6,-6.3,2.14]]){
    const duck=face(f,x,z,heading),y=level-f.height
    duck.ball(0,y+.065,0,.297,.143,.153,ivory)
    duck.ball(.168,y+.179,0,.079,.136,.076,ivory)
    duck.ball(.203,y+.274,0,.098,.094,.082,ivory)
    duck.ball(.312,y+.255,0,.08,.021,.059,'#d99540')
    for(const k of sides)duck.ball(.247,y+.299,k*.068,.014,.014,.014,iron)
  }
  const shape=new T.Shape(edge.map(([x,z])=>new T.Vector2(x-a,b-z)))
  const pool=new T.Mesh(new T.ShapeGeometry(shape),new T.MeshPhongMaterial({
    color:'#687d78',specular:'#d1dcdf',shininess:18}))
  pool.rotation.x=-pi/2
  pool.position.y=level-f.height
  pool.receiveShadow=true
  f.add(pool)
  pondPlants(f,edge,a,b,level-f.height)
  parcel(edge,{colour:'#716548',priority:22,height:0})
  for(let i=0;i<edge.length;i++){
    const bank=run(...edge[i],...edge[(i+1)%edge.length]),y=level-bank.height
    bank.obstacle(0,.05,bank.w,.3)
    bank.box(0,y-.42,0,bank.w+.16,.942,.48,'#86795d')
    bank.box(0,y-.44,-.94,bank.w+.44,.37,2.08,'#778846',0,0,-.39)
    for(let j=0;j<bank.w;j+=.53){
      bank.ball(j-bank.w/2,y+.05,.15,.39,.077+.09*Math.cos(j*2)**2,.32,'#818354')
      if(i%3===0||j%6>3)continue
      for(let k=-2;k<=2;k++)bank.beam(j-bank.w/2,y,.161,j-bank.w/2+.119*k,y+.37+.21*Math.sin(j+k),.32,.042,'#7c803f')
    }
  }
  // The pond view in WODC p.3 has low bank growth extending over
  // the margin and a clear view to the school. Retain the open green.
  for(const [x,z,h] of [[-15158,-1069.1,1.19],[-15157,-1069.62,.91],
    [-15131,-1063,1.59],[-15133,-1054.71,1.21],[-15134,-1052.45,.86],
    [-15142,-1034,1.27],[-15144,-1034.4,.81],[-15162,-1050.3,.77]]){
    shrub(site(0,0,x,z),0,0,h)
  }
  willow(g,-15132.3,-1048.6,5.77)
  for(const p of [[-15174,-1076,6.67],[-15189,-1089,6.19],[-15173,-1013,6.94]]){
    broadleaf(g,...p,true)
  }
}

export function ducklington(g){
  parcel([[-15189,-1097],[-15124,-1077],[-15150,-1005],[-15191,-1025]],lawn)
  pond(g)
  school()
  church(g)
  bell()
  churchStreet(g)
  approach(g)
  northYards(g)
  eastCloses(g)
  millLane(g)
  millFields(g)
  millMeadows(g)
  millFootbridge()
  villageBridges()
  farmCourts(g)
  eastMeadows(g)
  close(g)
}

// The Bell, NHLE 1052425. Courtyard view looking at the thatch,
// casements below the eaves and the loft shutters in the return.
// Use the OS elbow behind the neighbouring cottages, not the later
// filling of the yard. Sign and original timberwork conjectural.
function bell(){
  const main=range([-15167,-1110.1,-15149.91,-1120.71],5.47,4.83,3.37,thatch)
  stack(main,-9.19,8.21,-2.735,true)
  for(const x of [-6.11,-.89,3.09]){
    windowAt(main,x,3.661,1.477,1.169)
    windowAt(main.back,-x,3.633,1.139,1.034)
  }
  for(const x of [-5.81,-2.52,3.026])windowAt(main,x,1.427,1.655,1.329)
  door(main,.162,green,1.17,2.204)
  door(main.back,4.28,oak)
  main.sign('THE BELL',.162,2.738,.138,3.226,.469,green,trim)
  masonry(main,-8.49,.667,.662,1.817,2.43,1.418,honey)
  main.box(-8.49,2.154,.652,2.062,.162,1.85,slab,0,0,.347)
  main.obstacle(-8.49,.662,1.817,1.418)
  for(const x of [-7.01,-4.28,1.668])shrub(main,x,.677,1.177,'#c76d53')
  const bench=face(main,-5.38,1.181)
  for(const x of [-.993,.993]){
    bench.box(x,.151,0,.132,.626,.437,oak)
    bench.beam(x,.217,-.181,x,1.064,-.318,.112,oak)
  }
  for(const z of [-.147,.072])bench.box(0,.511,z,2.44,.093,.208,oak)
  for(const y of [.769,1.017])bench.box(0,y,-.277,2.47,.199,.082,oak)
  bench.obstacle(0,0,2.47,.48)
  const wing=range([-15145.21,-1113.14,-15149.91,-1120.71],5.33,5.23,2.74,slab)
  door(wing,-2.62,green,1.21,2.25)
  for(const x of [-2.62,0,2.61]){
    if(x!==-2.62)windowAt(wing,x,1.51,1.06,1.34,true)
    windowAt(wing,x,4,1.34,1.61)
    for(let j=0;j<13;j++)wing.box(x,3.28+.121*j,.064,1.32,.101,.105,ivory,0,0,.37)
  }
  parcel([[-15177,-1101],[-15168,-1112],[-15149,-1121],[-15142,-1111],[-15157,-1098]],gravel)
  // The cottages adjoining the school in NHLE 1284104. No.25's
  // pointed doorcase in the short return overlooks the lane.
  house([-15175.1,-1110.91,-15165.04,-1100.48],5.32,4.71,2.41,'wdwwdw','wwww',slab,'lc')
  const cottage=house([-15167.42,-1094.02,-15162.39,-1099.43],3.57,4.902,2.266,'w-w','ww',slab,'l')
  lancet(cottage,0,.039,1.104,2.941,1,.907)
  for(let i=-4;i<=4;i++)cottage.box(i*.113,1.061,.179,.107,2.081,.072,oak)
  for(const y of [.471,1.791])cottage.box(-.124,y,.233,.731,.065,.066,iron)
  for(const k of sides)cottage.ball(k*.173,2.466,.169,.159,.176,.097,trim)
  cottage.ball(0,2.687,.17,.149,.161,.098,trim)
  for(const h of [.28,2.174])cottage.box(0,h,.235,1.124,.129,.116,h===.28?oak:trim)
  const end=face(cottage,-cottage.w/2,-1.785,-pi/2)
  for(const y of [1.48,3.891])windowAt(end,0,y,1.273,1.172)
  boundary([[-15157.5,-1100.2],[-15146,-1112.3]])
  path([[-15173,-1093],[-15169,-1098],[-15163,-1101],[-15158,-1105]],2.81)
  const sign=site(0,0,-15162.7,-1092.6,.4)
  sign.cyl(0,1.77,0,.078,.106,4.03,oak,10)
  sign.box(.47,3.61,0,1.33,.098,.142,oak)
  sign.obstacle(0,0,.22,.22)
  for(const k of sides)sign.sign('BELL',.57,3.11,k*.056,1,.7,green,trim,k>0?0:pi)
  sign.box(.57,3.11,0,1.04,.75,.105,oak)
  for(const x of [.29,.85])sign.box(x,3.57,0,.026,.27,.026,iron)
}

// A small flowering shrub. Vary the sprays below the eaves and
// against walls. Varieties, colours and vigour are interpretive.
function shrub(f,x,z,h,flower){
  for(let i=0;i<5;i++){
    const t=i*2.4+x,a=x+.28*h*Math.cos(t),b=z+.203*h*Math.sin(t)
    const y=h*(.56+.184*Math.sin(t*1.53))
    f.beam(x,-.069,z,a,y,b,.054,oak)
    f.ball(a,y,b,.293*h,.347*h,.291*h,['#627242','#465931','#70803d'][i%3])
    if(flower)for(const k of sides){
      f.ball(a+.176*h*k,y+.148*h,b+.213*h,.068,.047,.055,flower)
      f.ball(a+.137*h*k,y+.199*h,b+.226*h,.044,.061,.042,flower)
    }
  }
}

// Church Farmhouse and Church View, NHLE 1052419. WODC pp.4–5
// for the ridge, external gable stack and fenced garden. Keep the
// two late C19/early C20 casements and omit the later dormers.
function churchFarm(g){
  const farm=range([-15098.75,-1135.25,-15086.45,-1122.73],5.74,3.04,3.91,thatch,'hip-left')
  const w=farm.w
  parcel([farm.point(-w/2,0),farm.point(w/2,0),farm.point(w/2,2.29),
    farm.point(-w/2,2.29)],{colour:'#7d8447',height:.134,priority:14})
  for(const x of [-7.12,-3.17,2.79,6.14]){
    windowAt(farm,x,1.412,x<0?1.237:1.59,1.131)
    windowAt(farm.back,-x,1.46,1.219,1.041)
  }
  for(const x of [-5.28,.04]){
    door(farm,x,oak)
    door(farm.back,-x,green)
    path([farm.point(x,.13),farm.point(x,3.21)],.967)
  }
  stack(farm,.82,7.13,-2.87,true)
  stack(farm,-5.06,6.69,-2.87)
  for(let i=0;i<16;i++){
    const x=-w/2+3.19+i*.929
    farm.beam(x,6.84,-2.43,x+.463,6.68,-2.339,.068,'#7d6047')
    farm.beam(x+.463,6.68,-2.339,x+.928,6.84,-2.43,.068,'#7d6047')
  }
  const end=face(farm,farm.w/2,-2.87,pi/2)
  for(const y of [1.48,4.48]){
    windowAt(end,-1.43,y,1.11,1.05)
    end.box(-1.43,y,.126,.148,1.09,.144,trim)
  }
  masonry(end,.19,3.79,.311,1.19,9.24,.669,honey)
  for(const y of [3.31,5.44,7.93,8.41])end.box(.19,y,.31,1.29,.123,.779,trim)
  end.cyl(.19,8.68,.287,.098,.141,.44,'#ad6544',12)
  end.obstacle(.19,.311,1.19,.669)
  const wing=house([...farm.point(4.31,-16.75),...farm.point(4.31,-5.74)],4.43,3.21,2.82,'dww','',slab,'l')
  masonry(wing,3.22,.68,.71,2.32,1.954,1.523,honey)
  wing.box(3.22,1.899,.72,2.56,.16,1.91,slab,0,0,.314)
  wing.obstacle(3.22,.71,2.32,1.52)
  barn([...farm.point(1.34,-16.49),...farm.point(1.34,-10.72)],2.97)
  for(const [a,b] of [[-8.71,-5.93],[-4.62,-.638],[.716,8.59]]){
    const n=Math.ceil((b-a)/.168)
    for(let i=0;i<=n;i++){
      const x=a+(b-a)*i/n
      farm.box(x,.456,2.31,.119,1.217,.078,oak)
      farm.gable(x,1.056,2.31,.081,.082,.118,oak,pi/2)
    }
    for(const y of [.293,.812])farm.box((a+b)/2,y,2.243,b-a,.116,.081,oak)
    farm.obstacle((a+b)/2,2.289,b-a,.128)
  }
  for(const [x,h,c] of [[-7.95,1.36],[-6.45,.91,'#dca247'],[-3.72,1.41],[-1.71,2.08],
    [1.41,1.24,'#9a4145'],[3.08,.913,'#d98976'],[4.97,1.13],[7.45,1.68,'#f4e1b7']]){
    shrub(farm,x,1.049,h,c)
  }
  for(const x of [-7.97,-3.7,-1.67,4.72,7.43])broadleaf(g,...farm.point(x,1.33),1.71+.42*Math.cos(x),true)
  boundary([farm.point(-w/2,.02),farm.point(-w/2,-11.87),farm.point(-w/2,-21.16)],1.117)
  for(const [x,z,h] of [[-7.62,-9.8,5.34],[-5.67,-15.84,6.14],[-.83,-18.04,5.81]]){
    broadleaf(g,...farm.point(x,z),h,true)
  }
}

// Lynden House, NHLE 1284118 (datestone 1661), and the service
// range east of it. The three bays face the street despite the
// original entrance being at the back. Stair glazing and roof
// finish are reconstructed before the C20 dormer and retiling.
function lynden(){
  const f=range([-15190.62,-1197.16,-15178.36,-1192.31],5.14,5.06,3.01,slab)
  for(const k of sides){
    for(const y of [1.493,3.949]){
      const x=4.163*k,z=f.cut(x,y,1.859,1.304)
      framedSash(f.box,x,y,0,1.859,1.304,glass,ivory,trim,6,3,1,z)
      for(const j of sides)f.box(x+j*.31,y,z+.038,.097,1.327,.109,ivory)
      f.box(x,y+.769,.029,2.231,.21,.206,oak)
      windowAt(f.back,-x,y,1.321,1.097)
    }
    shrub(f,k*2.544,.773,1.113,k<0?'#d89962':null)
  }
  door(f.back,0,green,1.08,2.119)
  windowAt(f.back,0,3.921,1.234,1.138)
  stack(f,5.977,8.074,-2.57,true)
  const stair=face(f,0,1.687)
  masonry(stair,0,1.864,-.844,2.92,6.391,1.687,stone)
  stair.block(0,-.844,2.92,1.687)
  pitch(face(stair,0,-1.341,pi/2),0,5.062,0,2.682,2.92,1.846,slab,stone)
  windowAt(stair,0,2.817,1.163,1.931)
  const service=house([-15178.36,-1192.31,-15167.55,-1188.03],5.14,4.63,2.81,'wdww','www',slab,'')
  stack(service,-.761,7.44,-2.57,true)
}

function churchStreet(g){
  churchFarm(g)
  house([-15128.3,-1124.5,-15121.8,-1130.04],6,4.71,2.83,'wdw','ww',slab,'r')
  boundary([[-15120,-1129],[-15107,-1115],[-15115,-1105]])
  boundary([[-15126,-1120],[-15134,-1111],[-15130,-1107]])
  house([-15162.67,-1131.24,-15145.52,-1152.83],5.16,4.69,2.62,'wdwwdwwdw','wwwwww',slab,'lcr')
  house([-15160.89,-1132.66,-15148.31,-1121.98],5.14,3.81,2.93,'dwww','',thatch,'l')
  house([-15175.92,-1140.58,-15165.73,-1151.19],5.12,4.81,2.61,'wdwdw','wwww',slate)
  barn([-15174.28,-1138.84,-15181.62,-1130.65],4.31)
  barn([-15186.77,-1124.69,-15179.72,-1119.55],4.22)
  barn([-15167.09,-1153.8,-15162.23,-1160.7],4.49)
  barn([-15162,-1167,-15177,-1172],4.36,3.36,2.18,slab)
  house([-15180,-1154,-15194,-1160],5.62,4.66,2.53,'wdww','www',slab)
  barn([-15193,-1168,-15200,-1171],3.83)
  house([-15213.95,-1114.21,-15208.73,-1120.79],5.23,4.38,2.63,'dww','ww',tile,'l')
  path([[-15199,-1100],[-15178,-1122],[-15168,-1132],[-15154,-1165]],2.74)
  boundary([[-15232,-1122],[-15217,-1114]])
  boundary([[-15205,-1108],[-15199,-1105],[-15176,-1130]])
  boundary([[-15189,-1109],[-15182,-1105],[-15177,-1110]])
  // No.7, NHLE 1052420. Refacing of c.1800 and L return,
  // before the C20 two-storey bay, dormers and replacement tiles.
  house([-15210,-1205,-15198,-1200],6.21,5.61,3.07,'sds','sss',slab)
  house([-15196,-1207,-15191,-1216],4.45,5.12,2.49,'wdw','ww',slab,'r')
  house([-15231.71,-1212.86,-15215,-1207.25],5.39,4.75,2.72,'wdwwdw','www',thatch)
  barn([-15216,-1213.4,-15214,-1219],4.53)
  barn([-15194,-1199,-15189,-1207],3.48)
  lynden()
  house([-15171.43,-1202.26,-15164.38,-1200.05],5.88,4.42,3.42,'dww','ww',thatch,'r')
  house([-15155.14,-1200.33,-15143.64,-1193.02],5.73,5.1,2.74,'sds','sss',slate)
  house([-15133.5,-1178.51,-15126.8,-1189.03],4.58,4.51,2.63,'wdww','ww',slab)
  barn([-15139,-1197,-15132,-1209],4.68)
  barn([-15126,-1196,-15121,-1205],5.17)
  house([-15110,-1195,-15091,-1191],6.29,4.8,2.46,'wdwwdw','wwww',slab)
  barn([-15115,-1199,-15119,-1207],4.36)
  house([-15124,-1160,-15112,-1169],4.63,4.91,2.66,'wdww','www',slate)
  barn([-15099,-1158,-15091,-1167],4.71)
  house([-15060,-1148,-15043,-1161.6],5.77,4.69,2.88,'wdwwdw','wwww',slab,'lcr')
  house([-15066,-1184,-15060,-1199],6.41,4.87,2.69,'wdw','www',slate)
  barn([-15057,-1202,-15041,-1195],3.64)
  house([-15021,-1164,-15009,-1172],5.22,4.87,2.47,'wwdw','www',slab)
  barn([-15013,-1177,-15014,-1189],5.37)
  path([[-15138,-1186],[-15134,-1192],[-15131,-1197],[-15127,-1214]],2.56)
  parcel([[-15147,-1182],[-15126,-1210],[-15106,-1200],[-15126,-1173]],gravel)
  for(const p of [[-15183,-1121,7],[-15121,-1094,9],[-15046,-1185,9],[-15080,-1151,8],[-15113,-1143,7],[-15107,-1160,8],[-15175,-1180,6],[-15192,-1138,9],[-15214,-1157,8]])tree(g,...p)
}

// The west approach. OS 25-inch 189, 182, 183 and Baptist Chapel.
// The tiny chapel is on the northern back lane. Window spacing,
// stable doors and the inn's lettering inferred.
function approach(g){
  house([-15682.08,-1621.89,-15705.66,-1604.2],5.08,4.88,2.56,'wdwdwwdw','wwwwww',slab,'lcr')
  house([-15708.7,-1620.38,-15692.07,-1633.5],4.51,4.56,2.32,'wdwdw','wwww',tile)
  house([-15731.22,-1621.43,-15707.86,-1643.49],4.31,4.52,2.21,'wdwwdwwdw','wwwwww',slate,'lcr')
  house([-15665.41,-1584.44,-15678.04,-1562.74],4.79,4.75,2.46,'wdwwdwwdw','wwwwww',slab,'lcr')
  barn([-15690,-1589,-15680,-1577],4.31)
  path([[-15668,-1615],[-15680,-1609],[-15701,-1598],[-15729,-1626]],2.23)
  path([[-15710,-1613],[-15687,-1634],[-15683,-1643]],2.33)
  path([[-15669,-1589],[-15676,-1577],[-15690,-1573]],2.67)
  const chapel=range([-15484.47,-1454.8,-15479.26,-1452.68],6.12,4.13,2.71,slate,'cross')
  door(chapel,0,oak,1.17,2.24)
  for(const k of sides){
    lancet(chapel,k*1.64,1.34,.68,2.07,1,.61)
    chapel.beam(k*2.88,4.13,.107,0,6.94,.107,.138,ivory)
    const flank=face(chapel,k*chapel.w/2,-3.06,k*pi/2)
    for(const x of [-1.33,1.33])lancet(flank,x,1.33,.97,2.11,2,.64)
  }
  chapel.sign('BAPTIST CHAPEL',0,4.44,.195,2.25,.429,trim,iron)
  barn([-15459.74,-1443.6,-15456.6,-1450.97],4.18)
  house([-15437.71,-1416.59,-15457.46,-1424.66],5.31,4.69,2.57,'wwdwdw','wwww',slab)
  barn([-15461,-1418,-15467,-1406],3.92)
  barn([-15457,-1392,-15465,-1396],4.39)
  house([-15448.67,-1388.48,-15443.35,-1400.22],6.31,4.66,3.29,'wdww','www',thatch,'l')
  house([-15439.38,-1383.44,-15433.22,-1398],5.27,4.58,2.71,'wwdwdw','wwww',slab)
  barn([-15433,-1377,-15429,-1387],3.71)
  house([-15375.4,-1389.7,-15387.17,-1394.52],5.72,5.01,2.83,'sds','sss',slab)
  barn([-15386,-1350,-15382,-1358],3.99)
  barn([-15358,-1358,-15356,-1367],4.65)
  // 267. The hatched ranges turn back from the road, with a
  // through yard towards the rear lane. Door positions inferred.
  house([-15344.04,-1349.12,-15338.6,-1370.7],4.54,4.79,2.47,'wdwwdw','wwww',slab,'lc')
  house([-15349,-1345.1,-15333,-1340.83],4.61,4.88,2.46,'wwdww','wwww',slate,'r')
  barn([-15327,-1335.8,-15315,-1335.1],4.72)
  barn([-15327,-1389,-15323,-1398],3.73)
  stricklandArms()
  house([-15302.17,-1324.1,-15298.24,-1349.41],6.27,4.69,2.66,'wdwwdwwdw','wwwwww',slab,'lcr')
  barn([-15292,-1332,-15288,-1346],4.15)
  barn([-15303,-1316,-15302,-1320],5.11)
  house([-15322,-1285,-15340,-1290],4.36,4.83,2.39,'wdwwdw','wwww',slate)
  house([-15306.71,-1258.39,-15328.68,-1271.47],4.99,4.67,2.45,'wdwwdwwd','wwwww',slab,'lcr')
  barn([-15330,-1264,-15336,-1254],4.23)
  barn([-15316,-1238,-15337,-1247],4.04)
  house([-15321,-1225,-15347,-1235],5.61,4.6,2.52,'wdwwdwwdw','wwwwww',slate,'lcr')
  house([-15305.85,-1204.9,-15320.85,-1213.9],5.46,4.72,2.65,'wwdwdw','wwww',slab)
  barn([-15322,-1220,-15310,-1215],4.14)
  house([-15292.7,-1255.84,-15281.66,-1244.26],5.68,4.92,2.84,'wdww','www',slab)
  barn([-15293,-1257,-15281,-1269],3.31)
  house([-15261,-1235,-15248,-1250],5.04,4.81,2.58,'wwdwdw','wwww',slab)
  barn([-15244,-1249,-15234,-1240],4.45)
  house([-15245,-1221,-15232,-1237],4.83,4.87,2.44,'wdwwdw','wwww',tile)
  house([-15290,-1197,-15276,-1217],5.62,4.92,2.64,'wdwwdwwdw','wwwwww',slab,'lcr')
  barn([-15275,-1215,-15263,-1211],3.72)
  barn([-15288,-1192,-15276,-1185],4.07)
  barn([-15265,-1198,-15258,-1208],3.95)
  parcel([[-15348,-1318],[-15333,-1339],[-15314,-1337],[-15319,-1299]],gravel)
  parcel([[-15284,-1182],[-15256,-1208],[-15210,-1189],[-15240,-1126],[-15284,-1157]],pasture)
  boundary([[-15311,-1257],[-15322,-1239]])
  boundary([[-15345,-1237],[-15333,-1260]])
  boundary([[-15471,-1396],[-15436,-1381],[-15414,-1371]])
  boundary([[-15396,-1361],[-15387,-1354]])
  boundary([[-15303,-1291],[-15300,-1312]])
  for(const p of [[-15730,-1648,8],[-15696,-1589,9],[-15620,-1559,7],[-15495,-1408,9],
    [-15411,-1404,7],[-15399,-1395,10],[-15385,-1375,9],[-15359,-1336,8],[-15317,-1322,7],
    [-15302,-1279,7],[-15342,-1246,7],[-15270,-1235,8],[-15251,-1175,9],[-15235,-1140,7]])tree(g,...p)
}

// Strickland Arms, NHLE 1052427. C17 through-passage house, attic
// casements, brick end stack and c.1850 return. The OS PH label and
// angled pair of ridges on the EA 1 m DSM put it at the back of 267.
// Old entry and hanging board inferred. Omit the C20 porch.
function stricklandArms(){
  const f=range([-15344.4,-1318.17,-15355.79,-1324.63],6.36,3.35,3.7,thatch)
  door(f,0,green)
  windowAt(f,-4.27,1.35,1.52,1.26)
  windowAt(f,4.27,1.42,1.12,1.56,true)
  stack(f,5.84,7.09,-3.18)
  for(const x of [-4.27,0,4.27]){
    const dormer=face(f,x,.463)
    masonry(dormer,0,3.74,-.76,2.03,1.69,1.56,stone)
    pitch(face(dormer,0,-.82,pi/2),0,4.52,0,1.95,2.04,.91,thatch,stone)
    framedSash(dormer.box,0,3.84,.05,1.72,.99,glass,ivory,honey,3,2,1,.036)
    for(const k of sides)dormer.box(k*.289,3.84,.125,.073,1.06,.097,ivory)
    dormer.box(0,4.42,.089,1.97,.129,.19,oak)
  }
  door(f.back,0,oak)
  const wing=house([-15338.1,-1317.43,-15335.13,-1331.45],4.54,4.11,2.53,'wdww','www',slab,'r')
  wing.sign('STRICKLAND ARMS',0,2.52,.092,4.69,.392,green,trim)
  const bench=face(wing,-4.21,.81)
  for(const k of sides){
    bench.box(k*1.04,.164,0,.17,.61,.38,oak)
    bench.box(0,.503,k*.112,2.53,.127,.207,'#786049')
  }
  bench.obstacle(0,0,2.52,.47)
  barn([-15341.65,-1332.98,-15336.84,-1331.74],2.72,2.54,1.38,slab)
  parcel([[-15349,-1332],[-15317,-1334],[-15321,-1306],[-15352,-1321]],gravel)
  path([[-15312,-1329],[-15328,-1327],[-15339,-1336],[-15349,-1326]],2.36)
  boundary([[-15317,-1311],[-15329,-1314],[-15341,-1318]],.83)
  const sign=run(-15322.3,-1322,-15320.3,-1322)
  sign.box(0,1.68,0,.17,4.17,.17,oak)
  sign.box(.72,3.63,0,1.87,.14,.13,oak)
  sign.beam(0,3.15,0,.55,3.63,0,.089,oak)
  for(const x of [.53,1.33])sign.box(x,3.43,0,.035,.4,.035,iron)
  sign.box(.93,2.8,0,1.34,.95,.118,green)
  for(const k of sides){
    sign.sign('STRICKLAND',.93,2.97,k*.069,1.23,.29,green,trim,k>0?0:pi)
    sign.sign('ARMS',.93,2.64,k*.069,.86,.25,green,trim,k>0?0:pi)
  }
  sign.obstacle(0,0,.19,.19)
}

// NHLE 1052426, Old Rectory. Two tripartite sashes, C19 dormers
// and round-headed stair light. The C20 window in the former entry
// is omitted. Reconstruct the three parallel roof ridges.
function rectory(){
  const f=house([-15100,-958.1,-15087.33,-964.98],5.46,6.06,2.84,'-d-','',slab,'')
  stack(f,0,8.9,-2.73,true)
  for(const k of sides){
    const x=k*3.52
    for(const y of [1.56,4.75]){
      windowAt(f,x,y,1.09,1.65,true)
      for(const j of sides)windowAt(f,x+j*.941,y,.554,1.65,true)
    }
    const dormer=face(f,x,-.55)
    dormer.box(0,7.02,-.683,1.55,1.69,1.37,honey)
    pitch(face(dormer,0,-.685,pi/2),0,7.79,0,1.37,1.55,.79,slab,stone)
    windowAt(dormer,0,7.08,.94,1.08)
  }
  range([...f.point(-f.w/2,-5.46),...f.point(f.w/2,-5.46)],3.46,6.02,2.12,slab)
  const back=house([...f.point(f.w/2,-14.38),...f.point(-f.w/2,-14.38)],5.46,5.92,2.72,'sds','sss',slab,'')
  stack(back,0,8.64,-2.73,true)
  const stair=face(back,-back.w/2,-2.73,-pi/2)
  windowAt(stair,0,3.35,1.21,3.39,true)
  arch(stair,0,5.04,.69,.69,.153,.18,trim)
  house([-15093.4,-976.48,-15074.31,-986.89],5.74,5.37,2.53,'ssdsds','sssss',slate,'lr')
  path([[-15149,-974],[-15137,-969],[-15116,-981],[-15092,-988],[-15087,-980]],3.12)
  path([[-15109,-975],[-15103,-960],[-15094,-957]],1.66)
}

// OS 1899, Oxfordshire XXXI.16 and XXXII.13, Ashbrook map pack
// (Envirocheck 354628358_1_1), A13 p.3. Use the L before the further
// roadside extension shown in 1921. Historic England 767235 records
// corn milling. Modern EA DSM shows replacement roofs here. Heights,
// hoist, internal wheel, fenestration and store uses are inferred.
function millRace(f,water){
  // Cross-shaft spanning the stone cheeks of the race. Keep a
  // working gap between the timber floats and the lintel above.
  const wheel=face(f,2.34,-9.12),axis=water+1.325
  wheel.cyl(0,axis,0,.191,.217,5.66,iron,12,0,pi/2)
  for(const k of sides){
    masonry(wheel,0,axis-.961,k*2.306,.94,1.69,.496,honey)
    wheel.box(0,axis-.064,k*2.308,1.17,.24,.557,oak)
    wheel.cyl(0,axis,k*2.024,.269,.269,.207,iron,12,0,pi/2)
    wheel.cyl(0,axis,k*1.069,.397,.412,.198,iron,16,0,pi/2)
    for(let j=0;j<8;j++){
      const t=pi*j/4
      wheel.beam(0,axis,k*1.06,1.986*Math.cos(t),axis+1.986*Math.sin(t),k*1.06,.173,oak)
      wheel.ball(.322*Math.cos(t),axis+.322*Math.sin(t),k*1.171,.047,.047,.051,honey)
    }
  }
  for(let i=0;i<24;i++){
    const t=pi*i/12,X=Math.cos(t),Y=Math.sin(t)
    wheel.box(X*2.093,axis+Y*2.093,0,.44,.133,2.419,i%2?oak:'#755235',0,t+.17)
    for(const k of sides){
      wheel.box(X*1.957,axis+Y*1.957,k*1.04,.219,.535,.18,oak,0,t)
      wheel.box(X*2.035,axis+Y*2.035,k*1.14,.064,.541,.039,iron,0,t)
      wheel.cyl(X*1.937,axis+Y*1.937,k*1.164,.041,.041,.057,iron,7,0,pi/2)
    }
  }
  // The headrace is to the west, the discharge faces the bridge.
  const rack=face(f,-5.59,-9.12,-pi/2)
  for(let i=-11;i<=11;i++)rack.box(i*.202,water+.247,.03,.052,1.76,.059,iron,0,0,-.32)
  for(const k of sides){
    rack.box(k*2.394,water+.271,0,.182,2.694,.208,oak)
    rack.box(0,water+.247+k*.701,-k*.234,4.819,.126,.095,iron)
    const p=face(f,4.76*k,-9.12,k*pi/2)
    p.box(0,3.186,.057,5.61,.236,.314,oak)
    for(const j of sides){
      masonry(p,j*2.562,-.578,.788,.529,1.927,1.758,honey)
      p.box(j*2.562,.418,.799,.619,.143,1.926,trim)
      p.box(j*2.562,3.032,.139,.423,.229,.416,honey)
      p.obstacle(j*2.562,.799,.607,1.902)
    }
  }
}

function mill(g){
  // The western terrace on 58 still has a single long ridge on LiDAR.
  const row=house([-14936,-799,-14910.5,-779.4],8.02,4.76,2.89,
    'wdwdwdwdwdwd','wwwwww',slab,'lcr')
  for(const k of sides)stack(row,k*5.36,7.65,-4.01)
  for(let j=-3;j<=3;j++){
    const x=row.w*j/6
    boundary([row.point(x,.4),row.point(x,5.68)],.78)
    if(j<3)path([row.point(x+3.98,.18),row.point(x+3.98,8.35)],1.08)
  }
  barn([-14913,-807,-14907,-800],3.74)
  barn([-14908,-798,-14913,-793],3.86,2.35,1.32,slab)
  windlass(-14894,-766,.38)
  // Long ridge across the leat. Reference the dry east bank for the
  // sill, leaving a clear transverse wheel opening under the north end.
  const turn=.294
  const f=site(8,0,-14863.5+8*Math.cos(turn),-786.2+8*Math.sin(turn),turn)
  const water=windrushLevel(-796)-f.height
  masonry(f,0,4.04,2.79,9.48,12.02,18.14,stone)
  masonry(f,0,6.64,-9.12,9.48,6.82,5.68,stone)
  for(const k of sides){
    masonry(f,0,.59,-9.12+k*2.66,9.48,5.28,.39,honey)
  }
  f.block(0,0,9.48,23.8)
  pitch(face(f,0,0,pi/2),0,10.05,0,23.94,9.48,3.66,slab,stone)
  const wing=range([...f.point(-13.84,11.86),...f.point(-4.74,11.86)],7.12,5.01,2.84,slab)
  door(wing,1.83,oak,1.28)
  wing.box(1.83,2.598,.42,1.84,.141,1.019,slab,0,0,.275)
  for(const k of sides)wing.beam(1.83+.714*k,1.931,.106,1.83+.714*k,2.51,.785,.099,oak)
  const wingEnd=face(wing,-wing.w/2,-3.56,-pi/2)
  for(const x of [-1.612,1.612])windowAt(wingEnd,x,1.54,1.26,1.39)
  windowAt(wingEnd,-.57,3.91,1.04,1.23)
  windowAt(wing,-1.91,1.52,1.48,1.43)
  for(const x of [-1.91,1.83])windowAt(wing,x,3.82)
  stack(wing,-3.82,7.85,-3.56)
  millRace(f,water)
  for(const k of sides){
    const side=face(f,k*4.75,0,k*pi/2)
    side.box(0,9.919,.118,24.08,.173,.236,iron)
    for(const j of sides){
      const x=j*11.266,h=j===k?6.67:9.92
      side.cyl(x,9.92-h/2,.171,.067,.067,h,iron,8)
      for(const y of [4.144,7.834])side.box(x,y,.137,.247,.096,.272,iron)
    }
    for(const x of [-9.18,-5.25,4.23,9.31]){
      for(const y of [1.81,4.96,8.33]){
        if(y<4&&(x*k>6||k<0&&x< -4))continue
        windowAt(side,x,y,.991,1.47)
      }
    }
    for(const y of [1.41,4.87,8.2]){
      for(let i=-4;i<=4;i++)side.box(i*.188,y,.067,.184,2.54,.127,oak)
      for(const h of [-.89,.89])side.box(0,y+h,.153,1.75,.117,.064,iron)
      for(const j of sides){
        side.box(j*.927,y,.092,.168,2.61,.191,honey)
        side.beam(j*.768,y-.772,.151,j*.063,y+.773,.151,.097,'#896c48')
      }
      side.box(0,y+1.387,.128,2.376,.238,.317,oak)
      side.box(0,y-1.298,.129,2.199,.147,.368,stone)
    }
    const end=face(f,0,k*11.97,k===1?0:pi)
    for(const x of [-3.07,0,3.07])for(const y of [4.87,8.16])windowAt(end,x,y,1.21,1.44)
    if(k>0)for(const x of [-3.07,0,3.07])windowAt(end,x,1.66,1.21,1.44)
    // Loft vent and iron wall plates at the floor beams.
    end.box(0,11.209,.059,1.381,1.693,.12,iron)
    for(let i=-5;i<=5;i++)end.box(0,11.209+i*.137,.16,1.289,.109,.119,'#6e533d',0,0,.51)
    for(const j of sides){
      end.box(0,11.209+j*.897,.149,1.74,.164,.251,honey)
      end.beam(j*4.89,10.043,.169,0,13.826,.169,.162,trim)
      end.box(j*4.451,6.694,.057,.601,6.562,.163,honey)
      for(const y of [3.412,6.681,9.71]){
        end.box(j*1.543,y,.036,.098,.635,.104,iron,0,.114)
        end.cyl(j*1.543,y,.116,.124,.119,.134,iron,8,0,pi/2)
      }
    }
  }
  const hood=face(f,4.74,0,pi/2)
  hood.box(0,10.86,.785,2.39,2.74,1.74,oak)
  pitch(face(hood,0,.77,pi/2),0,12.23,0,1.84,2.41,1.09,slate,oak)
  for(const k of sides)hood.beam(k*1.06,8.34,.03,k*1.06,9.68,1.61,.144,oak)
  hood.box(0,10.91,1.69,1.72,2.23,.073,iron)
  hood.box(0,11.85,2.05,.19,.19,1.21,oak)
  hood.cyl(0,11.726,2.47,.191,.191,.112,iron,14,0,pi/2)
  hood.cyl(0,11.726,2.545,.059,.059,.076,honey,9,0,pi/2)
  for(const k of sides)hood.cyl(k*.165,8.15,2.47,.027,.027,7.19,'#947249',6)
  hood.cyl(0,4.57,2.47,.171,.171,.17,iron,12,0,pi/2)
  hood.ball(0,3.783,2.47,.306,.526,.319,'#c5ac81')
  hood.cyl(0,4.32,2.47,.118,.071,.194,'#947249',9)
  // Sacks on a timber platform beneath the loading bay.
  const staging=face(f,6.04,2.3,pi/2)
  for(const x of [-1.21,1.21])staging.box(x,.041,0,.18,.48,1.26,oak)
  for(let i=-3;i<=3;i++)staging.box(0,.321,i*.192,3.18,.095,.182,'#876e50')
  for(let j=0;j<5;j++){
    const x=.622*(j-2),z=.22*Math.cos(j)
    staging.ball(x,.845,z,.351,.53,.326,'#bba57a')
    staging.cyl(x,1.36,z,.127,.086,.16,'#ae916a',9)
  }
  staging.obstacle(0,0,3.24,1.35)
  // Farmyard on the island (50), with a pump in the open court.
  barn([-14860.6,-833.8,-14845.7,-843.2],6.64,4.07,2.92,slab)
  cartShed([-14863.3,-810.9,-14841.3,-824.7],6.36,3.25)
  barn([-14849.7,-807.7,-14856.1,-815.5],6.79,4.92,2.83,slab)
  barn([-14865.12,-803.18,-14858.43,-808.64],4.21)
  barn([-14846.7,-845,-14825.6,-815.2],3.67,2.87,1.85)
  barn([-14832.8,-811.3,-14825.6,-815.2],4.06)
  pump(-14843,-816,.8)
  parcel([[-14855,-805],[-14848,-816],[-14837,-827],[-14830,-811],[-14843,-804]],gravel)
  path([[-14805,-829],[-14829,-813],[-14843,-807],[-14857,-801]],2.38)
  for(const p of [[-14905,-807,7],[-14922,-821,7],[-14901,-812,9],[-14888,-780,7],[-14820,-842,8]])broadleaf(g,...p)
}

// Manor House, NHLE 1368256, and former barn, NHLE 1183394.
// OS by parcel 137 and WODC plan nos.90–91. Use the two return
// outlines before the later infill and rear extensions. The main
// ridge is about 8 m above the yard in the 1 m EA composite DSM.
function manor(g){
  const f=range([-15101.33,-1038.55,-15086.35,-1053.15],5.64,5.21,2.91,slab)
  for(const x of [-8.22,-3.71,2.81,7.91]){
    windowAt(f,x,4.08,1.22,1.51)
    if(x<5)windowAt(f,x,1.51,1.31,1.49)
    for(const y of [1.54,4.06]){
      windowAt(f.back,-x,y,1.019,1.54,true)
      if(x>1)for(const k of sides)windowAt(f.back,-x+.901*k,y,.519,1.54,true)
    }
  }
  for(const k of sides){
    const X=f.w/2
    for(let j=0;j<16;j++){
      const w=j%2?.51:.317
      for(const z of [-5.27,-.358])f.box(k*(X-w/2),.166+j*.321,z,w+.037,.304,.774,trim)
    }
    stack(f,k*(X-.57),8.12,-2.82)
  }
  stack(f,-2.02,8.12,-2.82)
  const porch=face(f,-.31,0)
  door(porch,0,green,1.13,2.23)
  for(const k of sides){
    const x=k*.965
    porch.box(x,1.24,.111,.169,2.48,.221,ivory)
    porch.cyl(x,1.24,1.17,.081,.131,2.16,ivory,12)
    for(const y of [.263,2.312])porch.box(x,y,1.17,.321,.218,.317,trim)
    porch.obstacle(x,1.17,.31,.31)
  }
  porch.box(0,.064,.673,2.49,.179,1.57,stone)
  porch.box(0,2.473,.666,2.343,.241,1.377,ivory)
  porch.box(0,2.654,.701,2.517,.134,1.554,trim)
  porch.box(0,2.741,.689,2.584,.059,1.601,slate)
  door(f.back,0,oak,1.08,2.14)
  f.back.box(0,2.413,.439,1.837,.172,.896,trim)
  for(const k of sides)f.back.beam(.669*k,1.89,.067,.669*k,2.39,.749,.098,oak)
  house([...f.point(5.98,0),...f.point(5.98,11.91)],4.476,2.953,1.99,'wdww','',slab,'r')
  parcel([f.point(-16,0),f.point(5.91,0),f.point(5.91,11.91),f.point(-18.4,15)],gravel)
  path([[-15118,-1044],[-15107,-1034],f.point(-.31,3),f.point(-.31,0)],1.87)
  quickset([f.point(-9.3,15.16),f.point(6.17,15.16)],1.02)
  beds(...f.point(-11.84,12.97),...f.point(2.88,12.97),3)
  broadleaf(g,...f.point(-15.23,9.7),6.61,true)
  // Five bays, including the infilled cart opening and three late
  // Victorian two-pane sashes. Entrance position conjectural.
  const hall=range([-15112.5,-1035.35,-15122.29,-1025.77],7.68,4.09,3.51,slab)
  for(const x of [-5.24,2.98,5.24]){
    const z=hall.cut(x,2.11,1.18,1.94)
    framedSash(hall.box,x,2.11,0,1.18,1.94,glass,ivory,stone,1,2,1,z)
    hall.box(x,3.189,.049,1.65,.198,.191,oak)
    for(const k of sides)hall.box(x+k*.541,2.031,z+.032,.063,.341,.061,ivory)
  }
  door(hall,-3.15,green,1.15,2.21)
  masonry(hall,0,1.495,.04,3.07,3.28,.193,honey)
  hall.box(0,3.25,.126,3.75,.273,.331,oak)
  const rear=range([...hall.point(-2.36,-11.57),...hall.point(-2.36,-7.68)],
    4.72,4.09,2.39,slab,'hip-left')
  const out=face(rear,-rear.w/2,-2.36,-pi/2)
  for(let i=-8;i<=8;i++)out.box(.176*i,1.55,.048,.169,3.11,.093,oak)
  for(const y of [.41,2.682])out.box(0,y,.119,2.98,.083,.069,iron)
  out.box(0,3.216,.079,3.41,.244,.226,honey)
  path([hall.point(-3.15,0),hall.point(-3.15,7.12)],1.29)
}

function close(g){
  boundary([[-15118,-1029],[-15093,-1009],[-15068,-1001],[-15036,-1047]])
  boundary([[-15196,-1016],[-15172,-996],[-15144,-947]])
  house([-15127,-1038,-15119,-1046],4.57,4.29,2.57,'wdw','ww',slab,'l')
  barn([-15129,-1043,-15134,-1048],3.21)
  manor(g)
  house([-15073,-1075,-15058,-1059],5.65,4.56,2.47,'wdwwdw','wwww',slab)
  barn([-15068,-1077,-15063,-1082],3.98)
  house([-15059,-1056,-15044,-1040],5.11,4.68,2.46,'wdwwdw','wwww',slab)
  barn([-15038,-1051,-15051,-1063],4.31)
  barn([-15048,-1015,-15037,-1038],4.13,3.61,2.38)
  barn([-15035,-1026,-15017,-1044],4.54,3.61,2.32)
  barn([-15037,-1050,-15028,-1041],3.45)
  barn([-15213,-1049,-15220,-1037],3.15)
  path([[-15125,-1075],[-15135,-1075],[-15159,-1070],[-15183,-1056],[-15195,-1053]],1.48)
  path([[-15134,-1032],[-15150,-1035],[-15174,-1049],[-15188,-1056]],1.81)
  parcel([[-15194,-1016],[-15181,-1038],[-15154,-1022],[-15167,-997]],pasture)
  for(const p of [[-15180,-1088,7],[-15121,-1065,9],
    [-15066,-1036,7],[-15071,-1006,8],[-15107,-1010,8],[-15145,-1002,7],[-15181,-1019,9],
    [-15116,-945,8],[-15101,-951,7],[-15072,-959,8],[-15195,-1099,8],[-15186,-1042,6]])tree(g,...p)
  rectory()
  mill(g)
}

// Open-sided cart sheds, hurdle fences and garden beds for the
// farm closes. The OS shows the divisions, not the plant varieties,
// fittings of the smithy or precise distribution of farm implements.
function cartShed(ends,d,h){
  const f=run(...ends),n=Math.ceil(f.w/3.97)
  masonry(f,0,h/2-.55,-d+.16,f.w,h+1.1,.32,honey)
  f.obstacle(0,-d+.16,f.w,.32)
  f.footprint(0,-d/2,f.w,d)
  for(const k of sides){
    masonry(f,k*(f.w/2-.16),h/2-.55,-d/2,.32,h+1.1,d,stone)
    f.obstacle(k*(f.w/2-.16),-d/2,.32,d)
  }
  for(let i=1;i<n;i++){
    const x=f.w*(i/n-.5)
    f.box(x,.034,-.18,.42,.68,.46,honey)
    f.box(x,h/2,-.18,.201,h,.202,oak)
    for(const k of sides)f.beam(x,h-.91,-.18,x+k*.93,h-.11,-.18,.144,oak)
    f.obstacle(x,-.18,.42,.46)
  }
  f.box(0,h-.101,-.18,f.w,.224,.242,oak)
  pitch(f,0,h,-d/2,f.w,d,d*.41,slab,stone)
  const cart=face(f,f.w*(.5-.5/n),-d*.57)
  for(const k of sides){
    const flank=face(cart,.895*k,0,k*pi/2)
    for(let j=0;j<12;j++){
      const t=j*pi/6
      flank.box(.676*Math.cos(t),.704+.676*Math.sin(t),0,.097,.377,.094,iron,0,t)
      flank.beam(0,.704,0,.657*Math.cos(t),.704+.657*Math.sin(t),0,.058,oak)
    }
    flank.cyl(0,.704,0,.13,.13,.31,oak,10,0,pi/2)
    cart.box(.54*k,.66,.401,.092,.099,3.42,oak)
    for(let j=0;j<3;j++)cart.box(.728*k,.853+.18*j,0,.084,.162,1.84,'#795335')
  }
  cart.box(0,.748,0,1.54,.122,1.84,oak)
  cart.obstacle(0,.42,1.88,3.37)
}

function fence(points){
  for(let i=1;i<points.length;i++){
    const f=run(...points[i-1],...points[i]),n=Math.ceil(f.w/2.46)
    for(let j=0;j<=n;j++)f.box(f.w*(j/n-.5),.324,0,.14,1.74,.152,oak)
    for(const h of [.35,.667,.99])f.box(0,h,.048,f.w,.105,.067,'#84684a')
    f.obstacle(0,0,f.w,.147)
  }
}

function beds(a,b,A,B,count){
  const f=run(a,b,A,B)
  for(let i=0;i<count;i++){
    const z=-i*1.61
    parcel([f.point(-f.w/2,z-.65),f.point(f.w/2,z-.65),
      f.point(f.w/2,z+.65),f.point(-f.w/2,z+.65)],{colour:'#836442',priority:12,height:0})
    for(let x=.43;x<f.w-.24;x+=.69){
      const p=site(0,0,...f.point(x-f.w/2,z+.17*Math.sin(x)))
      p.ball(0,.14,0,.314,.216,.381,i%2?'#5e7233':'#788747')
    }
  }
}

// Smithy at the head of the narrow lane behind Church Street,
// and the three-sided fold against the footpath to plot 246.
// Match the long parallel roof ridges in the EA 1 m DSM.
function northYards(g){
  const forge=range([-15117.91,-1211.37,-15103,-1236.7],5.12,3.55,2.52,slab)
  for(const x of [-10.91,-7.35,1.74,9.6])windowAt(forge,x,1.79,1.53,1.39)
  door(forge,5.71,oak)
  const z=forge.cut(-3.34,1.45,3.11,2.95)
  forge.box(-3.34,1.45,z,3.11,2.95,.082,'#2e2722')
  forge.box(-3.34,3.04,.042,3.54,.194,.226,oak)
  for(const k of sides){
    const leaf=face(forge,-3.34+k*1.55,0,-k*.58)
    for(let i=0;i<8;i++)leaf.box(k*(i+.5)*.194,1.45,.049,.186,2.89,.085,oak)
    for(const y of [.46,2.42])leaf.box(k*.775,y,.117,1.51,.095,.069,iron)
    leaf.obstacle(k*.775,.056,1.55,.129)
  }
  stack(forge,11.4,6.79,-2.56)
  masonry(forge,11.4,5.41,-2.56,1.35,2.63,1.19,honey)
  // Spare iron rims outside the double doors.
  for(const x of [9.1,9.56,10.02]){
    for(let j=0;j<16;j++){
      const t=j*pi/8
      forge.box(x,.637+.615*Math.sin(t),1.36+.615*Math.cos(t),.091,.249,.077,iron,0,0,-t)
    }
  }
  forge.obstacle(9.54,1.36,1.08,1.29)
  forge.box(-8.55,.285,.611,2.49,.73,.931,honey)
  forge.box(-8.55,.658,.611,2.24,.034,.72,'#536262')
  forge.obstacle(-8.55,.611,2.49,.931)
  barn([-15146.76,-1211.1,-15139.35,-1223.6],4.71,3.21,1.88)
  barn([-15155.19,-1207.66,-15147.86,-1203.3],3.29,2.47,1.47,slab)
  const fold=[[-15157,-1235],[-15139,-1257],[-15120,-1245],[-15135,-1222]]
  parcel(fold,gravel)
  barn([-15153.69,-1236.74,-15136.74,-1257.25],6.15,4.11,3.36,slab)
  barn([-15116.47,-1248.36,-15134.45,-1225.76],6.66,4.59,3.24,slab)
  cartShed([-15133.31,-1255.1,-15119.63,-1247.61],4.55,3.19)
  barn([-15141.48,-1243.33,-15145.22,-1246.2],3.46)
  path([[-15131,-1197],[-15136,-1219],[-15137,-1237]],3.25)
  path([[-15108,-1206],[-15101,-1210],[-15097,-1245]],2.84)
  parcel([[-15121,-1210],[-15104,-1236],[-15095,-1230],[-15111,-1205]],gravel)
  boundary([[-15154,-1234],[-15140,-1224]])
  boundary([[-15133,-1223],[-15124,-1216]])
  fence([[-15118,-1249],[-15103,-1263],[-15097,-1257]])
  fence([[-15081,-1200],[-15090,-1209],[-15084,-1247]])
  // Long western crofts and orchard, OS parcel 242. The large
  // diagonal range beside the lane is gone on the modern LiDAR.
  barn([-15180.31,-1246,-15174.16,-1254.64],5.39,3.07,2.29,slab)
  barn([-15171.69,-1228.63,-15165.02,-1236.52],4.17)
  barn([-15185.17,-1211.85,-15180.45,-1217.8],3.41)
  barn([-15201.92,-1219.67,-15198.34,-1225.1],3.08)
  cartShed([-15204.14,-1240.63,-15191.47,-1234.07],4.42,2.97)
  barn([-15226.32,-1249.92,-15211.1,-1244.09],9.66,4.4,3.94,slab)
  barn([-15211.72,-1268.6,-15204.57,-1265.51],4.86)
  boundary([[-15214,-1221],[-15209,-1243],[-15205,-1262]])
  boundary([[-15225,-1248],[-15216,-1266],[-15191,-1302]])
  boundary([[-15202,-1226],[-15187,-1245],[-15173,-1236]])
  fence([[-15167,-1239],[-15158,-1235],[-15171,-1216]])
  fence([[-15220,-1224],[-15233,-1227],[-15236,-1223]])
  fence([[-15229,-1249],[-15222,-1260],[-15213,-1266]])
  parcel([[-15205,-1262],[-15175,-1307],[-15147,-1291],[-15179,-1248]],pasture)
  for(const p of [[-15200,-1264,6],[-15191,-1259,6],[-15184,-1253,7],[-15192,-1275,8],
    [-15182,-1269,6],[-15174,-1264,7],[-15184,-1286,7],[-15174,-1281,6],[-15164,-1276,6],
    [-15176,-1297,8],[-15166,-1292,7],[-15156,-1287,6],[-15217,-1234,7],[-15177,-1226,8]])tree(g,...p)
  beds(-15224,-1222,-15216,-1220,4)
  beds(-15189,-1224,-15181,-1221,5)
  beds(-15183,-1206,-15176,-1203,4)
}

// The cottages on parcel 247, the small eastern graveyard (248)
// and Church Farm paddock. The headstones show the extent of burial
// ground only. Neither epitaphs nor individual graves are identified.
function eastCloses(g){
  house([-15039,-1195,-15022,-1187],4.59,4.57,2.43,'dwwdw','wwww',slab)
  barn([-15008,-1182,-15005,-1188],3.86)
  barn([-15029,-1170,-15023,-1177],3.88,3.29,1.92,slab)
  barn([-15068,-1170,-15061,-1168],3.01)
  house([-15082,-1175,-15099,-1178],4.15,4.36,2.24,'wdwwd','www',tile)
  barn([-15137,-1214,-15134,-1219],3.35)
  barn([-15175,-1208,-15170,-1214],3.31)
  boundary([[-15126,-1163],[-15132,-1177]])
  boundary([[-15111,-1166],[-15101,-1157],[-15090,-1153],[-15070,-1149]])
  boundary([[-15079,-1151],[-15080,-1174]])
  boundary([[-15061,-1173],[-15044,-1168],[-15038,-1164]])
  boundary([[-15071,-1186],[-15079,-1189],[-15097,-1204]])
  boundary([[-15079,-1189],[-15054,-1227],[-15038,-1221],[-15053,-1205]])
  boundary([[-15021,-1186],[-15031,-1169]])
  boundary([[-15117,-1134],[-15136,-1116],[-15146,-1124]])
  fence([[-15018,-1189],[-15039,-1199],[-15048,-1178]])
  fence([[-15124,-1172],[-15101,-1177],[-15100,-1162]])
  beds(-15094,-1166,-15084,-1165,5)
  beds(-15048,-1180,-15038,-1175,5)
  beds(-15071,-1194,-15064,-1206,4)
  beds(-15105,-1136,-15099,-1141,4)
  path([[-15016,-1162],[-15022,-1169],[-15047,-1179],[-15074,-1188]],2.53)
  path([[-15050,-1154],[-15055,-1167],[-15072,-1170]],1.94)
  const cemetery=[[-15078,-1117],[-15032,-1154],[-15015,-1135],[-15057,-1097]]
  parcel(cemetery,lawn)
  boundary([[-15078,-1117],[-15032,-1154],[-15015,-1135],[-15057,-1097],[-15069,-1109]],.85)
  boundary([[-15073,-1112],[-15078,-1117]],.85)
  path([[-15074,-1106],[-15066,-1115],[-15048,-1131],[-15032,-1145]],1.56)
  for(const k of sides){
    for(let j=0;j<10;j++){
      const a=-15066+j*3.27+k*3.4,b=-1116-j*2.81+k*4.06
      const f=site(0,0,a,b,.25),h=.83+.09*(j%4)
      f.box(0,h/2-.16,0,.19,h+.32,.68,stone)
      f.box(0,.067,0,.37,.21,.89,honey)
      if(j%3)f.cyl(0,h,0,.331,.331,.19,stone,12,pi/2)
      else f.box(0,h,0,.233,.099,.756,trim)
      f.obstacle(0,0,.24,.71)
    }
  }
  for(const point of [[-15056,-1103,8],[-15036,-1144,9],[-15028,-1133,7],[-15051,-1117,6],
    [-15029,-1168,6],[-15095,-1158,6],[-15042,-1211,9],[-15079,-1213,7],[-15005,-1187,9]])tree(g,...point)
}

function millLane(g){
  barn([-15053,-1005,-15049,-1013],4.25)
  barn([-15046,-1012,-15039,-1009],3.12)
  cartShed([-15058,-1078,-15047,-1067],4.46,2.95)
  boundary([[-15012,-1036],[-14995,-1018],[-15018,-1001],[-15037,-1004],[-15043,-1007]])
  boundary([[-15036,-1022],[-15020,-1008]])
  boundary([[-15122,-1019],[-15084,-995],[-15061,-989]])
  boundary([[-15069,-985],[-15055,-955],[-15033,-920]])
  fence([[-15145,-965],[-15127,-951],[-15113,-935],[-15092,-913]])
  parcel([[-15133,-973],[-15114,-992],[-15070,-991],[-15047,-941],[-15097,-926]],lawn)
  path([[-15132,-969],[-15129,-961],[-15117,-957],[-15105,-960],[-15104,-972],[-15112,-979]],2.29)
  beds(-15085,-965,-15072,-972,5)
  beds(-15072,-1042,-15058,-1030,4)
  beds(-15105,-1010,-15091,-1001,3)
  // The stepped cottage range with an angled return, between
  // Standlake Road and the tailrace on OS 1899 plot 49.
  house([-14825.2,-779.7,-14805.6,-775.9],6.22,4.57,2.78,'wdwwdw','wwww',slab)
  house([-14806.2,-786.9,-14802.2,-791.2],5.41,4.56,2.76,'wd','ww',slab,'r')
  barn([-14800.3,-791.7,-14792.5,-785.8],5.42,3.17,2.09,slate)
  barn([-14799,-781.8,-14792.9,-777.2],3.17)
  boundary([[-14848,-763],[-14826,-764],[-14806,-764],[-14805,-775]])
  boundary([[-14799,-764],[-14787,-764],[-14783,-776],[-14789,-780]])
  fence([[-14922,-817],[-14902,-797],[-14908,-790]])
  fence([[-14940,-809],[-14923,-822]])
  path([[-14803,-759],[-14803,-768],[-14813,-775]],1.68)
  parcel([[-14839,-763],[-14838,-779],[-14824,-778],[-14806,-773],[-14807,-764]],lawn)
  for(const p of [[-15125,-995,9],[-15104,-992,7],[-15083,-934,9],[-15123,-947,9],[-15054,-936,6],
    [-15022,-999,7],[-15005,-972,9],[-14987,-876,7],[-14956,-840,8],[-14937,-816,8],[-14836,-836,6],
    [-14827,-843,7],[-14819,-849,6],[-14829,-827,7],[-14820,-833,6],[-14811,-839,7],[-14822,-818,6],
    [-14813,-824,7],[-14804,-830,6],[-14828,-780,8],[-14846,-777,9]])broadleaf(g,...p)
}

// OS 25-inch, SP3507. The long divisions of 133, 133a, 134, 138
// and 139 run up to the open drove by the Rectory. The narrow strip
// round 136 is retained. Hedge species, gates, grazing and crops are
// conjectural. Keep gaps at the footpaths and field entrances.
function quickset(points,h=1.21){
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[X,Z]=points[i]
    const n=Math.ceil(Math.hypot(X-x,Z-z)/5.2)
    const p=j=>[x+(X-x)*j/n,z+(Z-z)*j/n]
    for(let j=0;j<n;j++){
      const f=run(...p(j),...p(j+1)),t=Math.sin(x+7.1*j)
      const y=h+.128*t
      f.box(0,y/2-.19,0,f.w+.068,y+.31,.76,'#4c5a32')
      for(const k of sides){
        const r=Math.cos(z+2.62*j+k)
        f.ball(k*f.w*.24,y-.039,.086*r,f.w*.399,.236+.106*r,.61+.099*t,
          r<0?'#62713d':'#727c42')
      }
      if(t>.87)f.ball(.61,y+.089,t*.28,.988,.446,.673,'#62773f')
      f.obstacle(0,0,f.w,.751)
    }
  }
}

function fieldGate(a,b,A,B,angle=0){
  const f=run(a,b,A,B),w=f.w-.29
  for(const k of sides){
    f.box(k*f.w/2,.483,0,.217,1.72,.221,oak)
    f.obstacle(k*f.w/2,0,.22,.22)
  }
  const leaf=face(f,-w/2,0,angle)
  for(const x of [.085,w-.085])leaf.box(x,.676,0,.128,1.092,.094,oak)
  for(let i=0;i<5;i++)leaf.box(w/2,.206+i*.232,.052,w,.092,.076,'#886440')
  leaf.beam(.11,.207,-.061,w-.11,1.125,-.061,.106,oak)
  for(const y of [.218,1.147])leaf.box(.193,y,.116,.543,.063,.045,iron)
  leaf.obstacle(w/2,0,w,.107)
}

// Pump marked against field 133a. Reconstruct an iron barrel,
// swinging handle and stone trough.
function pump(a,b,turn){
  const f=site(0,0,a,b,turn)
  f.box(0,-.088,0,1.81,.351,1.24,honey)
  f.cyl(0,.201,0,.147,.184,.32,iron,12)
  f.cyl(0,.769,0,.109,.118,1.19,green,12)
  for(const y of [.32,1.06,1.29])f.cyl(0,y,0,.146,.146,.055,iron,12)
  f.cyl(0,1.395,0,.039,.159,.142,green,12)
  f.ball(0,1.486,0,.046,.046,.046,iron)
  f.cyl(.222,1.017,0,.052,.061,.401,iron,10,pi/2)
  f.cyl(.408,.957,0,.055,.049,.183,iron,10)
  f.beam(-.097,1.178,0,-.307,1.288,0,.057,iron)
  f.beam(-.307,1.288,0,-.506,.626,0,.049,iron)
  f.beam(-.506,.626,0,-.6,.462,0,.066,oak)
  f.box(.594,.204,0,.716,.359,.87,honey)
  f.box(.594,.387,0,.596,.024,.748,'#536058')
  for(const k of sides){
    f.box(.594+k*.331,.404,0,.078,.105,.873,trim)
    f.box(.594,.404,k*.402,.621,.105,.077,trim)
  }
  f.obstacle(.201,0,1.62,.947)
  oval(a,b,2.56,1.93,turn,gravel)
}

function millFields(g){
  const meadow={colour:'#899250',height:.245}
  const stubble={colour:'#b4a069',height:.097}
  const hay={colour:'#a39f58',height:.297}
  // The orchard across the Witney road (179) and its field gate.
  parcel([[-15276,-1138],[-15231,-1107],[-15255,-1079],[-15293,-1109]],pasture)
  quickset([[-15276,-1138],[-15230,-1106],[-15254,-1079],[-15294,-1108],[-15281,-1130]],1.04)
  fieldGate(-15281,-1130,-15278,-1134,-.91)
  for(const p of [[-15273,-1126,6],[-15259,-1119,6],[-15248,-1108,7],
    [-15282,-1111,6],[-15272,-1104,7],[-15260,-1097,6],[-15254,-1092,5]])broadleaf(g,...p)
  quickset([[-15317,-1167],[-15291,-1148],[-15285,-1143]],1.06)
  quickset([[-15228,-1104],[-15206,-1088],[-15202,-1081],[-15202,-1066]],1.09)
  parcel([[-15321,-1092],[-15294,-1108],[-15254,-1079],[-15229,-1105],
    [-15199,-1073],[-15269,-923],[-15322,-875]],meadow)
  parcel([[-15322,-873],[-15267,-915],[-15203,-1015],[-15168,-995],
    [-15127,-934],[-15165,-872],[-15243,-767],[-15322,-649]],hay)
  parcel([[-15242,-767],[-15165,-872],[-15125,-933],[-15089,-903],
    [-15063,-889],[-15182,-711]],pasture)
  parcel([[-15182,-711],[-15063,-889],[-15017,-863],[-14977,-817],
    [-15075,-646]],stubble)
  parcel([[-15243,-767],[-15182,-711],[-15075,-646],[-15128,-553],[-15321,-652]],meadow)
  quickset([[-15319,-872],[-15279,-906],[-15264,-921],[-15231,-977],[-15203,-1013]])
  quickset([[-15199,-1015],[-15177,-1004],[-15166,-994],[-15145,-957],[-15128,-936]])
  quickset([[-15125,-926],[-15161,-870],[-15241,-767],[-15315,-657]],1.34)
  quickset([[-15121,-928],[-15093,-904],[-15068,-891]])
  quickset([[-15065,-880],[-15183,-712],[-15241,-767]])
  quickset([[-15059,-889],[-15020,-865],[-14977,-818],[-14958,-795],[-14915,-763]])
  quickset([[-14980,-809],[-15075,-645],[-15121,-555]],1.06)
  quickset([[-15179,-709],[-15075,-645]],1.39)
  fieldGate(-15128,-935,-15124,-930,-1.26)
  fieldGate(-15066,-890,-15061,-888,-1.03)
  fieldGate(-14977,-817,-14980,-812,-1.31)
  path([[-15203,-1019],[-15166,-997],[-15140,-957],[-15127,-935]],1.38)
  path([[-15124,-935],[-15082,-901],[-15054,-890],[-15025,-877],
    [-14999,-858],[-14961,-810],[-14937,-790]],1.78,{colour:'#af9b67',height:.034})
  pump(-15073.2,-870.6,-.977)
  path([[-15073,-871],[-15066,-881],[-15060,-895]],1.13)
  for(const p of [[-15289,-895,9],[-15230,-975,8],[-15184,-1006,8],[-15137,-949,8],
    [-15108,-918,8],[-15075,-898,7],[-15066,-879,10],[-15026,-863,7],[-15011,-855,8],
    [-14986,-828,7],[-14968,-807,10],[-15140,-907,9],[-15179,-844,7],[-15246,-763,9],
    [-15179,-711,7],[-14999,-778,8],[-15103,-828,10],[-15077,-650,9]])tree(g,...p)
  for(const [i,[x,z,yaw]] of [[-15127,-908,.6],[-15132,-901,.89],[-15119,-894,-.5],
    [-15113,-896,1.02],[-15121,-901,2.76],[-15101,-891,.93],[-15104,-898,.4]].entries()){
    cow(g,x,z,yaw,237+i,i*.537)
  }
}

// SP3507, FB from the smithy into 246, passage from the Square
// east between 249 and 339, and the narrow neck above the tail pool.
// The plate shows the crossings. Timber decks and piers are inferred.
const villageSpans=[
  [-15092,-1258,5,-13,1.75],
  [-14944,-1174,13,1,4.18],
  [-14850,-794,3,-11,3.27],
  // OS Oxfordshire XXXI.8/12. Crossing below The Crofts, Emma
  // Bridge (Oxfordshire Bridges Book, 1905, p.13 no.54), then the
  // F.B. across the dike at 320. The parapet and span types are inferred.
  [-15791,-2663,10,-5,5.38,dikeLevel,true],
  [-15525,-2133,10,-5,6.69,dikeLevel,true],
  [-15494,-2037,7.6,-3.8,1.66,dikeLevel]
].map(([a,b,x,z,w,water=windrushLevel,stoneDeck=false])=>{
  const r=Math.hypot(x,z)
  const ground=k=>heightAt(...world(a+k*x,b+k*z))+.06
  return {a,b,c:x/r,s:z/r,r,w,ends:[ground(-1),ground(1)],level:water(b)+1.05,stoneDeck}
})
export {villageSpans as duckSpans}
function deckLevel({r,ends,level},x){
  return level+Math.max(0,(Math.abs(x)-r+4.6)/4.6)*(ends[Number(x>0)]-level)
}
function roadBridge(f,r,w,y){
  for(const [a,b] of [[-r,4.6-r],[4.6-r,r-4.6],[r-4.6,r]]){
    const slope=Math.atan2(y(b)-y(a),b-a)
    f.box((a+b)/2,(y(a)+y(b))/2-.17,0,Math.hypot(b-a,y(b)-y(a))+.01,.34,w,'#a89777',0,slope)
  }
  for(const k of sides){
    f.box(k*4.59,y(0)-1.59,0,1.48,2.79,w,stone)
    const z=k*(w/2-.23)
    f.box(0,y(0)+.23,z,9.18,1.02,.46,honey)
    f.box(0,y(0)+.78,z,9.29,.16,.58,trim)
    f.obstacle(0,z,9.33,.49)
    for(const j of sides){
      f.box(j*4.48,y(0)+.27,z,.61,1.37,.62,honey)
      f.box(j*4.48,y(0)+1,z,.78,.18,.8,trim)
    }
  }
}
function villageBridges(){
  for(const p of villageSpans){
    const {a,b,c,s,r,w}=p,f=site(0,0,a,b,Math.atan2(s,c))
    const y=x=>deckLevel(p,x)-f.height
    if(p.stoneDeck){
      roadBridge(f,r,w,y)
      continue
    }
    const n=Math.ceil(r/.27)
    for(let i=-n;i<n;i++){
      const x=r*i/n,u=x+r/n
      f.box((x+u)/2,(y(x)+y(u))/2-.072,0,Math.hypot(u-x,y(u)-y(x))-.008,.144,w,
        i%3?'#8e7454':'#81664b',0,Math.atan2(y(u)-y(x),u-x))
    }
    for(const k of sides){
      const z=k*(w/2-.082)
      for(let j=-5;j<=5;j++){
        const x=j*r/5
        f.box(x,y(x)+.39,z,.135,1.4,.14,oak)
      }
      for(const [u,v] of [[-r,4.6-r],[4.6-r,r-4.6],[r-4.6,r]]){
        f.beam(u,y(u)-.2,z*.83,v,y(v)-.2,z*.83,.24,oak)
        for(const h of [.48,1.04])f.beam(u,y(u)+h,z,v,y(v)+h,z,.101,oak)
      }
      f.obstacle(0,z,2*r,.15)
      const x=k*(r-5.22)
      f.box(x,y(x)-1.84,0,1.12,3.21,w+.31,honey)
      f.box(x,y(x)-.29,0,1.26,.24,w+.53,trim)
      for(const j of sides){
        f.box(k*2.56,y(0)-1.78,z*.79,.25,3.26,.28,oak)
        f.beam(k*2.56,y(0)-1.44,z*.79,k*(2.56+j*1.49),y(0)-.21,z*.79,.17,oak)
      }
    }
  }
}

// OS marks F.B. and Sl. at the head of the mill yard, beside 58.
// The bridge is aligned with the modelled eleven-metre reach. Timber
// trestles, lift screws and the planked approaches are interpretive.
const bridgeA=-14891.7,bridgeB=-845.5,bridgeTurn=-Math.atan(.24)
const c=Math.cos(bridgeTurn),s=Math.sin(bridgeTurn)
const water=windrushLevel(bridgeB)
export const millLevels={landing:[0,0],sill:water+1.21}
function bridgeHeight(x){
  const {landing,sill}=millLevels
  return sill+Math.max(0,(Math.abs(x)-6.5)/4.4)*(landing[Number(x>0)]-sill)
}

export function duckMillDeck(a,b){
  if(b< -2670||b> -780||a< -15803||a> -14842)return null
  for(const p of villageSpans){
    const u=a-p.a,v=b-p.b,x=p.c*u+p.s*v
    if(Math.abs(x)<=p.r&&Math.abs(v*p.c-u*p.s)<p.w/2)return deckLevel(p,x)
  }
  const A=a-bridgeA,B=b-bridgeB
  if(Math.abs(A)>12||Math.abs(B)>4)return null
  const x=c*A+s*B,z=c*B-s*A
  if(Math.abs(x)>10.9||Math.abs(z)>.97)return null
  return Math.max(heightAt(...world(a,b)),bridgeHeight(x))
}

function millFootbridge(){
  const f=site(0,0,bridgeA,bridgeB,bridgeTurn)
  for(const k of sides){
    millLevels.landing[Number(k>0)]=heightAt(...world(...f.point(k*10.9,0)))+.027
    millLevels.sill=Math.max(millLevels.sill,heightAt(...world(...f.point(k*6.5,0)))+.154)
  }
  const {landing,sill}=millLevels
  const y=sill-f.height
  for(let i=-25;i<25;i++){
    f.box((i+.5)*.26,y-.047,0,.253,.094,1.94,i%3?'#907051':'#80654b')
  }
  for(const k of sides){
    const end=landing[Number(k>0)]-sill
    const slope=Math.atan(k*end/4.4)
    f.box(k*5.98,y-1.57,0,1.39,2.33,2.84,honey)
    f.box(k*5.98,y-.384,0,1.52,.187,2.92,trim)
    f.box(k*8.7,y+end/2-.168,0,Math.hypot(4.4,end)+.051,.334,1.94,'#ab976f',0,slope)
    for(const side of sides){
      f.box(k*8.7,y+end/2-.046,side*.905,Math.hypot(4.4,end),.227,.122,oak,0,slope)
      f.obstacle(k*8.7,side*.905,4.4,.122)
      for(const u of [6.45,8.68,10.81])f.box(k*u,bridgeHeight(k*u)-f.height+.414,side*.905,.133,1.43,.135,oak)
      for(const h of [.55,1.059])f.beam(k*6.45,y+h,side*.905,k*10.81,y+h+end,side*.905,.084,oak)
    }
    f.box(0,y-.202,k*.697,13.02,.233,.211,oak)
    f.box(0,y+.036,k*.911,13.02,.149,.117,oak)
    f.obstacle(0,k*.911,13,.12)
    for(let j=-2;j<=2;j++)f.box(j*2.15,y+.416,k*.911,.131,1.42,.135,oak)
    for(const h of [.55,1.059])f.box(0,y+h,k*.911,12.9,.096,.107,oak)
    for(const u of [-2.15,2.15]){
      f.box(u,y-1.76,k*.723,.292,3.21,.289,oak)
      for(const sign of sides)f.beam(u,y-1.21,k*.72,u+sign*1.28,y-.221,k*.72,.15,oak)
    }
    f.box(k*2.15,y-.342,0,.293,.213,2.17,oak)
    f.box(k*4.2,y-.655,1.424,.252,4.42,.246,oak)
  }
  // Pair of stop gates below the footboard, facing the mill.
  f.box(0,y-.655,1.424,.262,4.42,.256,oak)
  f.box(0,y+1.46,1.424,8.93,.24,.264,oak)
  for(const k of sides){
    const x=k*2.1
    for(let j=0;j<6;j++)f.box(x,y-.57-j*.223,1.43,3.99,.213,.16,'#684e36')
    f.box(x,y-.483,1.43,3.92,.129,.206,iron)
    f.cyl(x,y+.746,1.43,.051,.051,2.52,iron,10)
    for(let j=0;j<12;j++)f.cyl(x,y+1.57+j*.029,1.43,.066,.066,.014,iron,10)
    f.cyl(x,y+1.99,1.43,.108,.108,.138,iron,10)
    f.box(x,y+2.06,1.43,.681,.069,.076,iron)
    f.cyl(x+.31,y+2.148,1.43,.04,.04,.221,oak,8)
  }
  path([[-14948,-813],[-14927,-831],[-14921,-848],f.point(-10.9,0)],1.59)
  path([f.point(10.9,0),[-14874,-847],[-14868,-836],[-14854,-842]],1.48)
}

// The water meadows on each side of the race. The sheet records an
// orchard enclosing the mill at 51 and a second in the Rectory garden
// at 136. Keep the back footway between plots 56 and 57 separate from
// the lane for carts. Mixed hedge, hurdle and ditch edges inferred.
function millMeadows(g){
  const bank={colour:'#687e42',height:.307}
  const track={colour:'#a49762',height:.066}
  parcel([[-15051,-941],[-15032,-923],[-15001,-934],[-14926,-924],
    [-14914,-928],[-14922,-974],[-14980,-983],[-15003,-1010]],pasture)
  parcel([[-15025,-885],[-15006,-907],[-14955,-913],[-14933,-892],[-14913,-825],
    [-14940,-811],[-14983,-862]],bank)
  parcel([[-14888,-957],[-14876,-873],[-14842,-877],[-14764,-912],[-14788,-977]],pasture)
  quickset([[-15004,-1010],[-14980,-983],[-14952,-978],[-14921,-975]],1.04)
  quickset([[-15030,-923],[-14993,-934],[-14965,-934],[-14952,-930]],1.17)
  quickset([[-14949,-929],[-14917,-922]],1.11)
  path([[-15031,-882],[-15014,-906],[-15003,-914],[-14986,-919],
    [-14955,-918],[-14949,-926],[-14918,-919],[-14911,-879],[-14909,-851]],1.35,track)
  fence([[-15027,-882],[-15010,-904],[-14998,-911],[-14957,-915]])
  fieldGate(-14957,-915,-14953,-918,-1.3)
  path([[-14955,-914],[-14940,-904],[-14929,-881],[-14923,-852],[-14915,-826]],1.95,bank)
  quickset([[-14937,-899],[-14929,-881],[-14922,-857]],.97)
  quickset([[-14921,-844],[-14914,-823]],.92)
  path([[-14874,-847],[-14842,-857],[-14798,-877],[-14768,-891]],1.43,track)
  // Island orchard between the overflow and the tailrace.
  parcel([[-14834,-861],[-14762,-898],[-14737,-864],[-14722,-841],
    [-14756,-842],[-14793,-820]],lawn)
  fence([[-14834,-862],[-14807,-828]])
  fieldGate(-14807,-828,-14804,-824,-1.17)
  path([[-14803,-827],[-14761,-853],[-14750,-871]],1.62,track)
  // Follow individual OS tree symbols where there is room between
  // banks. Canopies and the mix of standard fruit trees are inferred.
  for(const p of [[-14829,-866,7],[-14816,-872,6],[-14803,-881,7],[-14790,-888,7],
    [-14769,-896,6],[-14805,-861,6],[-14797,-871,6],[-14780,-878,7],[-14764,-883,6],
    [-14812,-851,7],[-14793,-848,6],[-14781,-863,6],[-14766,-864,6],[-14751,-872,6],
    [-14745,-857,7],[-14726,-853,7],[-14711,-849,6],[-14789,-834,7],[-14774,-842,6],
    [-14760,-852,7],[-15086,-934,6],[-15068,-929,6],[-15054,-943,6],[-15045,-932,7],
    [-15081,-914,6],[-15071,-909,7],[-15061,-919,5],[-15050,-917,7],[-15057,-904,6],
    [-15009,-920,8],[-14965,-930,8],[-14933,-902,9],[-14876,-917,8],[-14879,-932,9]])broadleaf(g,...p)
  // WODC pp.2,5,7. Willows and smaller scrub mark the course of
  // the Windrush in the pasture. Keep the bridge and millrace clear.
  for(const p of [[-14911,-865,9],[-14912,-834,8],[-14876,-875,8],[-14871,-831,6],[-14864,-877,8],
    [-14911,-930,7.47],[-14894,-901,8.73],[-14886,-805,7.63],[-14875,-792,5.23],
    [-14841,-798,5.77],[-14824,-801,6.72],[-14789,-802,8.91],[-14766,-839,7.26],
    [-14842,-876,9.24],[-14808,-892,7.16],[-14744,-896,8.53],[-14714,-878,8.47],
    [-14704,-842,6.68],[-14678,-842,8.7]])willow(g,...p)
  for(const [x,z,h] of [[-14896,-833,1.65],[-14895,-829,1.31],[-14881,-831,1.64],
    [-14881,-829,1.45],[-14884,-810,1.54],[-14884,-807,1.23],[-14876,-796,1.74],
    [-14870,-794,1.21],[-14843,-784,1.36],[-14840,-782,1.42],[-14840,-796,1.44],
    [-14802,-792,1.29],[-14891,-872,1.44],[-14881,-865,1.118],[-14872,-854,1.61],
    [-14870,-855,1.19],[-14854,-874,1.87],[-14853,-873,1.44]])shrub(site(0,0,x,z),0,0,h)
  for(const bank of [
    [[-14913,-947],[-14909,-911],[-14901,-863]],
    [[-14897,-834],[-14884,-807],[-14875,-796]],
    [[-14876,-875],[-14863,-876],[-14843,-873],[-14805,-891]],
    [[-14845,-798],[-14830,-800],[-14810,-806],[-14775,-831]],
    [[-14782,-809],[-14752,-830],[-14720,-827],[-14683,-828]]
  ])path(bank,2.81,{colour:'#697b3b',height:.356})
  quickset([[-15107,-929],[-15085,-937],[-15056,-950]],1.02)
  fence([[-15033,-922],[-15045,-898]])
  fieldGate(-15045,-898,-15047,-894,.91)
  parcel([[-15105,-925],[-15056,-949],[-15034,-922],[-15048,-895],[-15082,-905]],lawn)
  // The curved carriage sweep at the Rectory.
  oval(-15109,-965,9.28,7.24,.74,gravel,.739)
  oval(-15109,-965,6.79,5.34,.74,lawn)
  path([[-15128,-954],[-15119,-960],[-15116,-963]],2.18)
  quickset([[-15099,-957],[-15096,-940]],.95)
  path([[-15088,-959],[-15079,-939],[-15068,-925],[-15054,-911]],1.24,track)
  boundary([[-15071,-991],[-15056,-994],[-15045,-1004]],1.04)
  // 1899 sheet XXXII.13, south of road 251. Small L-shaped
  // field barn still present before its removal by 1921 (Cotswold
  // Archaeology, Land south of Standlake Road pp.30–31, fig.8).
  barn([-14665.9,-708.6,-14658.8,-706.2],3.14,2.47,1.46,slab)
  barn([-14666.4,-706.4,-14664.2,-705.7],2.32,2.13,.81)
  path([[-14673,-725],[-14673,-713],[-14669,-706],[-14662,-705]],2.19)
  quickset([[-14894,-749],[-14899,-730],[-14934,-679],[-14965,-642],[-15002,-581]])
  quickset([[-14890,-749],[-14799,-748],[-14726,-735],[-14680,-719]])
  quickset([[-14669,-713],[-14667,-712]])
  quickset([[-14657,-709],[-14630,-699],[-14605,-683]])
  quickset([[-14708,-728],[-14730,-672],[-14765,-556]])
  quickset([[-14798,-764],[-14743,-757],[-14695,-744],[-14651,-727],[-14601,-703]])
  parcel([[-14888,-744],[-14796,-744],[-14711,-728],[-14769,-554],[-15008,-558]],
    {colour:'#ae9c64',height:.29})
  for(const p of [[-14894,-742,8],[-14935,-677,8],[-14816,-725,7],[-14753,-760,7],
    [-14719,-751,8],[-14707,-748,9],[-14692,-743,8],[-14678,-738,7],[-14626,-721,9]])tree(g,...p)
  // Both wells, the roadside pump and the detached store.
  parcel([[-14862,-765],[-14857,-786],[-14844,-782],[-14850,-766]],gravel)
  boundary([[-14884,-787],[-14882,-778],[-14874.6,-774]],.81)
  stoneGate(-14874.6,-774,-14872.1,-772.68)
  boundary([[-14872.1,-772.68],[-14857,-767]],.81)
  path([[-14873.3,-777.1],[-14873.35,-773.34],[-14877,-765]],1.416)
  for(const [x,z] of [[-14880,-777.8],[-14878,-776.6],[-14876.6,-776],[-14870,-772.9],[-14863,-770.4]]){
    shrub(site(0,0,x,z),0,0,1.013)
  }
  boundary([[-14847,-767],[-14842,-776],[-14841,-781]],.93)
  beds(-14822,-768,-14813,-768,3)
  barn([-14846.8,-775,-14844.8,-780],2.71,2.33,1.18,slab)
  windlass(-14811,-772,.156,true)
  pump(-14811.7,-739.7,-1.1)
  path([[-14812,-759],[-14811,-746],[-14812,-740]],1.21)
}

function windlass(a,b,turn,covered=false){
  const well=site(0,0,a,b,turn)
  well.cyl(0,.317,0,.74,.78,1.17,honey,14)
  well.cyl(0,.91,0,.841,.841,.162,trim,14)
  well.cyl(0,.996,0,.61,.61,.017,'#332e29',14)
  well.obstacle(0,0,1.57,1.57)
  for(const k of sides)well.box(k*.703,1.64,0,.151,1.47,.149,oak)
  well.cyl(0,1.68,0,.121,.124,1.96,oak,12,pi/2)
  well.cyl(.16,1.68,0,.139,.139,.269,'#a18a60',14,pi/2)
  well.cyl(.131,1.292,.124,.017,.017,.782,'#a88b61',8)
  well.box(1.022,1.52,0,.073,.397,.065,iron)
  well.box(1.17,1.36,0,.297,.065,.066,oak)
  if(covered)pitch(well,0,2.24,0,2.04,1.79,.75,slab,oak)
}

// The sheet marks individual pumps and wells in the closes behind
// Church Street and the School. Set off the lettering into the open
// yard where obscured. Timber covers and paving are reconstructed.
function farmCourts(g){
  for(const p of [[-15273,-1205,.54],[-15182,-1165,.46],[-15164.8,-1122,-.66],
    [-15102,-1119,.76],[-15154.3,-1217,-.91],[-15119,-1230,-.91]])pump(...p)
  for(const p of [[-15289,-1325,.23],[-15274,-1257,-.67,true],[-15136,-1149,-.8],
    [-15143,-1105,-.84],[-15177,-1104,.72],[-15106,-1189.25,.21],
    [-15077,-1199,.29],[-15069,-1170,.24,true],[-15096,-1228,.39],
    [-15074,-1102.8,.72],[-15068,-1065,.75],[-15041.25,-1044.6,.79]])windlass(...p)
  // Plot 257. Recessed stable entrance and the returns of the two
  // inward-facing yards on the northern half of the bend.
  barn([-15279.77,-1241.53,-15273.17,-1247.29],3.26,2.91,1.63,slab)
  barn([-15280,-1252.89,-15276.42,-1256.23],2.72,2.43,1.58)
  barn([-15292.77,-1352.48,-15290.5,-1357.42],3.36)
  barn([-15296.24,-1359.77,-15290.69,-1358.82],2.59)
  barn([-15302,-1314.22,-15296.65,-1312.62],2.63)
  boundary([[-15286,-1357],[-15294,-1310],[-15306,-1314]],.87)
  boundary([[-15302,-1353],[-15295,-1351]])
  boundary([[-15291,-1310],[-15258,-1298],[-15242,-1290]],.87)
  boundary([[-15276,-1268],[-15270,-1263],[-15270,-1248],[-15275,-1240]],1.18)
  boundary([[-15272,-1268],[-15260,-1295]])
  parcel([[-15302,-1351],[-15288,-1348],[-15294,-1314],[-15306,-1317]],gravel)
  parcel([[-15296,-1264],[-15274,-1280],[-15272,-1252],[-15283,-1246]],lawn)
  beds(-15285,-1330,-15280,-1347,4)
  beds(-15265,-1261,-15257,-1275,4)
  path([[-15313,-1319],[-15293,-1319],[-15286,-1349]],2.07)
  path([[-15305,-1270],[-15292,-1277],[-15281,-1275],[-15275,-1263]],1.76)
  boundary([[-15258,-1232],[-15248,-1224]])
  parcel([[-15257,-1235],[-15246,-1246],[-15237,-1239],[-15248,-1226]],gravel)
  // The angled return of the court with a pump outside plot 180.
  house([-15295.12,-1191.31,-15289.41,-1187.77],4.92,4.28,2.55,'wdw','ww',slab,'l')
  barn([-15294.23,-1198.78,-15297.4,-1194.27],3.09,2.74,1.64,slab)
  barn([-15280.45,-1202.41,-15276.9,-1206.47],3.39,2.53,1.56)
  boundary([[-15277,-1182],[-15259,-1209]])
  boundary([[-15296,-1189],[-15282,-1180],[-15273,-1179]])
  boundary([[-15282,-1180],[-15289,-1163]])
  parcel([[-15295,-1197],[-15279,-1217],[-15257,-1210],[-15274,-1184]],gravel)
  path([[-15282,-1224],[-15280,-1217],[-15271,-1210],[-15278,-1197]],2.38)
  quickset([[-15281,-1157],[-15240,-1129],[-15218,-1166],[-15211,-1179]],1.1)
  fieldGate(-15211,-1179,-15208,-1183,.96)
  quickset([[-15254,-1207],[-15229,-1196],[-15209,-1186]],.92)
  fence([[-15266,-1170],[-15241,-1147],[-15233,-1140]])
  // The broken range below Church Street and the Bell closes.
  // Small pig pens are inferred inside the enclosed yards.
  for(const [a,b,A,B] of [[-15268,-1183,-15262,-1190],[-15243,-1235,-15248,-1230]]){
    const f=run(a,b,A,B)
    parcel([f.point(-f.w/2,0),f.point(f.w/2,0),f.point(f.w/2,-3.1),f.point(-f.w/2,-3.1)],
      {colour:'#9c825a',priority:12,height:0})
    for(const x of [-f.w/2,0,f.w/2]){
      f.box(x,.374,-1.55,.261,1.124,3.11,honey)
      f.box(x,.94,-1.55,.321,.121,3.11,stone)
      f.obstacle(x,-1.55,.261,3.11)
    }
    f.box(0,.4,-3.11,f.w,1.23,.23,honey)
    f.box(0,1.058,-3.11,f.w+.29,.109,.31,stone)
    f.obstacle(0,-3.11,f.w,.23)
    for(const k of sides){
      for(const y of [.27,.61,.94])f.box(k*f.w/4,y,0,f.w/2,.113,.077,oak)
      f.box(k*f.w/4,.151,-.633,1.39,.291,.48,honey)
      f.box(k*f.w/4,.303,-.633,1.19,.019,.33,'#625444')
    }
    f.obstacle(0,0,f.w,.077)
  }
  barn([-15201,-1174.8,-15196.46,-1182.42],3.57,2.58,1.62,slab)
  barn([-15162,-1171.22,-15158.36,-1169.84],2.73)
  barn([-15178,-1157.42,-15172.39,-1155.11],3.46)
  barn([-15159.84,-1151.81,-15154.7,-1158.68],3.41)
  barn([-15204,-1111,-15199,-1116.56],3.5,2.54,1.64,slab)
  boundary([[-15200,-1172],[-15210,-1154],[-15231,-1127]])
  boundary([[-15186,-1179],[-15197,-1159]])
  boundary([[-15208,-1119],[-15194,-1133],[-15184,-1124]])
  boundary([[-15196,-1135],[-15186,-1146],[-15179,-1140]])
  boundary([[-15117,-1111],[-15132,-1096],[-15142,-1105]])
  parcel([[-15199,-1171],[-15188,-1178],[-15160,-1164],[-15172,-1149],[-15192,-1158]],lawn)
  path([[-15141,-1169],[-15150,-1163],[-15165,-1167],[-15172,-1164]],1.58)
  path([[-15180,-1186],[-15184,-1172],[-15194,-1149],[-15216,-1120]],1.69)
  beds(-15214,-1138,-15202,-1158,5)
  beds(-15201,-1132,-15194,-1143,3)
  for(const p of [[-15278,-1356,8],[-15272,-1331,8],[-15284,-1316,7],[-15257,-1295,9],
    [-15267,-1251,7],[-15251,-1201,7],[-15266,-1176,6],[-15230,-1188,9],
    [-15204,-1163,7],[-15208,-1129,8],[-15190,-1144,6],[-15125,-1103,6]])tree(g,...p)
}

// East of the village. OS 25-inch plots 241–252, 338–340,
// 353–355. Use the mapped long boundaries of the floodplain and
// leave the rushy margins by the river. Field margins, planting
// colour and the treatment of unmarked gaps are interpretive.
function eastMeadows(g){
  const rough={colour:'#788949',height:.304}
  const field={colour:'#a39d56',height:.187}
  const earth={colour:'#ab9c62',height:.051}
  const wet={colour:'#657a42',height:.356}
  parcel([[-15289,-1314],[-15279,-1369],[-15216,-1394],[-15172,-1358],
    [-15225,-1282]],pasture)
  quickset([[-15283,-1374],[-15274,-1343],[-15237,-1329],[-15209,-1352]],.98)
  quickset([[-15266,-1304],[-15240,-1292],[-15229,-1287]],1.09)
  quickset([[-15197,-1340],[-15168,-1360],[-15151,-1342],[-15134,-1320]],1.27)
  parcel([[-15166,-1357],[-15131,-1319],[-15067,-1323],[-15042,-1289],
    [-15029,-1263],[-15074,-1256],[-15102,-1261],[-15139,-1301]],rough)
  path([[-15096,-1248],[-15060,-1238],[-15023,-1228],[-14976,-1212],[-14960,-1197]],1.62,earth)
  quickset([[-15162,-1324],[-15124,-1280],[-15102,-1259]],1.14)
  quickset([[-15088,-1250],[-15066,-1243],[-15034,-1233],[-15009,-1226]],.96)
  fence([[-15089,-1243],[-15049,-1231],[-15023,-1223]])
  quickset([[-15069,-1223],[-15058,-1236]],.98)
  path([[-15046,-1233],[-15057,-1213],[-15063,-1205]],1.62,earth)
  parcel([[-15051,-1233],[-14956,-1212],[-14945,-1198],[-14969,-1192],
    [-15004,-1177],[-15021,-1192],[-15055,-1210]],pasture)
  quickset([[-15012,-1181],[-14986,-1195],[-14967,-1199],[-14946,-1199]],1.18)
  quickset([[-15003,-1155],[-14983,-1147],[-14965,-1134],[-14953,-1112],
    [-14952,-1076],[-14958,-1042],[-14981,-1008]],1.23)
  parcel([[-15027,-1150],[-15002,-1155],[-14967,-1135],[-14954,-1101],
    [-14964,-1044],[-14982,-1013],[-15012,-1046],[-15052,-1090],[-15015,-1135]],field)
  path([[-14938,-1184],[-14940,-1136],[-14932,-1100],[-14935,-1053],[-14929,-1015]],3.18,wet)
  path([[-14930,-1192],[-14917,-1168],[-14923,-1125],[-14922,-1080],[-14915,-993]],2.12,wet)
  for(const p of [[-15252,-1340,9],[-15234,-1332,6],[-15186,-1340,7],[-15153,-1331,9],
    [-15112,-1288,8],[-15090,-1257,9],[-15074,-1249,8],[-15059,-1232,8],
    [-15030,-1236,8],[-14965,-1204,9],[-14984,-1189,7],[-14995,-1149,9],
    [-14967,-1136,8],[-14956,-1112,8],[-14957,-1051,6],[-14973,-1019,9],
    [-14931,-1116,8],[-14934,-1069,7],[-14929,-1043,9],[-14926,-1009,7]])tree(g,...p)
  // Across the river. Narrow field strip by the eastern track and
  // the isolated hatched structure, interpreted as a small field shed.
  barn([-14788,-1331,-14782,-1333],4.17,2.72,1.81,slab)
  parcel([[-14896,-1287],[-14811,-1315],[-14787,-1278],[-14883,-1208]],pasture)
  parcel([[-14886,-1193],[-14779,-1267],[-14762,-1232],[-14878,-1153]],field)
  parcel([[-14885,-1140],[-14740,-1184],[-14806,-1140],[-14776,-1071],
    [-14723,-982],[-14835,-947],[-14882,-1006]],rough)
  parcel([[-14803,-1137],[-14736,-1182],[-14702,-1123],[-14771,-1079]],pasture)
  parcel([[-14771,-1074],[-14699,-1122],[-14645,-1009],[-14721,-975]],field)
  quickset([[-14929,-1287],[-14810,-1327],[-14829,-1399]],1.15)
  quickset([[-14809,-1322],[-14796,-1280],[-14885,-1219]],1.03)
  quickset([[-14908,-1178],[-14841,-1220],[-14784,-1257]],1.12)
  quickset([[-14891,-1146],[-14876,-1141],[-14812,-1186],[-14765,-1232]],1.11)
  quickset([[-14760,-1224],[-14718,-1138],[-14695,-1091],[-14654,-1013]])
  quickset([[-14743,-1189],[-14807,-1141],[-14774,-1074],[-14722,-975]])
  quickset([[-14767,-1078],[-14706,-1123]],1.18)
  quickset([[-14841,-948],[-14725,-975],[-14657,-1008]],.94)
  path([[-14881,-1048],[-14851,-1046],[-14841,-1027],[-14808,-1015],
    [-14803,-989],[-14819,-971],[-14808,-959],[-14790,-963],[-14788,-927]],3.16,wet)
  for(const p of [[-14813,-1359,8],[-14801,-1313,7],[-14798,-1285,9],
    [-14832,-1254,9],[-14874,-1226,7],[-14868,-1179,8],[-14829,-1175,9],
    [-14789,-1210,9],[-14761,-1222,7],[-14740,-1182,9],[-14803,-1139,8],
    [-14775,-1088,9],[-14738,-1101,6],[-14708,-1126,9],[-14734,-997,8],
    [-14849,-1044,7],[-14812,-1018,9],[-14817,-969,7],[-14803,-958,7]])tree(g,...p)
}
