import * as T from 'three'
import {placed} from '../core/placement.js'
import {masonry} from '../districts/west/castle.js'
import {tree} from '../landscape/trees.js'

// Frewin Hall. HE 1122646 describes Jackson's changes after 1887. The earlier
// garden view supplies the carriage sweep and proportions of the old windows.
export function frewin(s){
  const pi=Math.PI,D=[-1,1],ash='#c4b293',buff='#b09e7e',light='#ded1b0',sash='#dfd9c6'
  const oak='#563e31',glass='#364144',slate='#584f48',iron='#383732'
  const hall=placed(s.level(196,234),188.1,238.53,.302,0)
  function roof(f,w,d,h,r,colour){
    for(const k of D){
      f.box(0,h+r/2,k*d/4,w+.08,.166,Math.hypot(d/2,r)+.25,colour,0,0,k*Math.atan2(2*r,d))
      f.gable(k*(w/2-.12),h,0,.24,r,d,ash)
      for(const j of D)f.beam(k*w/2,h,j*d/2,k*w/2,h+r,0,.222,buff)
      f.box(0,h-.06,k*d/2,w+.14,.184,.37,light)
    }
    f.box(0,h+r,0,w+.28,.179,.225,buff)
  }
  function house(x,z,w,d,h,r,colour,a=0){
    const f=placed(hall,x,z,a,0)
    masonry(f,0,h/2-.33,0,w,h+.66,d,ash)
    f.block(0,0,w,d)
    roof(f,w,d,h,r,colour)
    return f
  }
  function window(f,u,y,w,h,n=1,v=0){
    f.box(u,y,v+.05,w+.28,h+.23,.19,light)
    for(let j=0;j<n;j++){
      const x=u+w*((j+.5)/n-.5),l=w/n-.094
      f.box(x,y,v+.146,l,h,.055,glass)
      for(const d of D)f.box(x+d*l/6,y,v+.19,.033,h,.045,sash)
      for(const k of [-1,0,1])f.box(x,y+k*h/4,v+.195,l,k?.032:.079,.051,sash)
    }
    f.box(u,y-h/2-.137,v+.103,w+.5,.17,.38,buff)
    f.box(u,y+h/2+.143,v+.09,w+.37,.184,.24,light)
  }
  function stack(f,x,z,y,width){
    masonry(f,x,y,z,width,3.42,.88,buff)
    for(const k of [-.19,.19])f.box(x,y+1.44+k,z,width+.22,.149,1.18,light)
    for(const k of D)f.cyl(x+k*.27,y+2,z,.154,.199,.67,'#a26d52')
  }
  function door(f,x){
    f.box(x,1.52,.12,1.72,3.05,.3,buff)
    f.box(x,1.43,.29,1.42,2.86,.16,oak)
    for(const k of D)for(const y of [.54,1.48,2.39]){
      f.box(x+k*.325,y,.386,.548,.72,.048,'#3b2c23')
      f.box(x+k*.325,y,.429,.478,.623,.047,'#5d4030')
    }
    f.ball(x+.51,1.25,.497,.072,.07,.072,'#b59150')
    for(const k of [0,1])f.box(x,.069+k*.124,.54,2.48-k*.25,.14,.97-k*.32,buff)
  }
  // Garden face of the west wing, with its eighteenth-century porch.
  const west=house(7.83,-4.16,15.66,8.32,8.64,3.47,'#834c3c')
  house(8.42,-10.32,12.5,4.09,7.31,2.37,'#795246')
  for(const u of [-7.3,.43,7.25])stack(west,u,-.63,11.73,1.09)
  for(const y of [.48,4.24,8.43])hall.box(7.83,y,.046,15.71,.204,.33,buff)
  for(const x of [9.21,11.59,13.98]){
    window(hall,x,2.12,1.16,2.32)
    window(hall,x,6.44,1.16,2.14)
  }
  window(hall,2.7,1.86,3.25,3.13,3)
  window(hall,2.7,6.47,3.12,2.13,3)
  door(hall,6.36)
  for(const k of D){
    const u=6.36+k*1.14
    hall.cyl(u,1.79,1.42,.147,.191,3.11,light,14)
    for(const y of [.31,3.21])hall.box(u,y,1.42,.52,.29,.52,buff)
    hall.cyl(u,3.02,1.42,.262,.194,.17,buff)
  }
  for(const [y,w,h,d] of [[3.37,2.91,.22,1.89],[3.61,3.17,.29,2],[3.81,3.43,.11,2.12]])
    hall.box(6.36,y,.91,w,h,d,light)
  // Pedimented vertical dial. Gnomon and cut hour lines are relief.
  const dial=placed(hall,6.36,.16,0,0)
  dial.box(0,6.29,0,2.11,2.52,.32,buff)
  dial.box(0,6.29,.17,1.86,2.28,.09,light)
  dial.gable(0,7.54,0,.396,.59,2.33,ash,pi/2)
  for(const k of D)dial.beam(k*1.16,7.53,.201,0,8.12,.201,.119,light)
  for(let j=-5;j<=5;j++){
    const t=j*pi/12,dx=Math.sin(t),dy=Math.cos(t)
    dial.beam(.27*dx,6.93-.27*dy,.231,.83*dx,6.93-1.21*dy,.231,.019,iron)
  }
  dial.beam(0,6.89,.24,0,6.38,.81,.045,iron)
  dial.beam(0,6.21,.23,0,6.38,.81,.042,iron)
  dial.sign('1888',0,5.43,.246,.91,.277,light,iron)

  // The 1721 south wing. Dormers are hipped on both pitches.
  const south=house(18.84,2.06,23.1,6.45,6.79,3.07,'#745243',pi/2)
  stack(south,-1.17,2.69,8.69,1.64)
  for(const k of D){
    const f=placed(south,0,k*3.225,k<0?pi:0,0)
    for(const u of k<0?[-.2,4.37,9.02]:[-7.05,-1.29,4.66,9.18]){
      window(f,u,5.11,1.17,1.91)
      if(k>0||u>1)window(f,u,1.89,1.17,1.94)
    }
    for(const u of k<0?[1.5,7.34]:[-7.42,-1.99,4.29]){
      f.box(u,7.53,-1.59,1.64,1.65,1.51,ash)
      window(f,u,7.59,1.07,1.11,2,-.778)
      f.cyl(u,8.62,-1.51,.077,1.39,.694,slate,4,0,0,pi/4)
    }
    if(k<0){
      door(f,-.2)
      f.box(-.2,3.11,.22,2.26,.23,.46,light)
      for(let i=0;i<15;i++){
        const a=i*pi/15,b=a+pi/15
        f.beam(-.2+1.15*Math.cos(a),3.21+.431*Math.sin(a),.23,-.2+1.15*Math.cos(b),3.21+.431*Math.sin(b),.23,.148,light)
      }
    }
  }
  const end=placed(south,-11.57,0,-pi/2,0)
  for(const y of [2.02,5.24])window(end,0,y,2.28,1.85,2)
  window(end,0,7.66,1.11,1.08)
  // The 25-inch OS shows the narrow west outbuilding and a return
  // around a small open yard north of the entrance, also visible against
  // the library on the Earth plan. Heights and fenestration inferred.
  const shed=house(-2.99,-1.55,5.61,2.88,2.89,1.22,slate)
  for(const k of D)window(shed,k*1.41,1.59,1.13,1.34,1,1.44)
  const service=house(26.37,-3.05,8.62,5.87,4.43,1.83,slate)
  for(const k of D)window(service,k*2.88,1.98,1.21,1.74,1,2.94)
  door(placed(service,0,2.94,0,0),0)
  const rear=house(26.49,-13.32,8.36,3.15,4.91,1.28,'#775248')
  window(rear,-1.99,2.18,1.57,1.78,2,1.58)
  const side=house(28.46,-8.86,5.84,4.41,6.21,1.86,slate,-pi/2)
  for(const k of D)window(side,k*1.42,4.63,1.08,1.43,1,2.21)
  stack(side,.79,-.52,7.48,.98)

  // Through arch to the garden. The cross-hatching on the south face
  // is treated as a covered walk, open under a light timber roof.
  house(23.82,10.44,3.74,5.87,3.66,1.73,slate)
  house(29.39,10.44,2.92,5.87,3.66,1.73,slate)
  hall.box(26.8,3.42,10.44,2.24,.48,5.87,ash)
  roof(placed(hall,26.8,10.44,0,0),2.23,5.87,3.66,1.73,slate)
  for(const u of [23.53,29.48])window(hall,u,1.92,1.11,1.56,1,13.37)

  const porch=placed(hall,26.17,15.08,0,0)
  roof(porch,5.73,3.51,3.08,.82,slate)
  porch.footprint(0,0,5.73,3.51)
  for(const k of D){
    porch.box(k*2.67,1.41,1.51,.19,3.42,.21,oak)
    porch.block(k*2.67,1.51,.23,.25,false)
    porch.beam(k*2.67,2.08,1.51,k*1.78,2.96,1.51,.15,oak)
  }
  porch.box(0,2.96,1.51,5.69,.24,.23,oak)

  // The 1666 elliptical doorway. Open wicket within the panelled leaves.
  const gate=placed(s.level(220,231),220,231,pi/2+.302,0)
  for(const d of D){
    masonry(gate,d*3.26,1.01,0,3.25,3.26,.52,buff)
    gate.block(d*3.26,0,3.25,.52)
    gate.box(d*3.26,2.72,0,3.44,.19,.68,ash)
    gate.box(d*1.58,1.57,0,.41,3.83,.68,light)
    gate.box(d*1.13,1.45,0,.58,2.98,.13,oak)
    gate.block(d*1.28,0,.94,.69)
    for(const y of [.54,1.53,2.46])gate.box(d*1.13,y,.086,.43,.71,.054,'#362820')
    gate.sign(d<0?'16':'66',d*1.18,3.12,.363,.39,.31,light,iron)
  }
  gate.box(0,3.19,0,3.21,.84,.65,light)
  gate.box(0,2.62,0,2.76,.52,.15,oak)
  for(let j=0;j<18;j++){
    const a=j*pi/18,b=a+pi/18
    gate.beam(1.38*Math.cos(a),2.61+.633*Math.sin(a),.376,1.38*Math.cos(b),2.61+.633*Math.sin(b),.376,.121,buff)
    gate.box((j-8.5)*.15,2.594,.34,.15,.99*Math.sqrt(1-((j-8.5)/9)**2),.038,oak)
  }
  gate.box(0,3.69,0,3.93,.197,.89,buff)
  gate.box(-.78,1.16,-.725,.122,2.31,1.46,oak)

  // OS parcel edges. The west drive meets the passage from New Inn Hall Street.
  function wall(x,z,X,Z,h){
    const a=(x+X)/2,b=(z+Z)/2,w=Math.hypot(X-x,Z-z)
    const f=placed(s.level(a,b),a,b,Math.atan2(z-Z,X-x),0)
    masonry(f,0,h/2-.49,0,w,h+.98,.46,buff)
    f.box(0,h,.01,w+.1,.16,.59,ash)
    f.block(0,0,w,.46)
  }
  wall(218.52,226.34,215.6,222.67,2.47)
  wall(221.46,235.63,219.84,236.51,2.47)
  wall(223.1,241.68,225.37,250.19,2.13)
  wall(225.37,250.19,207.7,256.93,2.13)
  wall(207.7,256.93,214.27,286.18,2.13)
  wall(214.27,286.18,191.1,292.42,2.18)
  wall(191.1,292.42,182.46,245.11,2.32)
  wall(182.46,245.11,179.73,243.12,2.33)
  wall(179.8,239.43,185.63,237.06,2.26)
  // The curved gravel carriage drive is visible in the pre-Jackson view.
  const greens='#77864f',gravel='#baa482'
  function court(x,z,w,d,a){
    s.box(x,-.024,z,w,.14,d,gravel,a)
    s.footprint(x,z,w,d,a)
  }
  court(198.34,264.47,22.54,46.22,.193)
  court(193.53,241.63,22.47,8.77,.302)
  court(213.76,247.27,17.7,9.62,.302)
  court(214.88,232.66,10.48,8.04,.302)
  // Subdivide along the length so the worn path edge follows the ground.
  const verts=[]
  for(let j=0;j<=48;j++){
    const v=j/48*37.92-19.27
    const w=Math.sqrt(Math.max(0,7.55**2-Math.max(v-11.1,0)**2))
    for(let k=0;k<7;k++)verts.push((k/3-1)*w,.106,-v)
  }
  const turf=new T.BufferGeometry(),indices=[]
  for(let j=0;j<48;j++)for(let k=0;k<6;k++){
    const i=j*7+k
    indices.push(i,i+1,i+7,i+1,i+8,i+7)
  }
  turf.setAttribute('position',new T.Float32BufferAttribute(verts,3))
  turf.setIndex(indices);turf.computeVertexNormals()
  const green=new T.Mesh(turf,new T.MeshLambertMaterial({color:greens}))
  green.position.set(198.2,0,264.47)
  green.rotation.y=.193;green.receiveShadow=true
  s.add(green)
  for(const [x,z,h] of [[185.84,248.24,8.4],[189.7,267.8,9.2],[193.74,282.18,10.8],[211.2,278.6,8.86],[208.23,263.4,7.3],[220.65,247.67,7.86]])
    tree(s,x,z,h)
  for(let i=0;i<45;i++){
    const z=245+i*.9,x=183.39+.183*(z-245)
    s.ball(x,.48,z,.67,.52+.16*Math.sin(i),.79,['#536138','#465533','#5f713a'][i%3])
    if(i%3===0)s.ball(x+.43,.81,z+.19,.115,.104,.133,i%2?'#e5d7ad':'#a1543c')
  }
}
