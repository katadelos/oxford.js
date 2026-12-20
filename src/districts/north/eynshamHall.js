import {site} from '../../core/site.js'
import {run,face,pi,sides,opening,door,arch,oak,slate,trim} from '../../architecture/range.js'
import {masonry} from '../../architecture/materials.js'
import {hip} from './woodstockCentre.js'
import {house,barn,boundary,tile} from './wolvercotHouses.js'
import {parcel,path,oval,lawn,gravel} from '../../landscape/cover.js'
import {broadleaf,tree} from '../../landscape/trees.js'

// Sir Ernest George's 1904–08 house. NHLE 1368259, 1001288 and 1283937.
// NLS OS 25-inch SP3912, 538 and 372, aligned to the surviving H plan.
// EA 1 m DSM minus DTM gives 15–16 m ridges, locally above 18 m at the
// stacks. Profiles, armorial relief and service elevations interpreted.
const limestone='#beb7a7',dress='#c99e79',light='#e0c4a4',lead='#646367'

function balusters(f,w,y,high=.95){
  const n=Math.ceil(w/.49)
  f.box(0,y+.1,0,w,.2,.39,dress)
  f.box(0,y+high-.09,0,w+.08,.18,.43,light)
  for(let i=0;i<n;i++){
    const x=w*((i+.5)/n-.5)
    f.box(x,y+high*.49,0,.13,high-.22,.18,light)
    f.cyl(x,y+high*.36,0,.12,.09,.23,dress,6)
  }
}
function block(f,w,d,h){
  masonry(f,0,h/2-1,-d/2,w,h+2,d,limestone,0,'ashlar')
  f.block(0,-d/2,w,d)
  for(const y of [.45,4.85,8.97,h-.14])
    f.box(0,y,-d/2,w+.27,y<1?.46:.21,d+.27,dress)
  for(const x of sides)for(const z of [0,-d]){
    f.box(x*(w/2-.33),h/2,z+(z?.27:-.27),.75,h,.65,dress)
    for(let i=0;i<14;i++)f.box(x*(w/2-.39),.87+i*.85,z+(z?.15:-.15),.86,.36,.43,light)
  }
}
function lights(f,x,w=2.4,n=4,stair=false){
  if(stair)opening(f,x,4.92,w,7.04,n,4,light)
  else {
    opening(f,x,2.73,w,3.12,n,2,light)
    opening(f,x,6.96,w,2.89,n,1,light)
  }
  opening(f,x,10.66,w,2.03,n,1,light)
}
function flues(s,x,z,n){
  s.box(x,14.22,z,1.23,3.95,n*.61+.44,dress)
  for(const y of [15.91,16.21])s.box(x,y,z,1.45,.18,n*.61+.6,light)
  for(let j=0;j<n;j++){
    const b=z+.63*(j-(n-1)/2)
    s.box(x,17.42,b,.411,2.29,.411,dress,pi/4)
    for(const y of [18.26,18.53])s.box(x,y,b,.528,.157,.528,light,pi/4)
  }
}
function column(f,x,y,h){
  f.cyl(x,y+h/2,.29,.189,.242,h,dress,12)
  for(const dy of [.09,h-.09])f.box(x,y+dy,.29,.64,.18,.63,light)
  for(const k of sides)f.cyl(x+k*.19,y+h-.33,.42,.137,.137,.43,light,10,0,pi/2)
}
function centre(front,garden){
  const d=garden?1.9:4.83,w=5.22,f=face(front,0,d)
  block(f,w,d,12.4)
  if(garden)opening(f,0,2.85,3.06,3.14,5,2,light)
  else {
    door(f,0,2.58,3.07,oak)
    f.cyl(0,3.04,.061,1.27,1.27,.18,oak,26,0,pi/2)
    arch(f,0,3.06,1.38,1.35,.25,.31,light)
    for(let i=0;i<9;i++){
      const t=pi*(i+.5)/9
      f.beam(0,3.06,.213,1.12*Math.cos(t),3.06+1.12*Math.sin(t),.213,.067,'#966d46')
    }
    for(const k of sides)for(let i=0;i<7;i++)f.box(k*1.45,.28+i*.433,.19,.52,.4,.39,i%2?dress:light)
    for(const k of sides)for(const x of [.31,.92])
      for(const y of [.67,1.67,2.56])f.box(k*x,y,.245,.48,.72,.058,'#624432')
  }
  for(const y of [6.94,10.71])opening(f,0,y,2.77,y<8?2.86:2.18,4,1,light)
  for(const k of sides){
    column(f,k*1.85,4.98,3.88)
    column(f,k*1.85,9.13,3.1)
    f.box(k*2.21,13,.14,.57,1.43,.6,dress)
    f.ball(k*2.21,13.86,.14,.29,.31,.29,light)
  }
  f.box(0,12.94,0,3.8,1.21,.66,dress)
  f.cyl(0,13.51,0,1.13,1.13,.67,light,20,0,pi/2)
  arch(f,0,13.51,1.18,1.18,.39,.17,dress)
  f.ball(0,13.52,.41,.58,.74,.16,dress)
  for(const k of sides){
    f.beam(0,12.96,.605,k*.41,13.42,.605,.09,light)
    f.beam(k*.41,13.42,.605,k*.41,13.96,.605,.09,light)
    f.ball(k*1.23,13.15,.4,.26,.51,.13,light)
  }
}
function wing(s,k){
  const end=face(s,k*18.53,14.75),front=face(s,k*18.53,-14.75,pi)
  block(end,10.1,29.5,12.49)
  hip(face(s,k*18.53+4.96,0,pi/2),29.31,9.92,12.5,3.28,slate)
  for(const side of [front,end])balusters(face(side,0,.08),10.2,12.48)
  const outer=face(s,k*23.58,0,k*pi/2)
  for(const x of [-11,-5.6,0,5.6,11])lights(outer,x,2.24,3)
  balusters(outer,29.5,12.48)
  lights(front,0,4.34,6)
  for(const x of [-3.57,3.57])lights(front,x,1.01,2)
  for(const z of [-8.2,3.33,9.6])flues(s,k*18.53,z,3)
  // Three facets across the projecting garden window.
  end.box(0,5.67,.95,4.7,13.55,1.9,limestone)
  end.block(0,.95,4.7,1.9)
  const bay=face(end,0,1.9)
  lights(bay,0,3.52,5)
  balusters(bay,4.7,12.48)
  for(const dir of sides){
    const f=face(end,dir*3.3,.95,dir*pi/4)
    f.box(0,5.73,-.141,2.72,13.49,.28,limestone)
    lights(f,0,1.75,2)
    balusters(f,2.69,12.48)
    f.obstacle(0,0,2.67,.31)
  }
}
function mansion(s){
  const south=face(s,0,6.91),north=face(s,0,-6.91,pi)
  block(south,27.2,13.82,12.28)
  hip(south,27.2,13.82,12.29,2.98,slate)
  for(const k of sides){
    wing(s,k)
    for(const elevation of [north,south]){
      for(const x of [4.78,8.16,11.53])
        lights(elevation,k*x,2.17,3,elevation===north&&k<0&&x===4.78)
      balusters(face(elevation,k*8.01,0),10.84,12.33)
    }
    flues(s,k*8.83,-1.9,4)
    const loggia=face(s,k*10.06,10.79)
    loggia.box(0,4.45,-1.9,6.95,.44,3.91,dress)
    balusters(loggia,6.95,4.66)
    balusters(face(loggia,-k*3.44,-1.88,pi/2),3.77,4.66)
    for(const x of [-3.14,0,3.14]){
      column(loggia,x,-.3,4.59)
      loggia.obstacle(x,.29,.51,.51)
    }
  }
  centre(north,false)
  centre(south,true)
}

function urn(f,x,y){
  f.cyl(x,y+.27,0,.31,.11,.54,lead,10)
  f.cyl(x,y+.59,0,.4,.25,.22,lead,10)
  f.ball(x,y+.93,0,.148,.2,.148,lead)
}
function parapet(a,b,A,B,urns=false){
  const n=Math.ceil(Math.hypot(A-a,B-b)/5.6)
  const at=i=>[a+(A-a)*i/n,b+(B-b)*i/n]
  for(let i=0;i<n;i++){
    const f=run(...at(i),...at(i+1))
    f.box(0,-.41,0,f.w+.04,1.36,.52,limestone)
    balusters(f,f.w,.21,.81)
    f.obstacle(0,0,f.w,.51)
    for(const k of i?[1]:sides){
      const x=k*f.w/2
      f.box(x,.45,0,.61,1.62,.61,dress)
      f.box(x,1.21,0,.8,.17,.8,light)
      if(urns)urn(f,x,1.31)
    }
  }
}
function court(){
  for(const k of sides){
    const a=-11485+k*25.7,b=-5849-k*4
    parapet(a,b,a+4.25,b+26,true)
    parapet(a+5.3,b+32,a+7.1,b+44,true)
    parapet(a,b,-11483+k*4,-5849-k*.62,true)
    parcel([[-11484+k*5,-5851],[-11484+k*22,-5851-k*3],
      [-11477+k*22,-5810-k*3],[-11477+k*5,-5810]],lawn)
  }
  path([[-11502,-5802],[-11476,-5806],[-11451,-5810]],9.2)
  path([[-11505,-5817],[-11480,-5821],[-11451,-5826]],2.33)
  parcel([[-11484,-5808],[-11469,-5810],[-11466,-5796],[-11482,-5794]],gravel)
}
function terraces(){
  // The cross walk, two projecting fountain bays and the half-landings
  // follow the OS. Divide the retaining wall at the axial stair and
  // the lateral exits. The garden itself falls with the sampled terrain.
  parcel([[-11515,-5753],[-11419,-5768],[-11414,-5730],[-11508,-5715]],lawn)
  path([[-11513,-5748],[-11416,-5763]],3.9)
  path([[-11469,-5768],[-11464,-5733],[-11461,-5714]],5.1)
  path([[-11508,-5720],[-11415,-5734]],2.83)
  for(const k of sides){
    parapet(-11465+k*6,-5753-k,-11465+k*44,-5753-k*7)
    parapet(-11460+k*6,-5717-k,-11460+k*46,-5717-k*7)
    const x=-11462+47*k,z=-5739-7.3*k
    oval(x,z,8,8,0,gravel)
    const f=site(0,0,x,z)
    f.cyl(0,.03,0,3,3.1,.83,light,24)
    f.cyl(0,.46,0,2.66,2.66,.06,'#526d68',24)
    f.cyl(0,.94,0,.28,.57,1.18,dress,10)
    f.cyl(0,1.61,0,1.2,.37,.4,light,14)
    f.cyl(0,1.97,0,.16,.33,.47,dress,10)
    f.obstacle(0,0,5.47,5.47)
    for(let i=0;i<3;i++){
      const a=-11462+k*(8+i*4)
      oval(a,-5737-k*(8+i*4)*.155,1.4,8.31,-.155,{colour:i===1?'#965341':'#62703a',height:.26})
    }
  }
}

// The individual entries, NHLE 1283968 and 1052431, specify eight
// sides for both bark-faced buildings. Only the dairy has the louvre.
function pavilion(x,z,r,dairy){
  const f=site(0,0,x,z,-.15),w=2*r*Math.tan(pi/8)
  f.cyl(0,.98,0,r/.924,r/.924,3.84,'#604533',8,0,0,pi/8)
  f.cyl(0,4.25,0,.24,r/.924+.48,2.76,tile,8,0,0,pi/8)
  f.block(0,0,r*1.69,r*1.69)
  for(let i=0;i<8;i++){
    const t=i*pi/4,p=face(f,r*Math.sin(t),r*Math.cos(t),t)
    for(const k of sides){
      p.beam(k*.46*w,0,.06,k*.46*w,2.97,.06,.14,'#443626')
      p.beam(0,.15,.04,k*w*.38,.79,.04,.1,'#9d7652')
    }
    if(i===0)door(p,0,.95,2.1)
    else {
      opening(p,0,1.73,1.18,1.31,2,1,'#87633f')
      for(const k of sides){
        p.beam(k*.53,1.15,.13,-k*.53,2.3,.13,.064,trim)
        if(dairy)p.box(k*.93,1.72,.078,.47,1.35,.116,oak)
      }
    }
  }
  if(dairy){
    for(let i=0;i<5;i++)f.cyl(0,5.58+i*.143,0,.49,.59,.14,lead,8)
    f.cyl(0,6.48,0,.05,.79,.65,tile,8)
  }
}
function serviceYard(){
  pavilion(-11398,-5853,3.63,false)
  pavilion(-11413,-5792,2.96,true)
  // Stable court. Leave the western throat and kitchen garden gates open.
  barn(-11391,-5846,-11395,-5870,13,6.1,slate)
  barn(-11428,-5804,-11410,-5807,9,4.4,slate)
  barn(-11428,-5825,-11425,-5813,7,4.4,slate)
  barn(-11401,-5808,-11379,-5812,7,4.4,slate)
  barn(-11377,-5816,-11379,-5832,12,4.6,slate)
  barn(-11387,-5822,-11402,-5820,7,5.5,slate)
  house(-11451,-5793,-11434,-5796,5.43,2,5.86,limestone,slate)
  house(-11434,-5805,-11451,-5802,6.3,2,5.65,limestone,slate)
  barn(-11507,-5790,-11492,-5792,6.2,4.5,slate)
  parcel([[-11430,-5828],[-11384,-5835],[-11380,-5812],[-11424,-5805]],gravel)
  path([[-11435,-5863],[-11427,-5846],[-11425,-5833],[-11412,-5826],[-11411,-5813]],3.36)
  path([[-11425,-5833],[-11433,-5820],[-11435,-5810],[-11451,-5810]],2.8)
  boundary([[-11380,-5870],[-11384,-5897],[-11361,-5922],[-11340,-5926],
    [-11308,-5911],[-11304,-5891]],2.71)
  boundary([[-11300,-5850],[-11310,-5844],[-11379,-5833]],2.71)
  path([[-11300,-5879],[-11341,-5875],[-11347,-5913]],1.92)
  path([[-11341,-5875],[-11337,-5841]],1.85)
  path([[-11382,-5881],[-11341,-5875]],1.65)
  parcel([[-11381,-5897],[-11356,-5920],[-11336,-5923],[-11306,-5909],
    [-11301,-5851],[-11378,-5838]],{colour:'#857245',height:.13})
  for(let i=0;i<9;i++)path([[-11374+i*7,-5871],[-11371+i*7,-5844-i*.64]],3.64,
    {colour:i%3?'#788449':'#63733e',height:.27,priority:2})
  for(const points of [[-11360,-5916,-11339,-5919],[-11339,-5919,-11310,-5906]]){
    const f=run(...points)
    f.box(0,.18,-3.52,f.w,1.45,7.04,dress)
    f.box(0,1.78,-3.52,f.w,1.7,7.04,'#86999a')
    f.block(0,-3.52,f.w,7.04)
    hip(f,f.w,7.04,2.66,1.72,'#98adab')
    for(let x=-f.w/2;x<=f.w/2;x+=1.25){
      f.box(x,1.77,.04,.076,1.79,.09,trim)
      if(Math.abs(x)<f.w/2-3.4)f.beam(x,2.78,.1,x,4.5,-3.52,.08,trim)
    }
  }
}
function swissCottage(g){
  // OS SP3912, Swiss Cottage and Bath House. The projecting bargeboards,
  // gallery, timber boarding and small pool finishes are conjectural.
  const f=house(-11710,-5726,-11698,-5728,12.2,1,5.76,'#c5b69a',tile)
  f.box(0,2.92,.77,12.76,.21,1.84,oak)
  for(const k of sides)f.box(0,3.91,k*.07+1.61,12.51,.13,.15,oak)
  for(let j=-5;j<=5;j++){
    f.box(j*1.17,3.43,1.64,.14,.98,.18,oak)
    if(j%2){
      f.box(j*1.17,2.39,1.61,.19,6.09,.19,oak)
      f.obstacle(j*1.17,1.61,.19,.19)
    }else for(const k of sides)f.beam(j*1.17,3.04,1.66,j*1.17+k,3.88,1.66,.1,oak)
  }
  barn(-11691,-5735,-11680,-5737,4.5,2.6,tile)
  barn(-11720,-5698,-11698,-5701,9.7,3.4,slate)
  barn(-11708,-5675,-11720,-5673,8.8,3.2,slate)
  const pool=site(0,0,-11700,-5694,-.138)
  pool.box(0,-.31,0,6.3,1.38,12.9,limestone)
  pool.box(0,.39,0,4.69,.04,10.93,'#577578')
  pool.obstacle(0,0,5.19,11.52)
  path([[-11722,-5754],[-11715,-5723],[-11728,-5705],[-11721,-5663],
    [-11715,-5630],[-11688,-5614]],2.58)
  path([[-11715,-5723],[-11682,-5729],[-11620,-5718],[-11568,-5725],[-11513,-5748]],1.99)
  for(const [a,b,h] of [[-11739,-5721,16],[-11720,-5718,12],[-11669,-5726,14],
    [-11656,-5738,11],[-11641,-5747,13],[-11600,-5695,14],[-11581,-5706,15],
    [-11538,-5773,16],[-11546,-5787,11],[-11559,-5770,12],[-11557,-5756,14],
    [-11431,-5842,11],[-11405,-5868,12],[-11408,-5848,15],[-11368,-5951,16],
    [-11326,-5948,19],[-11311,-5938,12],[-11315,-5826,15],[-11326,-5810,13]]){
    if(h>14)tree(g,a,b,h,0,true)
    else broadleaf(g,a,b,h,true)
  }
}
export function eynshamHall(g){
  mansion(site(0,0,-11471,-5783,-.154))
  court()
  terraces()
  serviceYard()
  swissCottage(g)
}
