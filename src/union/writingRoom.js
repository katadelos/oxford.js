import {placed} from '../core/placement.js'
import * as T from 'three'

// Oxford Union Library, History of the Writing Room, photographs 1–2 and
// plan 4. Retain the 1863 rooms on the garden side, before the 1911 wing.
export function writingRoom(s){
  const m=placed(s.level(222.5,220.4),230.4,196.2,.335-Math.PI/2,.12)
  const b=m.box, dark='#3e281f',oak='#714831',walnut='#583320',brick='#994c38',stone='#d4b68a'
  const brass='#bb9050',plaster='#d8c39e',trim='#efddbe',slate='#454449',D=[-1,1],pi=Math.PI
  const light=new T.MeshBasicMaterial({color:'#ffefc5'}),globe=new T.SphereGeometry(.106,10,8)
  // Local x runs down the room towards the passage. The western bay is
  // clipped in plan, with three windows between dressed stone piers.
  function wall(x,z,X,Z,windows=0){
    const L=Math.hypot(X-x,Z-z),a=Math.atan2(z-Z,X-x)
    const f=placed(m,(x+X)/2,(z+Z)/2,a,0),q=f.box
    q(0,4.83,0,L+.08,10.98,.38,brick)
    q(0,2.48,-.2,L,4.96,.072,plaster)
    m.obstacle((x+X)/2,(z+Z)/2,L,.38,a)
    for(const y of [.47,4.97,5.4,9.91,10.23])q(0,y,.11,L+.18,.134,.49,stone)
    for(const y of [.14,.77,4.59])q(0,y,-.27,L,.105,.14,walnut)
    for(let i=0;i<windows;i++){
      const u=L*((i+.5)/windows-.5),w=Math.min(2.15,L/windows-.68)
      for(const y of [2.72,7.52]){
        q(u,y,.24,w+.42,3.54,.27,stone)
        q(u,y,.395,w,3.13,.083,'#394748')
        q(u,y-1.69,.39,w+.6,.16,.49,trim)
        q(u,y,.49,.097,3.26,.17,stone)
        q(u,y+.81,.48,w,.11,.18,stone)
        for(const d of D){
          for(let j=-2;j<=2;j++)q(u+d*w/4,y+j*.51,.45,w/2,.029,.049,slate)
          q(u+d*w*.249,y,.449,.031,3.13,.05,slate)
        }
        if(y>5){
          for(const d of D)for(let j=0;j<8;j++){
            const t=j/8,T=(j+1)/8
            f.beam(u+d*w*.55*(1-t*t),9.08+.81*t,.41,u+d*w*.55*(1-T*T),9.08+.81*T,.41,.116,stone)
          }
        }
      }
      q(u,2.66,-.279,w+.38,3.64,.125,trim)
      q(u,2.66,-.361,w,3.24,.048,'#b7c3bc')
      for(const d of D){
        q(u+d*(w/2+.07),2.68,-.4,.14,3.57,.2,oak)
        q(u+d*w*.25,2.68,-.406,.041,3.25,.061,oak)
      }
      for(let j=-2;j<=2;j++)q(u,2.66+j*.55,-.41,w,.038,.041,walnut)
      q(u,2.66,-.445,.082,3.39,.11,oak)
      q(u,.96,-.37,w+.4,.13,.41,oak)
    }
  }
  wall(0,6.9,14,6.9,4)
  wall(-2,4.95,0,6.9,1)
  wall(-2,1.95,-2,4.95,1)
  wall(0,0,-2,1.95,1)
  wall(14,0,0,0)
  wall(14,6.9,14,4.65)
  wall(14,2.25,14,0)
  b(14,6.75,3.45,.4,7.16,2.44,brick)
  for(const d of D)b(13.94,1.61,3.45+d*1.2,.51,3.22,.18,walnut)
  b(13.94,3.19,3.45,.51,.25,2.62,oak)
  b(7,-.12,3.45,14,.25,6.93,oak)
  for(let i=0;i<10;i++){
    const x=-.1-i*.2
    b(x,-.12,3.45,.202,.25,6.9+1.95*x,oak)
    b(x,4.91,3.45,.202,.23,6.9+1.95*x,plaster)
  }
  b(6.59,.019,3.45,14.76,.026,2.36,'#883f32')
  for(const d of D)b(6.59,.038,3.45+d*1.07,14.76,.021,.07,brass)
  b(6.98,4.91,3.45,14.1,.23,6.93,plaster)
  for(let j=0;j<6;j++){
    b(j*2.72,4.68,3.45,.17,.25,6.91,trim)
    for(const d of D)b(j*2.72+.112*d,4.72,3.45,.07,.1,6.91,stone)
  }
  for(let j=0;j<4;j++)b(6.98,4.67,.29+j*2.11,14.02,.29,.18,trim)
  // Canted bay roof and main slate slopes.
  const vertices=[]
  const point=(x,y,z)=>[x,y,z]
  const ridge=point(1.5,14.31,3.45),end=point(14,14.31,3.45)
  const eaves=[[14,7.16],[-.14,7.16],[-2.28,5.03],[-2.28,1.87],[-.14,-.26],[14,-.26]].map(([x,z])=>point(x,10.24,z))
  for(let i=0;i<5;i++){
    vertices.push(...ridge,...eaves[i],...eaves[i+1])
    m.beam(...eaves[i],...eaves[i+1],.17,slate)
    if(i)m.beam(...ridge,...eaves[i],.136,slate)
  }
  vertices.push(...ridge,...end,...eaves[0],...end,...ridge,...eaves[5],...end,...eaves[5],...eaves[0])
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.computeVertexNormals()
  const roof=new T.Mesh(geo,new T.MeshLambertMaterial({color:slate,side:T.DoubleSide}))
  roof.receiveShadow=roof.castShadow=true;m.add(roof)
  m.beam(...ridge,...end,.19,slate)
  b(-.85,4.91,3.45,2.16,.23,4.27,plaster)
  // Desk groups, bent chair rails, blotters and inkwells.
  for(const u of [2.26,6.77,11.07])for(let v of [1.58,5.32]){
    b(u,.81,v,2.51,.105,1.18,oak)
    b(u,.69,v,2.28,.16,1.04,walnut)
    for(let d of D){
      for(let k of D)m.cyl(u+1.04*d,.363,v+k*.43,.078,.059,.73,dark)
      const x=u+.65*d,z=v+(v<3?-.84:.84),back=z+(v<3?-.26:.26)
      b(x,.49,z,.55,.099,.54,dark)
      for(let j of D){
        m.cyl(x+j*.22,.26,z,.035,.046,.51,walnut)
        m.cyl(x+j*.22,.56,back,.03,.042,1.11,oak)
      }
      b(x,1.02,back,.53,.1,.061,oak)
      b(x,.872,v,.79,.03,.61,'#435042')
      b(x,.894,v,.38,.015,.49,'#f5eccf',d*.16)
      m.cyl(x+.31,.934,v+.17,.05,.068,.11,dark)
    }
    m.block(u,v,2.48,1.17,false)
  }
  for(const u of [3.2,9.75]){
    m.cyl(u,4.04,3.45,.037,.038,1.3,brass)
    for(let j=0;j<6;j++){
      const a=j*pi/3,x=u+Math.sin(a)*.67,z=3.45+Math.cos(a)*.67
      m.beam(u,3.61,3.45,x,3.43,z,.037,brass)
      const lamp=new T.Mesh(globe,light);lamp.position.set(x,3.36,z);m.add(lamp)
    }
  }
  b(6.91,1.04,.54,2.17,2.06,.47,trim)
  b(6.91,.72,.79,1.22,1.41,.066,dark)
  b(6.91,2.11,.59,2.48,.14,.78,stone)
  for(let i=0;i<4;i++){
    const u=[1.37,4.31,9.71,12.6][i]
    b(u,2.68,.35,1.31,1.69,.11,walnut)
    b(u,2.68,.413,1.16,1.53,.05,brass)
    b(u,2.68,.45,1.03,1.4,.05,'#bfa783')
  }
  b(11.18,1.17,.5,3.66,2.33,.52,walnut)
  for(let j=0;j<5;j++){
    b(11.18,.32+j*.414,.64,3.69,.064,.43,oak)
    for(let i=0;i<23;i++)b(9.57+i*.146,.507+j*.414,.75,.136,.296+.02*(i%3),.2,[dark,'#733b32','#425044',stone][(i+j)%4])
  }
  // East corridor and the transverse connection to the Old Library.
  for(const d of D){
    b(16.08+d*1.72,1.73,-3.87,.78,3.84,.73,stone)
    b(16.08+d*1.72,.34,-3.87,.94,.61,.92,stone)
    for(let j=0;j<10;j++){
      const t=(j+.5)*pi/20
      b(16.08+d*1.52*Math.cos(t),2.46+1.52*Math.sin(t),-3.91,.41,.25,.68,stone,0,d*t)
    }
  }
  b(16.08,4.21,-3.8,4.33,.91,.53,brick)
  m.sign('OXFORD UNION SOCIETY',16.08,4.43,-4.09,3.88,.46,dark,trim,pi)
  b(16.08,-.121,3.37,4.29,.25,14.35,oak)
  b(16.08,4.63,3.37,4.32,.25,14.35,trim)
  b(16.08,7.67,3.37,4.32,5.95,14.35,brick)
  b(16.08,10.71,3.37,4.53,.19,14.57,slate)
  for(const [u,v,w,d] of [[18.31,3.35,.42,14.41],[14.16,8.74,.4,3.58],[7,-3.88,14.36,.44],[18.25,-1.91,.43,4.14],[0,-1.94,.44,3.88]]){
    b(u,2.17,v,w,5.16,d,brick)
    m.block(u,v,w,d)
  }
  b(7,7.16,-1.96,14.15,5.11,4.13,brick)
  b(7,9.82,-1.96,14.35,.24,4.28,slate)
  b(7,-.12,-1.96,14.31,.25,4.14,oak)
  for(let i=0;i<5;i++){
    b(16.08,3.86,1.97+i*1.99,4.26,.22,.23,oak)
    b(16.08,3.76,1.97+i*1.99,.51,.14,.39,stone)
  }
}
