import {site} from '../../core/site.js'
import {lancet,tip} from '../../colleges/collegeGothic.js'
import {face,pitch,arch,door,pi,sides,lead,trim,iron,oak,gilt} from '../central/highSouthStone.js'
import {path,parcel,lawn} from '../../landscape/cover.js'
import {broadleaf} from '../../landscape/trees.js'

// St John the Baptist after Street's restoration. NHLE 1053287,
// Kelly's Oxfordshire p.63 (Leicester p16445coll4/49120), SP2512,
// Gretton, The Burford Records (1920), pl.VI, south transeptal
// chapels and Gild Chapel. Carving and tracery simplified. Use EA
// 1 m DSM/DTM heights (spire return 45.91 m) over the directory's
// considerably higher estimate. Follow OS siting at the sheet seam.
const stone='#bcae93',ashlar='#d0bfa0',shadow='#928774',glass='#364343'

function buttress(f,x,h){
  for(const [u,v,d] of [[-.19,.42,.92],[.42,.73,.71],[.73,1,.51]]){
    f.box(x,(v+u)*h/2,d/2,.76,(v-u)*h,d,stone)
    f.box(x,h*v,d/2,.85,.19,d+.14,ashlar,0,0,.34)
  }
  f.obstacle(x,.43,.76,.92)
}

function tower(f){
  f.box(0,11.18,0,8.16,24.62,8.16,stone)
  f.block(0,0,8.16,8.16)
  for(const y of [12.43,16.49,17.07,22.85,23.49]){
    f.box(0,y-.15,0,8.37,.118,8.37,shadow)
    f.box(0,y,0,8.63,.184,8.63,ashlar)
  }
  for(let i=0;i<4;i++){
    const side=face(face(f,0,0,i*pi/2),0,4.08)
    for(const k of sides){
      side.box(k*3.53,17.43,.082,.58,10.51,.32,ashlar)
      const x=k*1.48
      lancet(side,x,17.91,1.96,4.16,2,1.26,true)
      if(i===0||i===2){
        side.box(k*2.23,14.27,.042,.85,1.58,.14,glass)
        side.cyl(k*2.23,15.06,.037,.433,.433,.14,glass,12,0,pi/2)
        arch(side,k*2.23,15.06,.52,.55,.134,.127,trim)
        for(const j of sides)side.cyl(k*2.23+j*.51,14.27,.111,.093,.11,1.63,ashlar,8)
      }
    }
    side.box(0,23.86,0,8.17,.84,.46,ashlar)
    for(let j=-5;j<=5;j++){
      const x=j*.71
      side.box(x,23.87,.241,.49,.53,.058,shadow)
      side.box(x,23.87,.276,.35,.37,.058,stone)
      side.box(x,23.16,.21,.28,.26,.38,trim)
    }
    side.box(0,24.34,.018,8.58,.19,.69,trim)
    if(i===0){
      side.cyl(0,14.56,.09,1.34,1.34,.227,gilt,24,0,pi/2)
      side.cyl(0,14.56,.219,1.24,1.24,.069,'#303840',24,0,pi/2)
      for(let j=0;j<12;j++){
        const t=j*pi/6
        side.box(Math.sin(t),14.56+Math.cos(t),.27,.066,.27,.05,gilt,0,-t)
      }
      side.beam(0,14.56,.31,-.53,14.96,.31,.079,gilt)
      side.beam(0,14.56,.32,.24,15.52,.32,.057,gilt)
    }
  }
  for(const i of sides)for(const k of sides){
    if(i<0&&k>0)continue
    tip(f,3.72*i,24.19,3.72*k,2.9,.59)
  }
  // The square, crenellated stair turret rises above the south-west corner.
  const stair=face(f,-3.68,3.68)
  stair.box(0,17.48,0,1.89,16.72,1.89,stone)
  stair.box(0,25.71,0,2.12,.21,2.12,trim)
  for(const i of sides)for(const k of sides)stair.box(i*.694,26.07,k*.694,.52,.66,.52,ashlar)
  for(const h of [13.12,16.06,20.51,23.73])stair.box(0,h,.955,.176,.91,.048,glass)
  f.cyl(0,34.89,0,.114,4.16,22.17,stone,8,0,0,pi/8)
  for(let i=0;i<8;i++){
    const a=(i+.5)*pi/4
    f.beam(4.17*Math.sin(a),23.83,4.17*Math.cos(a),0,46.12,0,.118,ashlar)
  }
  f.ball(0,46.12,0,.19,.22,.19,gilt)
  f.box(0,46.65,0,.059,1.28,.059,iron)
  f.beam(-.43,46.82,0,.43,46.82,0,.069,iron)
}

// Three-storey porch. Leave the vault open to the recessed door.
// The pinnacles, canopy niches and central figure are visible in pl.VI.
function porch(f){
  const r=face(f,-10.95,12.71)
  for(const k of sides){
    r.box(k*2.29,.95,-2.99,1.66,4.46,5.98,ashlar)
    r.block(k*2.29,-2.99,1.66,5.98)
    for(let j=0;j<6;j++){
      const t=(j+.5)/6,w=1.46*t*t
      r.box(k*(1.46-w/2),3.14+t*1.73,-2.99,w,.31,5.98,ashlar)
    }
    const flank=face(r,k*3.12,-2.97,k*pi/2)
    for(const h of [5.12,7.82])lancet(flank,0,h,1.41,2.13,2,.72)
    for(const x of [1.56,1.79]){
      r.cyl(k*x,1.34,.21,.105,.125,3.67,trim,8)
      for(let j=0;j<7;j++){
        const a=j/7,b=(j+1)/7,u=t=>k*x*(1-t*t),v=t=>3.14+t*(x+.24)
        r.beam(u(a),v(a),.21,u(b),v(b),.21,.173,trim)
      }
    }
  }
  r.box(0,7.69,-2.99,6.24,5.72,5.98,ashlar)
  r.box(0,10.52,-2.99,6.42,.23,6.23,lead)
  door(face(r,0,-5.93),0,2.24,3.03,oak)
  for(let j=-4;j<=4;j++){
    const x=j*.649
    r.box(x,7.62,.04,.51,4.78,.109,stone)
    r.box(x-.292,7.61,.116,.081,5.17,.26,trim)
    for(const h of [6.74,8.49,10.11])for(const k of sides)
      r.beam(x+k*.294,h-.48,.183,x,h,.183,.081,trim)
  }
  for(const h of [5.02,8.52,10.47])r.box(0,h,.14,6.48,.176,.52,trim)
  for(const i of [-1,0,1]){
    const x=i*2.57,y=i?3.12:9.26
    if(i)buttress(r,x,2.12)
    r.box(x,y,.22,.72,1.99,.38,shadow)
    r.cyl(x,y-.15,.49,.134,.279,1.22,trim,8)
    r.ball(x,y+.61,.47,.174,.24,.178,trim)
    r.box(x,y-.84,.361,1.03,.21,.82,trim)
    r.box(x,y+.93,.33,1.07,.174,.92,trim)
    tip(r,x,y+1.02,.3,1.71,.59)
    tip(r,i*2.89,10.53,.017,i?2.17:3.16,.41)
  }
}

function church(){
  const p=site(0,0,-25678.8,-5900.1,.244)
  tower(p)
  function body(x,z,w,d,h,r,turn=0){
    const f=face(p,x,z,turn)
    f.box(0,h/2-.88,0,w,h+1.76,d,stone)
    f.block(0,0,w,d)
    f.box(0,.73,0,w+.27,.19,d+.27,ashlar)
    pitch(f,0,h,0,w,d,r,lead,stone)
  }
  body(-15.25,0,22.34,7.58,11.38,.88)
  body(11.29,0,14.42,7.11,8.87,1.69)
  const east=face(p,18.5,0,pi/2)
  lancet(east,0,2.31,4.72,6.42,5,2.43)
  const west=face(p,-26.42,0,-pi/2)
  lancet(west,0,4.26,5.14,6.68,5,2.36)
  door(west,0,2.24,2.27)
  west.cyl(0,2.28,.14,1.12,1.12,.16,oak,24,0,pi/2)
  for(const r of [1.17,1.42,1.66]){
    arch(west,0,2.28,r,r,.235,.19)
    for(const k of sides)west.cyl(k*r,1,.232,.117,.13,2.59,ashlar,8)
  }
  for(const k of sides){
    const yaw=k<0?pi:0
    for(const f of [east,west])buttress(f,k*3.12,f===east?8.32:10.51)
    const clerestory=face(p,-15.25,3.79*k,yaw)
    for(let i=-2;i<=2;i++)lancet(clerestory,i*4.28,8.48,2.41,2.29,3,.73)
    clerestory.box(0,11.74,0,22.45,.92,.41,ashlar)
    clerestory.box(0,12.25,0,22.55,.17,.61,trim)
    body(0,7.99*k,7.82,8.16,8.61,1.33,pi/2)
    const arm=face(p,0,k*11.9,yaw)
    lancet(arm,0,2.06,4.37,5.98,4,1.98)
    for(const j of sides){
      buttress(arm,j*3.59,7.34)
      arm.beam(j*4.18,8.61,.044,0,10.1,.044,.21,trim)
    }
    const rear=k<0?15.37:14.91
    const side=face(p,(rear+4.08)/2,9.32*k,yaw)
    body((rear+4.08)/2,6.44*k,rear-4.08,5.76,7.57,.86)
    for(const x of [-3.41,0,3.41])lancet(side,x,1.97,2.51,4.72,3,1.33)
    for(const x of [-5.11,-1.7,1.7,5.11])buttress(side,x,6.47)
    lancet(face(p,rear,k*6.44,pi/2),0,1.97,3.69,4.95,3,1.56)
  }
  body(-15.25,-7.28,22.34,6.98,6.65,.93)
  const north=face(p,-15.25,-10.77,pi)
  for(let i=-2;i<=2;i++){
    lancet(north,4.32*i,1.39,2.42,4.53,3,1.36)
    buttress(north,4.32*i-2.16,6.17)
  }
  lancet(face(p,-26.42,-7.28,-pi/2),0,1.49,3.27,4.53,3,1.37)
  body(-15.25,5.26,22.34,2.94,7.03,.49)
  // Gild Chapel projects well beyond the west door. St Thomas's
  // chapel between the porch and transept has the steeper gable.
  body(-24.1,9.69,20.16,5.92,7.31,.82)
  const guild=face(p,-24.1,12.65)
  for(const x of [-4.92,-.84,3.24,7.32])lancet(guild,x,1.29,2.42,5.29,3,1.28)
  for(const x of [-6.94,-2.88,1.2,5.28,9.31])buttress(guild,x,6.35)
  door(guild,-8.49,1.46,2.39)
  arch(guild,-8.49,2.39,.84,.93,.214,.159)
  guild.box(0,7.67,0,20.28,.84,.46,ashlar)
  guild.box(0,8.16,0,20.41,.16,.62,trim)
  lancet(face(p,-34.18,9.69,-pi/2),0,1.42,3.69,5.36,3,1.59)
  body(-5.95,9.42,5.38,3.74,8.36,2.39,pi/2)
  const thomas=face(p,-5.95,12.11)
  lancet(thomas,0,2.42,2.49,5.61,3,1.56)
  tip(thomas,0,10.72,0,.89,.24)
  porch(p)
}

function churchyard(g){
  const outline=[[-25730,-5897],[-25705,-5961],[-25634,-5906],[-25642,-5850],[-25712,-5870]]
  parcel(outline,lawn)
  path([[-25730.4,-5899.5],[-25718,-5897],[-25715,-5897]],2.43)
  path([[-25718.6,-5843.7],[-25706,-5875],[-25692.5,-5889.3]],2.29)
  path([[-25718,-5897],[-25706,-5875],[-25680,-5882],[-25661,-5885],[-25654,-5886],
    [-25649,-5907],[-25659,-5913],[-25705,-5924],[-25713,-5904],[-25718,-5897]],1.51)
  path([[-25706,-5875],[-25648,-5855],[-25642,-5856],[-25635,-5906],
    [-25704,-5956],[-25709,-5940],[-25710,-5925],[-25713,-5904]],1.27)
  // Tomb chests and headstones are indicative. Keep the marked paths
  // clear and leave the south prospect open, as in Gretton pl.VI.
  for(const [a,b,n] of [[-25708,-5889,4],[-25696,-5876,6],[-25694,-5871,8],[-25690,-5866,6],
    [-25681,-5877,7],[-25670,-5872,9],[-25664,-5866,5],[-25660,-5880,4],
    [-25700,-5936,8],[-25702,-5930,9],[-25695,-5943,4]]){
    const f=site(0,0,a,b,.25)
    for(let i=0;i<n;i++){
      const x=i*2.48
      if(i%5===2){
        f.box(x,.28,0,1.78,1.1,.96,stone)
        f.box(x,.86,0,1.99,.13,1.11,trim)
        f.obstacle(x,0,1.78,.96)
      }else{
        f.box(x,.31,0,.17,1.16,.67,ashlar)
        f.cyl(x,.88,0,.333,.333,.17,ashlar,12,pi/2)
        f.box(x+.097,.55,0,.029,.54,.48,shadow)
        f.obstacle(x,0,.17,.67)
      }
    }
  }
  broadleaf(g,-25719,-5885,6.1,true)
}

export function burfordChurch(g){
  church()
  churchyard(g)
}
