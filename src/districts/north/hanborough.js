import * as T from 'three'
import {site} from '../../core/site.js'
import {grid} from '../../survey/southRoads.js'
import {wortonBridge,burleighBridge,farmBridge,brookBridge,pondBridge,
  riverBridge,floodBridge,sluice} from '../../survey/worton.js'
import {gradeTerrain} from '../../landscape/terrain.js'
import {parkPlanting} from './blenheimWoods.js'
import {hedge} from './duckWest.js'
import {tree,broadleaf} from '../../landscape/trees.js'
import {path,parcel,pasture,gravel} from '../../landscape/cover.js'
import {run,sides,arch,stone,trim,brick,slate,oak} from '../central/highSouthStone.js'
import {dormer,stoneSlate} from './wolvercotHouses.js'
import {house,barn,boundary} from './ducklington.js'

// OS SP4314 BM 277.3 (railway), SP4414 BM 230.0 (Evenlode) and
// SP4308 Chilmore Bridge. Interpolate the road crowns from the bench
// marks and EA DTM beyond the banks. Widths inside the parapets.
// Share the OS axis and both landings with the highway centre line.
// RAIB 01/2024 §19 describes the single skew arch of the 1853 Yarnton
// Road bridge. The other two rail crossings follow their own GWR
// chords. Rises and wing walls inferred from the cutting and EA DTM.
function crossing(axis,width,span,top,left,right,details){
  return {...axis,end:axis.length,width,span,top,left,right,...details}
}
const crossings=[
  {a:-7834,b:-7793.2,angle:-.062,width:6.7,span:24,end:46,top:19.79,left:19.87,right:18.27,rail:.576},
  {a:-6955,b:-7737,angle:.496,width:6.1,span:9,end:21,top:5.49,left:4.52,right:4.56},
  {a:-7991,b:-2472,angle:1.289,width:6.8,span:4,end:16,top:-.69,left:-1.28,right:-1.07},
  crossing(wortonBridge,5.5,13,12.27,7.83,9.04,{rail:.414}),
  crossing(burleighBridge,5.02,16,16.94,12.94,12.15,{rail:.599}),
  crossing(farmBridge,3.1,12,15.92,13.86,10.94,{rail:.519}),
  crossing(brookBridge,7.88,4.1,3.82,3.24,3.44,{radius:2.7,rise:1.13}),
  crossing(pondBridge,5.21,3.4,3.57,3.15,3.24,{radius:2.25,rise:1}),
  crossing(riverBridge,5.62,9.3,1.68,-2.16,1.44,{radius:7.5,rise:4}),
  crossing(floodBridge,6.24,6,-1.51,-2.76,-2.66,{radius:4.3,rise:1.47}),
  crossing(sluice,1.8,2.7,-2.13,-2.18,-2.12,{timber:true}),
  // SP4311 BM 212.8 and SP4309. Keep the three pecked routes on
  // narrow timber spans. Deck levels and trestle construction inferred.
  {a:-7552,b:-4642,angle:1.798,width:5.9,span:3.8,end:13,top:.99,left:.91,right:.82,radius:1.68,rise:.58},
  // The FP west of City Farm crosses on the gravel bed at the ford.
  {a:-8864,b:-4662,angle:-1.249,width:2.64,span:2.4,end:9.49,top:7.48,left:7.98,right:8.04,ford:true},
  {a:-7991,b:-4858,angle:Math.PI/2,width:1.72,span:3.2,end:7,top:3.54,left:3.6,right:3.32,plank:true},
  {a:-6634.5,b:-6077.4,angle:1.914,width:1.5,span:8,end:13.38,top:1.7,left:1.08,right:1.5,plank:true},
  {a:-6812,b:-3958,angle:.359,width:1.56,span:4.4,end:8.54,top:-1.52,left:-1.38,right:-1.69,plank:true}
]
function crown(p,x){
  const t=Math.max(0,(Math.abs(x)-p.span)/(p.end-p.span))
  return p.top+t*((x<0?p.left:p.right)-p.top)
}
function local(p,a,b){
  const c=Math.cos(p.angle),s=Math.sin(p.angle)
  return [(a-p.a)*c+(b-p.b)*s,(b-p.b)*c-(a-p.a)*s]
}
export function hanboroughDeck(a,b){
  for(const p of crossings){
    if(Math.abs(a-p.a)>p.end+4||Math.abs(b-p.b)>p.end+4)continue
    const [x,z]=local(p,a,b)
    if(Math.abs(x)<=p.end&&Math.abs(z)<=p.width/2+.24)return crown(p,x)
  }
  return null
}
export function gradeBridges(){
  for(const p of crossings){
    const r=p.end+8
    gradeTerrain(p.a-r,p.b-r,p.a+r,p.b+r,(X,Z,h)=>{
      const [x,z]=local(p,...grid(X,Z))
      // The sluice sits between two very short landings. Support the
      // house path on the high bank without filling the open race.
      if(p.timber){
        const weight=Math.min(1,(x-.65)/2,(12-x)/5,(6-Math.abs(z))/3)
        return weight>0?h+weight*(-2.16-h):h
      }
      if(p.ford){
        const t=Math.min(1,(p.end+4-Math.abs(x))/4,(6-Math.abs(z))/3)
        const bed=crown(p,Math.max(-p.end,Math.min(p.end,x)))
        return t>0?h+t*(bed-h):h
      }
      if(p.plank){
        const t=Math.min(1,(p.end+3-Math.abs(x))/3,(Math.abs(x)-p.span+1)/2,(3.5-Math.abs(z))/2)
        const deck=crown(p,Math.max(-p.end,Math.min(p.end,x)))
        return t>0?h+t*(deck-.06-h):h
      }
      if(Math.abs(x)>p.end+7||Math.abs(z)>11)return h
      const weight=Math.min(1,(11-Math.abs(z))/6,(p.end+7-Math.abs(x))/8)
      // Leave the cutting and channels open under the central spans.
      const ceiling=crown(p,Math.max(-p.end,Math.min(p.end,x)))-.19*Math.min(1,(p.end+2-Math.abs(x))/5)
      const floor=ceiling-8*Math.max(0,Math.min(1,(p.span-Math.abs(x))/5))
      return h+weight*(Math.max(floor,Math.min(h,ceiling))-h)
    })
  }
}

// NHLE 1367945. The 1798 bridge has a pair of round arches under an
// ashlar string and parapet. The exact spring and cutwater are inferred.
// The station photograph in Hanborough Parish Appraisal shows a
// masonry arch too. Shear its soffit along the surveyed track bearing
// so the springing on each face stays normal to the two running lines.
function vault(f,y,x,r,width,colour,rise=r,skew=0){
  const outline=new T.Shape()
  outline.moveTo(-r,y-.22)
  for(let i=0;i<=24;i++){
    const a=i*Math.PI/24
    outline.lineTo(-r*Math.cos(a),y-.65-rise+rise*Math.sin(a))
  }
  outline.lineTo(r,y-.22)
  const mesh=new T.Mesh(new T.ExtrudeGeometry(outline,{depth:width,bevelEnabled:false}),
    new T.MeshLambertMaterial({color:colour}))
  mesh.geometry.translate(0,0,-width/2)
  if(skew)mesh.geometry.applyMatrix4(new T.Matrix4().makeShear(0,0,0,0,skew,0))
  mesh.position.x=x
  mesh.receiveShadow=mesh.castShadow=true
  f.add(mesh)
  for(const k of sides){
    arch(f,x+k*width/2*skew,y-.65-rise,r+.09,rise+.09,k*(width/2+.06),.31,trim)
    if(!skew)f.box(x+k*(r+.53),y-2.8,0,1.06,5.1,width,colour)
  }
}
function footbridge(f,p){
  const y=x=>crown(p,x)-f.height
  for(const [a,b] of [[-p.end,-p.span],[-p.span,p.span],[p.span,p.end]]){
    const n=Math.ceil((b-a)/.28),w=(b-a)/n
    const tilt=Math.atan2(y(b)-y(a),b-a)
    for(let i=0;i<n;i++){
      const x=a+(i+.5)*w
      f.box(x,y(x)-.052,0,w/Math.cos(tilt)-.009,.104,p.width+.2,i%3?'#897557':'#938064',0,tilt)
    }
    for(const k of sides){
      const z=k*p.width/2
      f.beam(a,y(a)-.19,z*.82,b,y(b)-.19,z*.82,.2,oak)
      for(const h of [.52,1.03])f.beam(a,y(a)+h,z,b,y(b)+h,z,.087,oak)
      f.obstacle((a+b)/2,z,b-a,.106)
      const bays=Math.ceil((b-a)/2.6)
      for(let i=0;i<bays;i++){
        const x=a+i*(b-a)/bays
        f.box(x,y(x)+.41,z,.116,1.36,.116,oak)
      }
      if(b===p.end)f.box(b,y(b)+.41,z,.116,1.36,.116,oak)
    }
  }
  const spans=Math.ceil(2*p.span/5)
  for(let i=0;i<=spans;i++){
    const x=p.span*(2*i/spans-1)
    f.box(x,y(x)-.36,0,.24,.17,p.width+.16,oak)
    for(const k of sides)f.box(x,y(x)-1.89,k*p.width*.39,.22,3.1,.22,oak)
  }
}
function bridges(){
  for(const p of crossings){
    const f=site(0,0,p.a,p.b,p.angle),y=p.top-f.height
    if(p.timber||p.ford)continue
    if(p.plank){footbridge(f,p);continue}
    const w=p.width,colour=stone
    for(const [start,end] of [[-p.end,-p.span],[-p.span,p.span],[p.span,p.end]]){
      const mid=(start+end)/2,dy=crown(p,end)-crown(p,start)
      const slope=Math.atan2(dy,end-start),length=Math.hypot(end-start,dy)
      const top=crown(p,mid)-f.height
      f.box(mid,top-.14,0,length+.05,.28,w+.7,'#ac997a',0,slope)
      for(const k of sides){
        const z=k*(w/2+.2)
        f.box(mid,top-.31,z,length+.05,.21,.66,trim,0,slope)
        f.box(mid,top+.37,z,length+.02,1.16,.45,colour,0,slope)
        f.box(mid,top+1,z,length+.04,.14,.54,trim,0,slope)
      }
    }
    for(const k of sides)f.obstacle(0,k*(w/2+.2),p.end*2,.44)
    if(p.rail){
      const skew=1/Math.tan(p.rail-p.angle),half=(w+.76)/2
      const r=4.87/Math.abs(Math.sin(p.rail-p.angle))
      vault(f,y,0,r,half*2,brick,4.87,skew)
      // The two solid haunches each run from a skew spring to the bank.
      for(const k of sides){
        const side=new T.Shape()
        side.moveTo(k*r-skew*half,-half)
        side.lineTo(k*r+skew*half,half)
        side.lineTo(k*(p.span-3),half)
        side.lineTo(k*(p.span-3),-half)
        side.closePath()
        const wing=new T.Mesh(new T.ExtrudeGeometry(side,{depth:8.6,bevelEnabled:false}),
          new T.MeshLambertMaterial({color:brick}))
        wing.rotation.x=Math.PI/2
        wing.position.y=y-.22
        wing.castShadow=wing.receiveShadow=true
        f.add(wing)
      }
    }else if(p===crossings[1]){
      for(const k of sides){
        vault(f,y,k*3.36,2.83,w+.8,stone)
        f.box(k*8.4,y-2.74,0,2.5,5,w+.8,stone)
      }
      f.cyl(0,y-3,0,1.02,1.25,4.86,stone,6,0,0,Math.PI/6)
    }else if(p.radius){
      vault(f,y,0,p.radius,w+.72,stone,p.rise)
      const side=p.span-p.radius
      for(const k of sides)f.box(k*(p.radius+side/2),y-3.2,0,side,5.94,w+.7,stone)
    }else vault(f,y,0,1.8,w+.72,stone)
  }
}

export function hanborough(g){
  bridges()
  // OS SP4213: Pinsley Wood, between the Church Road and the station.
  // Generalise the scalloped coppice edge, leave the headlands clear.
  const wood=[[-8531,-7035],[-8436,-7155],[-8456,-7245],[-8230,-7388],
    [-8095,-7378],[-7994,-7290],[-7900,-7202],[-7775,-7258],[-7708,-7119],
    [-7751,-6953],[-7848,-6822],[-7784,-6726],[-7906,-6497],[-8159,-6714],
    [-8300,-6669],[-8510,-6852]]
  parcel(wood,{colour:'#61723b',height:.13})
  parkPlanting(g).wood(wood,25,14,23)

  // Looking west from the railway bridge, Hanborough Parish Appraisal
  // p.10. Continue the coping to the verges with field gates beyond.
  boundary([[-7880,-7794.2],[-7894,-7794.3],[-7910,-7795.7]],.94)
  boundary([[-7880,-7786.5],[-7897,-7785.5],[-7907,-7786.2]],.89)
  hedge([[-7911,-7796],[-7944,-7799],[-7980,-7803]],1.08)
  hedge([[-7917,-7786],[-7941,-7786],[-7978,-7791]],1.32)
  for(const [a,b,h] of [[-7921,-7781,19],[-7949,-7780,15],[-7977,-7812,16],
    [-7886,-7771,11],[-7863,-7768,16],[-7823,-7761,13],[-7799,-7740,12],
    [-7777,-7732,10],[-7761,-7716,14],[-7739,-7707,12],[-7715,-7682,15]])
    broadleaf(g,a,b,h,true)
  // OS plots 280, 284, 291, 43. Handborough Lodge, station cottages,
  // mill road cottages and Hanborough Folly. Bay details are inferred.
  house([-7707,-7787.7,-7728,-7787.7],9.3,5.19,2.45,'sddssdss','ss-ss-ss',slate,'lcr')
  barn([-7736.8,-7780,-7728.4,-7780],7,2.85,1.91)
  barn([-7707,-7782,-7702.6,-7782],5.5,2.68,1.43)
  boundary([[-7739,-7788],[-7739,-7771],[-7730,-7767],[-7701,-7753],[-7699,-7787]])
  house([-7457,-7877,-7460,-7891],8.2,5.25,3.51,'wdww','wwww')
  barn([-7442,-7872,-7443,-7879],10.1)
  path([[-7457,-7865],[-7459,-7873],[-7441,-7878]],3)
  house([-7280,-7706,-7288,-7706],5.4,4.7,2.5,'dww','w-w')
  house([-7309,-7571,-7314,-7561],6.7,5.21,2.8,'wdw','www')
  // NHLE 1053024 and Folly Bridge heritage assessment, figs 17, 27.
  // The three-bay east addition rises above the original inn range.
  const east=house([-6933,-7709,-6944,-7709.5],6.15,5.08,2.91,'wdw','www',stoneSlate,'l')
  for(const k of sides)dormer(east,k*3.54,5.08,stoneSlate)
  const inn=house([-6944,-7709.5,-6956,-7710],6.15,4.53,2.78,'wdw','w-w',stoneSlate)
  // 1743 datestone. Keep the keyed casement heads and omit modern porch.
  for(const k of sides)for(const y of [2.16,4.23]){
    inn.box(k*4,y,.11,1.94,.26,.26,trim)
    inn.box(k*4,y,.18,.23,.39,.18,stone)
  }
  inn.box(0,3.22,.103,.72,.59,.22,trim)
  inn.sign('1743',0,3.19,.22,.61,.27,trim,'#695845')
  barn([-6921,-7709,-6933,-7709],4.59,3.09,1.95,stoneSlate)
  // The OS milestone on the bend gives distances in both directions.
  const marker=run(-6926.4,-7721,-6927.1,-7721)
  marker.box(0,.36,0,.66,1.21,.39,stone)
  marker.cyl(0,.98,0,.33,.33,.39,stone,16,0,Math.PI/2)
  marker.sign('WOODSTOCK 2',0,.78,.204,.61,.13,trim,'#463e36')
  marker.sign('WITNEY 6',0,.56,.204,.58,.13,trim,'#463e36')
  marker.obstacle(0,0,.68,.41)
  barn([-6945,-7703,-6956,-7703.5],5.3)
  path([[-6934,-7725],[-6936,-7715],[-6945,-7713]],3.2)

  // East side of the Eynsham road. The first, small enclosure stands at
  // the Church Hanborough turn. Plots 34 and 21 have separate cart yards.
  // SP4312 and SP4311. The northern court opens on its south-west
  // corner. The southern one has an extra range running up the lane.
  barn([-7652,-6214.4,-7630,-6214],6.4,3.15,2.61)
  barn([-7638,-6214,-7638,-6199.5],8)
  parcel([[-7550,-5331],[-7510,-5331],[-7510,-5291],[-7550,-5291]],gravel)
  barn([-7546,-5325,-7511,-5326],5.9,3.31,2.25)
  barn([-7547,-5331,-7547,-5347],5.7)
  barn([-7516,-5326,-7515,-5297],5.1)
  barn([-7535,-5297,-7545,-5297],6.4)
  path([[-7556,-5310],[-7526,-5310]],4)

  // Plots 45, 279 and 283: the riverside grove, triangular plantation
  // below the goods shed and belt behind the lodge. Individual trees inferred.
  for(const [a,b,w,d,n] of [[-6839,-7770,53,43,24],[-7556,-7543,52,28,27],[-7567,-7869,65,13,17]]){
    for(let i=0;i<n;i++){
      const x=a+w*Math.sin(i*27),z=b+d*Math.cos(i*7.45)
      if(a===-7567&&z>-7861-.24*(x+7567))continue
      tree(g,x,z,8+3*Math.sin(i*1.7),i)
    }
  }
  for(const [a,b] of [[-6984,-7740],[-6988,-7734],[-6976,-7759],[-6952,-7750],[-6942,-7776],[-6938,-7700]])
    tree(g,a,b,11+3*Math.cos(a))
  for(let i=0;i<15;i++)tree(g,-7151+11.5*i,-7852+6*i,10+3*Math.sin(i*3.6),i)
  parcel([[-7609,-7503],[-7585,-7566],[-7566,-7600],[-7474,-7542],[-7524,-7511]],pasture)
}
