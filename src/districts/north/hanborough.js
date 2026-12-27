import {crossings,crown,local} from './hanboroughLevels.js'
import * as T from 'three'
import {site} from '../../core/site.js'
import {grid} from '../../survey/southRoads.js'
import {gradeTerrain} from '../../landscape/terrain.js'
import {estatePlanting} from './blenheimWoods.js'
import {hanboroughRoads} from '../../survey/hanborough.js'
import {pinsley,pinsleyFirs,pinsleyRoutes,rides,lodgeWay,eastWay,stationWay,goodsWood,lodgeBelt,follyGrove} from '../../survey/pinsleyWood.js'
import {farmlandV2} from '../../landscape/v2/parcels.js'
import {path,parcel,gravel} from '../../landscape/cover.js'
import {run,sides,arch,stone,trim,brick,slate,oak} from '../../architecture/range.js'
import {dormer,stoneSlate} from './wolvercotHouses.js'
import {house,barn,boundary} from './ducklington.js'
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
        // At the wharf the last board falls inside a 4 m triangle.
        // Seat all three corners of that triangle on the west bank
        // without extending the grade into the channel.
        const pad=p.westLanding&&x<0?1.6:0
        const t=Math.min(1,(p.end+3+pad-Math.abs(x))/3,(Math.abs(x)-p.span+1)/2,(3.5+pad-Math.abs(z))/2)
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
  const p=estatePlanting(g,[hanboroughRoads,pinsleyRoutes])
  farmlandV2(g,{parcels:[pinsley,goodsWood,lodgeBelt,follyGrove].map((points,id)=>({id,points,use:'wood'})),
    paths:[{points:lodgeWay,width:1.34},{points:eastWay,width:1.42},{points:stationWay,width:1.55}]
  })
  for(const ride of rides)path(ride,3.3,{colour:'#7d8345',height:.077,priority:2})

  // Botley West ES Appendix 9.1, Pinsley Wood LWS, suggests oak and
  // ash today. Infer the stools and age structure at the Lodge fork.
  // Leave the angle of the cross ride clear between the two groups.
  p.close(-7892,-6615,18.1,'oak',7)
  p.close(-7907,-6612,20.2,'ash',6)
  p.close(-7904,-6631,14.7,'oak',6)
  for(const firs of pinsleyFirs)p.wood(firs,11,12,18,1)
  // The small southern spur has mixed conifers. Give it first claim
  // on the ground before filling the larger deciduous compartment.
  p.wood([[-8011,-6713],[-7859,-6700],[-7912,-6551],[-7951,-6570],[-8033,-6634]],13,9,15,.55)
  p.wood(pinsley,23,14,23)
  p.wood([[-7880,-6663],[-7843,-6696],[-7827,-6668],[-7872,-6600],[-7885,-6618]],9,2.2,5,0,'hazel')
  p.wood([[-8101,-6648],[-8052,-6627],[-8016,-6593],[-8049,-6603]],8,2.7,5.3,0,'hazel')
  p.line([[-7720,-7009],[-7624,-7010],[-7524,-7009]],31,10,14,0,'elm')

  // Looking west from the railway bridge, Hanborough Parish Appraisal
  // p.10. Continue the coping to the verges with field gates beyond.
  boundary([[-7880,-7794.2],[-7894,-7794.3],[-7910,-7795.7]],.94)
  boundary([[-7880,-7786.5],[-7897,-7785.5],[-7907,-7786.2]],.89)
  p.hedge([[-7911,-7796],[-7944,-7799],[-7980,-7803]],1.08)
  p.hedge([[-7917,-7786],[-7941,-7786],[-7978,-7791]],1.32)
  for(const [a,b,h] of [[-7921,-7781,19],[-7949,-7780,15],[-7977,-7812,16],
    [-7886,-7771,11],[-7863,-7768,16],[-7823,-7761,13],[-7799,-7740,12],
    [-7777,-7732,10],[-7761,-7716,14],[-7739,-7707,12],[-7715,-7682,15]])
    p.stand(a,b,h)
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

  // SP4314. Keep the breaks each side of the Lodge drive and the
  // broadleaves of 45 separate from mixed plantations 283 and 287.
  p.wood(goodsWood,15,9,15,.32)
  p.wood(lodgeBelt,16,10,19,.43)
  p.wood(follyGrove,17,9,15)
  for(const [a,b] of [[-6984,-7740],[-6988,-7734],[-6976,-7759],[-6952,-7750],[-6942,-7776],[-6938,-7700]])
    p.stand(a,b,11+3*Math.cos(a))
  // The road trees stop at a long opening opposite 293. Sizes and
  // species inferred from the two symbol sizes and the river margin.
  for(const [a,b,h] of [[-7150,-7856,13],[-7138,-7850,11],[-7128,-7845,8],
    [-7111,-7835,12],[-7102,-7830,8],[-7089,-7822,14],[-7041,-7791,8],
    [-7017,-7781,13],[-6996,-7770,12],[-6982,-7764,8],[-6974,-7758,7]])
    p.stand(a,b,h,false,4,true,h<10?'alder':'ash')
  p.finish()
}
