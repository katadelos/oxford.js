import {site} from '../../core/site.js'
import {face,pi,sides,passage,arch,pitch} from '../central/highSouthStone.js'
import {parcel,gravel} from '../../landscape/cover.js'

// Blenheim, c.1912. The registered OS 25-inch plate gives the open
// stable yard, the orangery glazing and the three aligned carriage arches.
// EA DSM and DTM, SP 43900 16300 at 1 m: the service ranges stand
// 11–13 m, clock towers 24 m, cistern gate 15 m and Orangery 8–9 m.
// Use the house frame and surviving ridges at the small OS offset.
// HE MOX1718 describes Vanbrugh's orders and Chambers' east gate. Use
// the plan for handedness: the Orangery and kitchen yard lie to the east.
// Views: East Kitchen Court Gate (print captioned 1890), Geograph
// 1001940 from the Great Court, Flickr 52393748525, RIBA 2025 Orangery
// south elevation. Yard glazing, lead pitches, stable fittings and the
// treatment of sculpture are interpretations.
const stone='#c9b28a',light='#dbc79e',shade='#a18b6e',lead='#66676a'
const pane='#38454c',frames='#ede4cf',gold='#cfac5e',iron='#282d2e'
const axis=-62

function disk(f,x,y,z,r,c){
  f.cyl(x,y,z,r,r,.059,c,28,0,pi/2)
}

function sash(f,x,y,w,h,round=true,lights=3,rows=4){
  const r=w/2
  f.box(x,y+h/2,.036,w,h,.09,{inset:pane})
  for(const k of sides)f.box(x+k*(r+.035),y+h/2,.081,.099,h+.045,.159,light)
  f.box(x,y-.074,.106,w+.38,.159,.366,light)
  if(round){
    disk(f,x,y+h,.068,r,pane)
    arch(f,x,y+h,r+.044,r+.044,.116,.122,light)
    for(let i=1;i<6;i++){
      const a=i*pi/6
      f.beam(x,y+h,.121,x+r*Math.cos(a),y+h+r*Math.sin(a),.121,.045,frames)
    }
  }
  for(let i=1;i<lights;i++)f.box(x+(i/lights-.5)*w,y+h/2,.129,.049,h,.045,frames)
  for(let j=1;j<=rows;j++)
    f.box(x,y+j*h/rows,.129,w,j===rows||j*2===rows?.086:.041,.053,frames)
}

function courses(f,w,h){
  for(const [y,t,d,c] of [[.32,.81,.32,shade],[.84,.17,.38,light],
    [h-1.29,.33,.29,shade],[h-1,.255,.57,light],[h-.075,.192,.36,light]]){
    f.box(0,y,d*.32,w,t,d,c)
  }
}

// The lead roof falls behind a parapet. Keep the tall ranges contiguous
// at the corners, with the clock and gate passages cut right through.
function range(f,x,z,w,d,h,r=.96){
  const p=face(f,x,z)
  p.box(0,h/2-1,0,w,h+2,d,stone)
  p.block(0,0,w,d)
  p.box(0,h+.02,0,w-.7,.12,d-.7,shade)
  const a=w>=d?p:face(p,0,0,pi/2)
  pitch(a,0,h+.09,0,Math.max(w,d)-1.33,Math.min(w,d)-1.33,r,lead,shade)
  for(const k of sides){
    courses(face(p,0,k*d/2,k===1?0:pi),w,h)
    courses(face(p,k*w/2,0,k*pi/2),d,h)
  }
  return p
}

function urn(f,x,y,z,scale=1){
  for(const [v,R,r,h] of [[.11,.31,.34,.22],[.42,.19,.26,.48],[.85,.43,.22,.49],
    [1.18,.42,.49,.22],[1.41,.23,.4,.27]])
    f.cyl(x,y+v*scale,z,R*scale,r*scale,h*scale,light,10)
  f.ball(x,y+1.63*scale,z,.167*scale,.212*scale,.167*scale,gold)
}

function doric(f,x,z,h,r,rustic=false){
  f.cyl(x,h/2,z,r*.82,r,h,stone,16)
  for(const [y,m,t] of [[.31,1.22,.61],[.74,1.15,.21],[h-.5,.96,.15],[h-.25,1.19,.29]])
    f.cyl(x,y,z,r*m,r*m,t,light,16)
  if(rustic)for(let y=1.05;y<h-.7;y+=.58){
    const radius=r*(1.066-.178*y/h)
    f.cyl(x,y,z,radius,radius,.49,light,16)
  }
  f.box(x,h,z,r*2.63,.22,r*2.63,light)
}

function portico(f,x,h){
  for(const k of sides){
    for(const u of [2.26,3.38])doric(f,x+k*u,.84,h,.448)
    f.box(x+2.83*k,h+.46,.8,2.54,.79,1.93,light)
    f.box(x+2.83*k,h+.938,.8,2.7,.24,2.12,shade)
    f.beam(x+k*4.24,h+1.05,1.75,x,h+2.75,1.75,.26,light)
    f.beam(x+k*4.24,h+1.05,.16,x,h+2.75,.16,.26,light)
    f.box(x+2.12*k,h+1.9,.955,4.56,.18,1.75,lead,0,-k*Math.atan2(1.7,4.24))
    f.obstacle(x+2.83*k,.84,2.1,.96)
  }
  f.gable(x,h+1,.11,.28,1.69,8.31,stone,pi/2)
}

function clock(f){
  disk(f,0,20.52,.074,1.39,gold)
  disk(f,0,20.52,.112,1.306,'#486574')
  for(let i=0;i<12;i++){
    const a=i*pi/6
    f.box(1.078*Math.sin(a),20.52+1.078*Math.cos(a),.169,.098,.332,.062,gold,0,-a)
  }
  f.beam(0,20.52,.21,.65,20.88,.21,.116,gold)
  f.beam(0,20.52,.22,-.376,19.45,.22,.077,gold)
  disk(f,0,20.52,.252,.122,gold)
}

function belfry(f){
  f.box(0,13.66,0,8.17,4.71,8.57,stone)
  f.box(0,19.79,0,5.19,7.92,5.43,stone)
  for(const [y,w,t,c] of [[12.45,9.48,.38,light],[15.79,8.98,.42,light],
    [16.18,8.68,.23,shade],[22.28,5.87,.49,light],[22.78,6.16,.23,shade],
    [23,5.52,.3,light],[23.34,3.28,.5,shade],[23.74,2.31,.39,lead],[24.06,1.47,.33,lead]])
    f.box(0,y,0,w,t,w+.19,c)
  for(let i=0;i<4;i++){
    const front=i%2===0
    const side=face(f,0,0,i*pi/2)
    const upper=face(side,0,front?2.72:2.61)
    const lower=face(side,0,front?4.3:4.09)
    if(front)clock(upper)
    else sash(upper,0,18.6,1.57,2.17,true,2,3)
    lower.box(0,13.72,.035,2.64,2.67,.09,{inset:iron})
    disk(lower,0,15,.075,1.32,iron)
    arch(lower,0,15,1.47,1.47,.266,.298,light)
    arch(lower,0,14.73,3.45,2.41,.42,.352,light)
    for(const k of sides){
      lower.box(k*1.73,13.99,.18,.48,3.37,.47,light)
      upper.box(k*2.17,19.24,.137,.58,6.2,.44,light)
      upper.beam(k*2.42,19.81,.24,k*2.62,17.96,.24,.37,light)
      upper.beam(k*2.62,17.96,.24,k*3.82,16.27,.24,.37,light)
    }
  }
  for(const k of sides)for(const j of sides)urn(f,k*2.41,23.14,j*2.47,.87)
  f.ball(0,24.81,0,.699,.699,.699,gold)
}

function gateway(f,k){
  // Local +Z looks into the Great Court on both sides. The opposite
  // elevation has flush pilasters and a smaller clock over the service yard.
  const d=k>0?14:16
  const a=face(f,k*51,axis,-k*pi/2)
  a.w=12
  passage(a,d,11.61,2.47,4.13,1.71,stone)
  const back=face(a,0,-d,pi)
  for(const side of [a,back]){
    for(const j of sides){
      for(let i=0;i<18;i++)side.box(j*4.25,.295+i*.565,.023,3.49,.53,.163,i%2?stone:light)
      if(side===a){
        for(const u of [3.33,5.23])doric(side,j*u,1.01,10.03,.625,true)
        side.obstacle(j*4.28,1,3.08,1.32)
      }
      side.box(j*4.28,10.61,.49,3.8,.93,1.98,stone)
      side.box(j*4.28,11.24,.52,4.04,.39,2.17,light)
      side.box(j*4.28,11.58,.52,3.62,.31,1.86,shade)
      urn(side,j*4.28,11.79,.51,.84)
    }
    for(let i=-15;i<=15;i++){
      const h=Math.sqrt(2.126**2-(i*.137)**2)
      side.box(i*.137,7.35+h/2,.121,.14,h,.096,{inset:pane})
    }
    side.box(0,7.34,.241,4.98,.14,.25,light)
    arch(side,0,7.35,2.25,2.19,.226,.197,light)
    for(let i=1;i<8;i++){
      const angle=pi*i/8
      side.beam(0,7.35,.238,2.09*Math.cos(angle),7.35+2.09*Math.sin(angle),.238,.06,frames)
    }
    side.box(0,10.74,.27,12.38,.33,.77,light)
    side.box(0,11.33,.33,12.71,.31,.995,light)
  }
  belfry(face(a,0,-d/2))
}

function bays(f,n,w){
  for(let i=0;i<n;i++){
    const x=w*((i+.5)/n-.5)
    sash(f,x,1.61,1.31,3.61,true,3,6)
    sash(f,x,7.79,1.34,1.63,false,3,3)
  }
  f.box(0,6.91,.122,w,.29,.34,light)
  f.box(0,7.16,.135,w,.13,.41,shade)
}

function wings(f,k){
  gateway(f,k)
  for(const j of sides){
    const north=j<0
    const z=north?-74.5:-50
    const d=north?13:12
    const w=k>0?10:17
    range(f,k*(54+w/2),z,w,d,10.82,.98)
    for(const u of sides)bays(face(f,k*(54+w*(u===1?1:0)),z,k*u*pi/2),4,d)
    for(const u of sides){
      const x=k*(54+w/2+u*2.92)
      f.box(x,11.93,z,1.48,2.51,1.78,stone)
      f.box(x,13.15,z,1.84,.27,2.14,light)
    }
    const lo=north?49.5:44,hi=k>0?75:72
    const mid=(hi+lo)/2,b=north?-87.5:-37.5
    range(f,k*mid,b,hi-lo,13,11.33,1.18)
    for(const u of sides){
      const front=face(f,k*mid,b+6.5*u,u>0?0:pi)
      bays(front,7,hi-lo)
      for(const v of sides)front.box(v*((hi-lo)/2-.55),5.36,.17,1.05,10.77,.47,light)
      bays(face(f,k*(u===1?hi:lo),b,k*u*pi/2),3,13)
    }
    for(const u of sides){
      const x=k*(mid+u*6.32)
      f.box(x,12.15,b,1.87,2.58,1.65,stone)
      f.box(x,13.43,b,2.23,.25,1.96,light)
    }
  }
}

function cistern(f){
  const front=face(f,133,axis,pi/2)
  front.w=14
  passage(front,14,14.53,3.03,6.2,2.89,stone)
  const rear=face(front,0,-14,pi)
  for(const p of [front,rear]){
    arch(p,0,6.24,3.51,3.48,.18,.66,shade)
    p.box(0,13.16,.22,14.57,.4,.69,light)
    p.box(0,14.5,.2,14.38,.27,.72,light)
    for(const k of sides){
      p.box(6.34*k,6.6,.194,1.16,13.26,.46,light)
      p.box(k*5.13,1.21,.19,3.93,2.58,.54,shade)
      for(const y of [2.5,6.15,12.57])p.box(5.17*k,y,.35,3.84,.29,.73,light)
      urn(p,k*5.95,14.59,.09,1.19)
      if(p===rear)continue
      const x=k*4.98
      p.box(x,7.85,.055,1.32,3.12,.139,{inset:shade})
      disk(p,x,9.42,.111,.656,shade)
      arch(p,x,9.42,.76,.76,.147,.18,light)
      p.cyl(x,7.47,.297,.205,.442,1.98,light,8)
      p.ball(x,8.49,.31,.388,.49,.25,light)
      p.ball(x,9.15,.313,.219,.29,.231,light)
      for(const j of sides)p.beam(x+j*.35,8.67,.31,x+j*.45,7.57,.57,.164,stone)
      arch(p,x,11.59,1.03,-.73,.224,.158,light)
      for(const j of sides)p.ball(x+j,11.56,.22,.183,.291,.23,light)
      const X=k*3.86
      p.box(X,2.05,.83,1.28,4.18,1.41,light)
      for(const i of sides)for(const j of sides)p.ball(X+i*.34,4.39,.83+j*.34,.273,.273,.273,iron)
      p.cyl(X,7.29,.83,.239,.729,5.33,light,4,0,0,pi/4)
      p.obstacle(X,.81,1.34,1.58)
      // The paired iron leaves stand open against the reveals.
      for(let i=0;i<16;i++)p.box(k*2.904,2.95,-.4-i*.184,.062,5.9,.059,iron)
      for(const y of [.26,2.74,5.63]){
        p.box(k*2.904,y,-1.78,.109,.112,3.1,iron)
        for(let i=0;i<5;i++)p.ball(k*2.88,y,-.66-.54*i,.126,.12,.126,gold)
      }
    }
  }
  for(const k of sides){
    const x=126,z=axis+k*18
    range(f,x,z,11,22,7.87,1.02)
    const outside=face(f,131.5,z,pi/2)
    const inside=face(f,120.5,z,-pi/2)
    for(let i=-2;i<=2;i++){
      const u=i*4.19
      outside.box(u,3.42,.19,1.09,6.91,.51,light)
      disk(outside,u,5.66,.483,.38,iron)
      sash(inside,u,1.02,1.97,3.12,true,3,5)
    }
  }
  f.cyl(126,17.8,axis,.075,.113,6.61,iron,8)
}

function kitchen(f){
  cistern(f)
  range(f,97.75,-87.5,45.5,13,7.32,.85)
  range(f,97.75,-37.5,45.5,13,7.44,.96)
  for(const z of [-81,-44,-31,-94]){
    const p=face(f,97.75,z,z===-44||z===-94?pi:0)
    const orangery=z===-31
    for(let i=-5;i<=5;i++){
      const x=i===0?0:Math.sign(i)*(5.29+(Math.abs(i)-1)*3.98)
      sash(p,x,.38,2.57,4.29,true,4,6)
      p.box(x,4.71,.1,3,.18,.25,light)
      if(!orangery){
        p.box(x,7.68,0,1.78,.73,.75,stone)
        p.box(x,8.08,0,1.97,.14,.84,light)
      }
    }
    if(z!==-94)portico(p,0,6.44)
  }
  for(const z of [-94,-31]){
    const p=face(f,126,z,z===-94?pi:0)
    for(const x of [-3.59,0,3.59])sash(p,x,1.12,1.74,3.42,true,3,5)
  }
}

function stables(f){
  range(f,-92,-88,40,12,4.83,2.31)
  range(f,-106,-74.5,12,15,4.76,2.18)
  range(f,-92.5,-44.5,41,5,3.93,1.24)
  range(f,-108,-54.5,10,15,3.44,1.09)
  const court=face(f,-92,-82)
  const lane=face(f,-92,-94,pi)
  for(let i=-3;i<=3;i++){
    const x=i*5.42
    court.box(x,1.97,.057,3.46,4,.111,shade)
    for(let n=0;n<14;n++)
      court.box(x+(n-6.5)*.225,1.8,.132,.209,3.67,.09,n%3?'#534432':'#614936')
    for(const k of sides){
      court.box(x+k*1.682,1.92,.174,.25,3.91,.285,light)
      for(const y of [.42,2.92])court.box(x+k*1.07,y,.205,.95,.089,.055,iron)
    }
    court.box(x,3.77,.213,3.81,.221,.334,light)
    sash(lane,x,1.82,1.51,1.33,true,3,2)
  }
  const returnWall=face(f,-100,-74.5,pi/2)
  for(const x of [-4.56,0,4.56])sash(returnWall,x,1.26,1.71,1.78)
  const south=face(f,-92.5,-47,pi)
  for(let i=-5;i<=5;i++)sash(south,i*3.62,1.12,1.21,1.42,true,3,2)
  const end=face(f,-103,-54.5,pi/2)
  for(const x of [-4.7,0,4.7])sash(end,x,1.05,1.18,1.37)
}

export function blenheimCourts(){
  const f=site(0,0,-6891,-9577.5,-.567)
  for(const k of sides)wings(f,k)
  kitchen(f)
  stables(f)
  for(const [x,z,X,Z] of [[-111,-89,-58,-44],[58,-85,127,-36],[126,-79,154,-45],[-119,-66,144,-58]]){
    parcel([f.point(x,z),f.point(X,z),f.point(X,Z),f.point(x,Z)],gravel)
  }
}
