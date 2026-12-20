import {placed} from '../core/placement.js'
import {masonry} from '../architecture/materials.js'

// 25-inch OS, SP 512 062. Keep the 1899 street and garden, before the
// north extension of 1910 (HE 1068800). The two sets of plot lines are
// independently aligned on Stroud's entry and the Union's east door.
// L20 overhead and both obliques and EA DSM constrain the surviving
// ridges. Lost service elevations and exact party lines are inferred.
export function unionCourts(s){
  const brick='#9f5540',red='#884637',buff='#b58d67',stone='#cfb998',cream='#ebd9b5'
  const slate='#57535a',tile='#744944',oak='#604333',iron='#2d3634',glass='#384342'
  const both=[-1,1],pi=Math.PI
  function grid(x,z,a){
    const c=Math.cos(a),t=Math.sin(a)
    return (u,v,yaw=0)=>{
      const X=x+c*u+t*v,Z=z-t*u+c*v
      return placed(s.level(X,Z),X,Z,a+yaw,0)
    }
  }
  const west=grid(163.4,185.26,.36),east=grid(239.4,210.2,.335)
  // The long axis follows the ridge. Faces look out along positive z.
  function building(f,w,d,h,r,col,roof=slate,recess=0){
    // The west wall of the auction offices steps back at ground level
    // beside the Society arch to leave room for the turn into the door.
    const base=recess?3.65:-.86
    masonry(f,0,(h+base)/2,0,w,h-base,d,col,0,'brick')
    if(recess)masonry(f,recess/2,1.395,0,w-recess,4.51,d,col,0,'brick')
    f.footprint(0,0,w,d)
    f.obstacle(recess/2,0,w-recess,d)
    for(const k of both){
      f.gable(k*(w/2-.09),h,0,.181,r,d,col)
      f.box(0,h+r/2,k*d/4,w+.12,.14,Math.hypot(d/2,r)+.19,roof,0,0,k*Math.atan2(r,d/2))
      f.box(0,h-.13,k*d/2,w,.21,.28,buff)
      f.box(0,h,k*(d/2+.11),w+.09,.124,.159,iron)
    }
    f.box(0,h+r,0,w+.23,.153,.216,roof===slate?iron:buff)
    return placed(f,0,d/2,0,0)
  }
  function light(f,x,y,w,h,c=stone){
    f.box(x,y,.03,w+.24,h+.21,.167,c)
    f.box(x,y,.139,w,h,.068,glass)
    f.box(x,y-h/2-.084,.14,w+.41,.147,.303,stone)
    f.box(x,y,.173,.062,h,.047,c)
    for(const k of [-1,0,1])f.box(x,y+k*h/4,.178,w,k?.031:.068,.06,c)
  }
  function leaves(f,x,w,h,colour){
    for(const k of both){
      f.box(x+k*w*.25,h/2,.075,w/2-.03,h,.14,colour)
      for(const y of [.19*h,.83*h])f.box(x+k*w*.25,y,.176,w/2,.092,.081,iron)
      f.beam(x+k*w*.45,.2*h,.153,x+k*.08,.82*h,.153,.096,oak)
    }
    f.box(x,h+.12,.094,w+.45,.25,.29,stone)
  }
  function chimney(f,x,y){
    masonry(f,x,y-.41,0,1.03,3.46,.76,red,0,'brick')
    f.box(x,y+1.31,0,1.19,.21,.94,buff)
    for(const k of both)f.cyl(x+k*.257,y+1.74,0,.147,.19,.67,'#ad674a')
  }
  // Rear projections and low workshops. The long shed partitions the two
  // courts, interrupted at its north end by the veterinary carriageway.
  function back(f,w,d,h,n,c,doors=false){
    const r=Math.min(2.53,d*.294)
    const front=building(f,w,d,h,r,c,h<6?tile:slate)
    for(let i=0;i<n;i++){
      const u=w*((i+.5)/n-.5)
      if(doors&&(i===0||i===n-1))leaves(front,u,Math.min(2.45,w/n-.5),2.61,oak)
      else light(front,u,1.73,1.24,1.33)
      if(h>5.43)light(front,u,4.52,1.02,1.38)
      if(h>8.52)light(front,u,7.47,1.05,1.36)
    }
    if(h>5.7)chimney(f,w*.36,h+r)
  }
  back(west(-17.2,13.06),2.64,5.52,5.29,1,buff)
  back(west(-7.9,13.5),4.59,6.72,7.24,2,brick)
  back(west(.12,27.97,-pi/2),23.12,4.03,4.93,7,brick,true)
  back(west(4.46,15.03,pi/2),8.82,4.64,6.28,3,buff)
  back(west(5.35,21.55),6.45,4.21,4.28,2,red,true)
  back(west(6.12,30.1,pi),7.94,4.26,3.86,3,buff,true)
  for(const [v,w] of [[16.95,11.87],[22.48,11.42],[39.56,15.56]]){
    const f=west(-17.61+w/2,v)
    masonry(f,0,.77,0,w,2.33,.34,'#af9d7c')
    f.box(0,1.98,0,w+.1,.14,.43,stone)
    f.block(0,0,w,.34,false)
  }
  for(const [u,v,w,d] of [[-9.61,19.74,15.64,5.2],[-9.51,31,15.09,16.73],[-7.08,47.1,18.21,14.23],[4.93,25.86,5.54,4.33]]){
    const f=west(u,v)
    f.box(0,-.034,0,w,.13,d,'#aa9171')
    f.footprint(0,0,w,d)
  }

  // Retain the two open light wells behind nos. 21–23 and a transverse
  // yard between the stores and the Cornmarket ranges.
  back(east(-.03,-27.56,-pi/2),15.72,9.76,9.49,5,brick)
  back(east(9.99,-30.05,pi/2),15.72,10.12,8.16,5,buff,true)
  back(east(7.94,-15.77),16,7.95,7.54,0,red)
  back(east(11.94,-21.05),14.02,2.7,4.37,0,brick)
  back(east(20.87,-35.05,pi),11.13,6.25,6.71,3,brick)
  back(east(20.93,-25.83,-pi/2),11.99,5.36,6.98,3,red,true)
  back(east(20.83,-13.79),9.59,11.94,7.75,3,buff,true)
  back(east(6.88,-6.74),12.21,9.99,9.53,0,brick)
  back(east(14.5,-9.65),3.2,4.16,4.4,1,red)
  back(east(18.97,-3.31,pi),12.26,3.14,3.27,4,brick,true)

  // Jackson's Oxford Journal, 14 Oct 1882 (Oxford History, Frewin Court):
  // Gammon, Wicks & Co had offices with a foreman's residence, stores
  // and bottle-washing sheds. Office divisions and signs follow Kelly's
  // 1899 list by trade, with precise widths and lettering conjectural.
  const auction=east(6.94,5.48)
  const office=building(auction,11.93,14.41,9.43,3.46,brick,slate,1.62)
  chimney(auction,3.82,12.89)
  const side=placed(auction,-5.965,0,-pi/2,0)
  const passage=placed(side,0,-1.62,0,0)
  for(let i=-2;i<=2;i++){
    const u=i*2.73
    light(passage,u,1.74,1.23,1.78)
    for(const y of [5.17,8.01])light(side,u,y,1.23,1.78)
  }
  // Return the outer pier at the mouth of the passage.
  masonry(auction,-5.15,1.4,5.48,1.64,4.55,3.44,brick,0,'brick')
  auction.block(-5.15,5.48,1.64,3.44,false)
  for(const k of both){
    const x=k*2.96
    for(const u of [x-1.47,x+1.47]){
      light(office,u,5.23,1.36,2.03,cream)
      light(office,u,8.16,1.31,1.64,cream)
      office.box(u,6.38,.15,1.96,.159,.39,stone)
    }
    const door=x-k*1.56,window=x+k*1.06
    leaves(office,door,1.51,2.87,iron)
    light(office,window,1.73,2.95,2.16,cream)
    for(const j of both)office.box(window+j*.735,1.73,.21,.068,2.19,.097,cream)
    office.box(x,3.44,.13,5.76,.74,.28,iron)
    for(const j of both)office.box(x,3.44+j*.37,.178,5.9,.108,.37,stone)
    office.sign(k<0?'FRANKLIN & JONES':'W. T. & T. FRANKLIN',x,3.53,.283,5.29,.367,iron,'#f6d59a')
    office.sign(k<0?'AUCTIONEERS':'LAND AGENTS',x,3.2,.283,3.97,.205,iron,cream)
  }
  for(const x of [-5.82,0,5.82])office.box(x,1.83,.132,.29,3.68,.411,stone)
  for(const y of [6.71,9.38,9.71])office.box(0,y,.09,11.99,.208,.341,stone)
  const store=east(19.51,6.42)
  const front=building(store,13.12,11.76,7.39,2.73,buff,tile)
  for(const x of [-4.87,-1.64,1.64,4.87]){
    light(front,x,5.46,1.46,2.22,cream)
    if(x===-1.64)leaves(front,x,2.76,3.08,oak)
    else light(front,x,1.88,1.69,1.86)
  }
  front.box(0,3.82,.17,13.25,.23,.44,cream)
  front.box(0,7.37,.14,13.27,.36,.51,stone)
  chimney(store,4.8,10.12)
  const wash=east(19.32,-5.62)
  for(const x of [-4.27,-3.35,3.79]){
    wash.cyl(x,.54,0,.423,.424,1.04,oak,12)
    for(const y of [.21,.87])wash.cyl(x,y,0,.438,.438,.074,iron,12)
  }
}
