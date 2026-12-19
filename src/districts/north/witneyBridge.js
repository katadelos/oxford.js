import * as T from 'three'
import {site} from '../../core/site.js'
import {heightAt} from '../../landscape/terrain.js'
import {world} from '../../survey/southRoads.js'
import {run,face,arch,pi,trim,slate,brick,iron,door,shell,opening,stack,sash} from '../central/highSouthStone.js'
import {path,parcel,gravel,clay} from '../../landscape/cover.js'
import {tree,broadleaf} from '../../landscape/trees.js'
import {windrush} from '../../survey/windrush.js'

const stone='#bcaa8b',ash='#d1bb99',tile='#82776a',oak='#4d3a2d',sides=[-1,1]
const a=-15236.6,b=-3689.8,t=-.956,c=Math.cos(t),s=Math.sin(t)
const ends=sides.map(k=>heightAt(...world(a+15*k*c,b+15*k*s)))
export {ends as witneyEnds}
function level(x){
  return 18.86+(ends[Number(x>0)]-18.86)*Math.pow(Math.abs(x)/15,1.6)
}
export function witneyDeck(A,B){
  const x=(A-a)*c+(B-b)*s,z=(B-b)*c-(A-a)*s
  if(Math.abs(x)>15||Math.abs(z)>5.68)return null
  return level(x)
}
// Oxfordshire Bridges Book (1905), no.127, rebuilt 1822, repaired
// 1903. OS BM 273.7 on the downstream parapet. Arch profile and
// voussoirs inferred. Sample the approaches outside the graded banks.
function bridge(){
  const f=site(0,0,a,b,t)
  for(let i=-15;i<15;i++){
    const x=i+.5,y=level(x)-f.height
    const slope=Math.atan(level(i+1)-level(i))
    const length=1/Math.cos(slope)+.008
    f.box(x,y-.23,0,length,.46,11.31,'#9f9077',0,slope)
    for(const k of sides){
      f.box(x,y-.07,k*4.69,length,.31,1.54,ash,0,slope)
      f.box(x,y+.49,k*5.49,1.01,1.27,.52,stone)
      f.box(x,y+1.14,k*5.49,length,.17,.64,trim,0,slope)
    }
    const soffit=1.98*Math.sqrt(Math.max(0,1-x*x/54))-2.71-f.height+18.86
    const low=Math.abs(x)>7.5?y-4.77:soffit
    f.box(x,(y+low)/2-.21,0,1.012,y-low-.42,10.97,stone)
  }
  for(const k of sides){
    const side=face(f,0,5.51*k,k<0?pi:0)
    arch(side,0,16.15-f.height,7.34,1.98,.05,.34,trim)
    f.obstacle(0,5.49*k,28.7,.52)
    for(const x of [-14.5,-7.8,7.8,14.5]){
      const y=level(x)-f.height
      side.box(x,y-1.24,.07,.91,5.12,.73,ash)
      side.box(x,y+1.39,.07,1.06,.18,.84,trim)
    }
  }
}

// NHLE 1211895 and Witney Wool Trail (2019) p.20, street view.
// The three curved pediments screen seven openings (3, 2, 2).
// Two further bays to their left complete the nine-bay elevation.
// Keep the keyed heads, omit the conversion's new glazing and board.
function shapedGable(f,x,rise,stepped){
  const t=face(f,x,.09)
  const base=7.58,r=stepped?2.29:2.54,shoulder=base+rise-r
  const w=stepped?3.8:3.27
  const profile=new T.Shape()
  profile.moveTo(-w,base)
  for(const k of sides){
    const steps=[[w,base],[w,shoulder-.89],[3.14,shoulder-.89],
      [3.14,shoulder-.39],[2.77,shoulder-.39],[2.77,shoulder],[r,shoulder]]
    const points=stepped?steps:[[w,base],[w,shoulder],[r,shoulder]]
    if(k>0)points.reverse()
    for(let i=0;i<points.length;i++){
      const [u,h]=points[i]
      profile.lineTo(k*u,h)
      if(!i)continue
      const [v,y]=points[i-1]
      t.beam(k*u,h,.14,k*v,y,.14,.154,trim)
    }
    if(k<0)profile.absarc(0,shoulder,r,pi,0,true)
    if(stepped){
      t.cyl(2.81*k,shoulder-.17,.142,.292,.292,.16,ash,16,0,pi/2)
      t.cyl(2.81*k,shoulder-.17,.237,.157,.157,.059,trim,12,0,pi/2)
    }
  }
  profile.closePath()
  const panel=new T.Mesh(new T.ExtrudeGeometry(profile,{depth:.37,bevelEnabled:false}),
    new T.MeshLambertMaterial({color:stepped?stone:ash}))
  panel.position.z=-.29
  panel.castShadow=panel.receiveShadow=true
  t.add(panel)
  arch(t,0,shoulder,r,r,.14,.16,trim)
  const top=shoulder+r
  t.box(0,top+.05,.056,.48,.18,.42,ash)
  t.ball(0,top+.33,.056,.22,.24,.22,trim)
  opening(face(t,0,.099),0,shoulder+.38,1.74,1.76,3,3,iron)
}

function millLight(f,x,y,w,h){
  opening(f,x,y,w,h,4,4,iron)
  for(const k of sides)f.box(x+k*(w/2+.09),y,.061,.19,h+.18,.16,ash)
  f.box(x,y+h/2+.113,.052,w+.46,.222,.19,ash)
  f.box(x,y+h/2+.121,.11,.274,.37,.18,trim)
}

// Smith's Bridge Street Mill, c.1905. The 1899 street front,
// earlier river range and 280 ft weaving shops. Steam throughout.
// OS SP3510SE, EA 1 m DSM and DTM. Heights of demolished sheds,
// river lights, stack height and stair details are inferred.
function mill(g){
  const f=run(-15210.7,-3711.6,-15228.1,-3690.1)
  f.box(0,-1.71,-6.3,f.w,1.45,12.6,stone)
  const rear=shell(f,12.6,7.76,3.36,stone,slate)
  for(const x of [-11.79,-8.96,-6.13,-1.97,1.97,6.89,10.96]){
    for(const y of [2.06,5.62]){
      if(x===-8.96&&y<3){
        door(f,x,1.51,2.94,oak)
        opening(f,x,3.25,1.57,.36,3,0,iron)
      }else millLight(f,x,y,1.88,2.26)
      opening(rear,-x,y,1.82,2.22,4,4,iron)
    }
  }
  f.box(0,3.82,.078,f.w,.125,.196,ash)
  for(const x of [-13.56,-4.51,-3.93,3.98,4.56,13.49]){
    f.cyl(x,3.61,.17,.063,.063,8.12,iron,8)
    for(const y of [.51,3.64,7.41])f.cyl(x,y,.17,.099,.099,.092,iron,8)
  }
  for(const x of [-8.96,0,8.96])shapedGable(f,x,3.77,true)
  // Gable facing the bridge and river. Keep the foundation deep
  // where the bank falls away below the road deck.
  const water=face(f,f.w/2,-6.3,pi/2)
  water.box(0,-1.84,.031,12.62,2.39,.42,stone)
  water.box(0,.23,.11,12.68,.31,.34,ash)
  for(const x of [-4.54,-1.52,1.52,4.54])
    for(const y of [2.09,5.71])millLight(water,x,y,1.69,2.16)
  for(const k of sides){
    opening(water,k*1.53,8.68,1.4,1.38,3,3,iron)
    water.beam(k*6.33,7.75,.093,0,11.15,.093,.17,ash)
  }
  const loft=run(-15201,-3723.4,-15210.5,-3711.8)
  shell(loft,12.8,7.88,3.1,stone,slate)
  shapedGable(loft,-3.77,3.23,false)
  for(const y of [2.08,5.78]){
    sash(loft,-3.77,y,1.39,2.09,3)
    for(const k of sides)sash(loft,-3.77+k*1.43,y,.92,2.09,2)
    loft.box(-3.77,y+1.21,.1,4.48,.187,.39,trim)
    loft.box(-3.77,y+1.36,.123,4.69,.133,.51,ash)
    millLight(loft,3.73,y,2.61,2.28)
  }
  loft.gable(3.73,7.65,.05,.31,3.16,7.33,stone,pi/2)
  opening(face(loft,0,.21),3.73,8.81,1.41,1.53,3,3,iron)
  for(const k of sides)loft.beam(3.73+k*3.69,7.66,.21,3.73,10.91,.21,.22,brick)
  const end=face(loft,-loft.w/2,-6.4,-pi/2)
  for(const x of [-4.3,0,4.3])opening(end,x,5.73,1.69,2.36,3,4,iron)
  for(let i=0;i<21;i++)end.box(-5+i*.29,.1+i*.168,.81,.32,.15,1.51,iron)
  end.beam(-5,1,1.55,1,4.44,1.55,.061,iron)
  for(let i=0;i<=5;i++)end.box(-5+i*1.17,.55+i*.67,1.55,.052,1.01,.052,iron)
  door(face(end,0,.02),3.92,1.87,2.83,oak)
  const chimney=site(0,0,-15166.4,-3696,0)
  chimney.box(0,2.4,0,4,6.7,4,stone)
  chimney.cyl(0,17,0,1.09,1.94,25.6,stone,12)
  for(const y of [5.56,28.62,29.8])chimney.cyl(0,y,0,y<6?2.4:1.34,y<6?2.45:1.39,.41,ash,12)
  chimney.block(0,0,4,4)
  for(const [x,z,X,Z,d,h] of [
    [-15215,-3679,-15155,-3623,10.41,5.36],[-15206,-3690,-15142,-3630,10.74,6.27],
    [-15176,-3717,-15111,-3653,12.18,5.98],[-15162,-3732,-15098,-3667,10.35,5.41]
  ]){
    const r=run(x,z,X,Z)
    const back=shell(r,d,h,2.31,stone,x===-15215?tile:slate)
    for(const side of [r,back])for(let i=0;i<16;i++){
      const u=r.w*((i+.5)/16-.5)
      if(i%8===0)door(side,u,2.47,3.06,oak)
      else opening(side,u,h*.54,2.29,2.75,4,4,iron)
    }
    for(const k of sides)for(const u of [-2.23,2.23])opening(face(r,k*r.w/2,-d/2,k*pi/2),u,2.6,2,2.8,4,4,iron)
  }
  // Three broadleaf marks across the bridge, immediately
  // upstream on the opposite side of the road. OS SP3510SE.
  for(const p of [[-15260,-3731,8.6],[-15248,-3719,7.4],[-15235,-3709,8.2]])
    broadleaf(g,...p,true)
  parcel([[-15225,-3688],[-15191,-3731],[-15102,-3666],[-15147,-3628]],gravel)
}

// Smithy island and Witney Gas & Coke Co. works from the OS plan.
// Two tank diameters from the plate; guide frames, retort fittings,
// level of the telescoping bells and smithy doors conjectural.
function trades(){
  const smithy=run(-15404,-3194.2,-15402,-3165.8)
  shell(smithy,7.82,4.01,2.33,stone,tile)
  for(const x of [-11.3,-6.2,2.9,11.36])opening(smithy,x,1.81,1.64,1.49,3,2)
  for(const x of [-1.66,7.32]){
    door(smithy,x,3.08,3.21,oak)
    for(const k of sides)smithy.box(x+k*.74,1.55,.24,.07,3.07,.08,iron)
  }
  stack(smithy,-8.6,6.61,-3.9,3,brick)
  const end=face(smithy,smithy.w/2,-3.91,pi/2)
  door(end,1.68,1.01,2.29,oak)
  sash(end,-1.44,1.61,1.4,1.67)
  parcel([[-15387,-3255],[-15277,-3251],[-15276,-3219],[-15364,-3223]],clay)
  path([[-15395,-3276],[-15361,-3266],[-15329,-3252],[-15290,-3241]],3.2)
  for(const [x,z,r,h] of [[-15330,-3240,6.93,6.8],[-15290,-3230,5.37,4.61]]){
    const f=site(0,0,x,z)
    f.block(0,0,r*1.86,r*1.86)
    f.cyl(0,-.33,0,r+.39,r+.45,2.09,brick,28)
    f.cyl(0,h/2,0,r,r,h,'#464946',32)
    f.cyl(0,h+.33,0,r*.54,r,.66,'#595952',32)
    for(const y of [.74,h*.53,h-.24])f.cyl(0,y,0,r+.12,r+.12,.16,iron,32)
    for(let i=0;i<12;i++){
      const q=i*pi/6,p=face(f,Math.sin(q)*(r+.23),Math.cos(q)*(r+.23),q)
      p.box(0,5,0,.19,10,.19,iron)
      for(const y of [5.3,9.65])p.beam(0,y,0,(r+.23)*.5,y,-(r+.23)*.134,.11,iron)
      p.beam(0,.83,0,(r+.23)*.5,5.3,-(r+.23)*.134,.082,iron)
    }
  }
  for(const [x,z,X,Z,d,h] of [[-15343,-3244,-15341,-3253,12,5.16],[-15391,-3236,-15363,-3239,4.78,3.1],[-15363,-3244,-15356,-3246,5,3.57]]){
    const f=run(x,z,X,Z)
    shell(f,d,h,2.26,brick,slate)
    door(f,-f.w*.24,2.27,2.68,oak)
    opening(f,f.w*.25,1.84,1.66,1.85,3,3,iron)
  }
}
export function witneyBridge(g){
  bridge()
  mill(g)
  trades()
  for(let i=0;i<windrush.length;i++){
    const [x,z]=windrush[i]
    if(z< -3530||z> -1300||(z> -3200&&z< -3090)||(z> -2810&&z< -2640)||i%4===0)continue
    tree(g,x+(i%2?12:-13),z,8+i%8,i)
  }
}
