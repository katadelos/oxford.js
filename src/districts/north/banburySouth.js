import * as T from 'three'
import {placed} from '../../core/placement.js'
import {tree} from '../../landscape/trees.js'
import {masonry} from '../../architecture/materials.js'
import {face,pitch,stack,sash,door,opening,arch,pediment,trim,slate,iron,sides,pi} from '../../architecture/range.js'

// Banbury Road, west. Oxford History, "Numbering system of Banbury
// Road" (1876 plan and 1891 census) against OS 25-inch. Heights and
// setbacks checked on EA 1 m DSM−DTM and Earth plans and westward
// obliques. Rear lights, outbuildings and garden divisions inferred.
const red='#a45841',tile='#81473b',plaster='#dbcaad',stock='#b69169'
function house(s,a,b,yaw,w,d,h,r,col,roof=slate,top=.31){
  const f=placed(s.level(a,b),a,b,yaw,0)
  f.block(0,-d/2,w,d)
  if(col===plaster)f.box(0,h/2-.52,-d/2,w,h+1.04,d,col)
  else masonry(f,0,h/2-.52,-d/2,w,h+1.04,d,col,0,'brick')
  f.box(0,h-.15,-d/2,w+.39,.29,d+.4,trim)
  if(top){
    const g=new T.CylinderGeometry(top,1,r,4).rotateY(pi/4)
    g.scale((w+.52)/Math.SQRT2,1,(d+.52)/Math.SQRT2)
    const m=new T.Mesh(g,new T.MeshLambertMaterial({color:roof}))
    m.position.set(0,h+r/2,-d/2)
    m.castShadow=m.receiveShadow=true
    f.add(m)
  }else pitch(f,0,h,-d/2,w,d,r,roof,col)
  const back=face(f,0,-d,pi),n=h>9.9?3:2
  for(const k of sides){
    stack(f,k*.28*w,h+r-.92,-d/2,3,col===plaster?stock:col)
    const flank=face(f,k*w/2,-d/2,k*pi/2)
    for(let j=0;j<n;j++)for(const l of sides){
      const y=(j+.57)*h/n
      sash(flank,l*.215*d,y,1.13,1.69)
      for(const x of [.106,.34])sash(back,k*x*w,y,1.14,1.66)
    }
  }
  return f
}
function dormers(f,h){
  for(const k of sides){
    const p=face(f,k*3.18,-.52)
    p.box(0,h+.96,-1.21,1.81,1.97,2.44,slate)
    sash(p,0,h+1.08,1.21,1.45)
    pediment(p,0,h+1.94,1.86,.53)
  }
}
function round(f,x){
  sash(f,x,1.95,1.53,1.95)
  f.cyl(x,2.88,.13,.757,.757,.061,'#40494b',18,0,pi/2)
  arch(f,x,2.88,.835,.83,.18,.18)
  for(const a of [.25,.5,.75])f.beam(x,2.88,.19,x+.75*Math.cos(a*pi),2.88+.75*Math.sin(a*pi),.19,.045,trim)
}
function rail(f,y,z,w){
  f.box(0,y,z-.44,w,.18,.96,trim)
  f.box(0,y+.94,z,w,.075,.081,iron)
  for(let i=0;i<=w*5;i++)f.box(i/5-w/2,y+.49,z,.041,.95,.049,iron)
}
// Park Villas, Seckham's stucco groups. NHLE 1047359, 1369319,
// 1047360. Distinguish the three-storey pair, attic pair and triplet.
function park(s){
  for(const [a,b,yaw,w,h,r,tall] of [[146,-545,1.7,16.2,10.1,2.9,true],[143.5,-569,1.68,16.7,7.55,3.75,false]]){
    const f=house(s,a,b,yaw,w,13.6,h,r,plaster,slate,tall?.28:.54)
    if(!tall)dormers(f,h)
    else{
      for(let j=1;j<10;j++)f.box(0,j*.39,.018,w,.028,.043,'#b6a98f')
      f.box(0,7.33,.065,w,.18,.31,trim)
      rail(face(f,3.68,0),4.14,.96,6.8)
    }
    f.box(0,4.08,.076,w,.22,.33,trim)
    for(const k of sides){
      const p=face(f,k*w/2,-2.21,k*pi/2)
      door(p,0)
      arch(p,0,2.78,.82,.65)
      p.box(0,3.65,.49,2.61,.19,1.34,trim)
      for(const j of sides)p.box(j*1.04,1.64,.91,.27,3.91,.3,trim)
      for(const x of [1.94,5.59]){
        round(f,k*x)
        sash(f,k*x,5.57,1.52,tall?2.54:2.08)
        if(tall)opening(f,k*x,8.64,1.55,1.51,2)
      }
      if(!tall)for(let i=0;i<16;i++)f.box(k*(w/2-.31),.39+i*.45,.061,i%2?.56:.84,.4,.16,trim)
    }
  }
  const f=house(s,139.5,-591,1.665,22.5,13.9,7.93,3.57,plaster,slate,0)
  f.box(0,4.02,.07,22.5,.19,.34,trim)
  const p=face(f,0,.78)
  p.box(0,3.57,-.41,9.7,8.62,.83,plaster)
  pediment(p,0,7.91,9.92,2.5)
  door(p,0)
  opening(p,0,5.74,2.18,2.11)
  for(const k of sides){
    for(const x of [6.44,9.58]){
      round(f,k*x)
      sash(f,k*x,5.89,1.5,2.05)
    }
    round(p,k*3.14)
    sash(p,k*3.14,5.89,1.52,2.07)
    const q=face(p,k*.61,.2)
    sash(q,0,8.67,.7,.91,2)
    arch(q,0,9.11,.43,.42)
    door(face(f,k*11.25,-2.6,k*pi/2),0)
  }
}
function gable(f,x,h,w,r,c,roof){
  const p=face(f,x,.75)
  p.box(0,h/2-.48,-.4,w,h+.96,.81,c)
  pitch(face(p,0,0,pi/2),3.8,h,0,7.6,w,r,roof,c)
  for(const k of sides)p.beam(k*w/2,h,.16,0,h+r,.16,.23,trim)
  sash(p,0,h+.99,1.16,1.46)
  return p
}
// Oxford City Council, Central South & West Area, 9 March 2010,
// item 7 §§23–26,32. Jackson's school and the earlier Felstead House
// remain separate. Acland Nurses' Home shows only the 1897 phase,
// omitting later bays and the long 1936 street wing.
function institutions(s){
  const f=house(s,137.4,-623,1.67,18.8,9.5,9.6,4.6,red,tile,.19)
  f.box(0,7.22,.025,18.8,4.23,.084,plaster)
  for(let i=-2;i<=2;i++){
    const x=i*3.57
    if(i)opening(f,x,2.57,2.16,3.02,4,3)
    else{door(f,0,1.68,3.15);pediment(f,0,3.41,3.25,.99)}
    opening(face(f,0,.085),x,7.21,2.28,3.03,4,3)
    f.box(x,8.98,.13,2.79,.23,.35,red)
  }
  for(const [y,r,R,h,c] of [[14,.96,1.04,1.34,plaster],[15.17,.68,.68,1.16,iron],[16.38,.09,1.06,1.42,'#56766a']])
    f.cyl(0,y,-4.75,r,R,h,c,8)
  for(let i=0;i<8;i++)f.box(.72*Math.cos(i*pi/4),15.21,-4.75+.72*Math.sin(i*pi/4),.13,1.35,.13,trim)
  for(const [a,b,w,d] of [[125,-613.75,8.2,18.4],[123,-626,8.7,26.3]]){
    const p=house(s,a,b,1.74,w,d,6.84,3.5,red,tile)
    for(const k of sides)opening(p,k*1.85,3.86,2.11,3.76,3,4)
  }
  const t=house(s,135.3,-648.4,1.73,19.7,15,10,5.3,'#88533e',slate,0)
  door(t,0)
  for(const y of [5.48,8.51])sash(t,0,y,1.26,1.85)
  for(const k of sides){
    const g=gable(t,k*5.55,10,6.9,5.36,'#88533e',slate)
    for(const y of [2.28,5.48,8.51])for(const x of [-1.27,1.27]){
      opening(g,x,y,1.58,1.94,2)
      for(const l of sides)g.beam(x+l*.93,y+1.05,.2,x,y+1.69,.2,.14,trim)
    }
  }
  house(s,120.8,-653.4,1.71,7.72,28.6,7.64,3.4,red)
  for(const [a,b,w,d,h] of [[95.7,-684,9.2,12,10.56],[86.5,-681.85,9.2,10,7.8]]){
    const p=house(s,a,b,.23,w,d,h,4.19,red,tile)
    const q=h<8?gable(p,0,h,w-.3,3.64,red,tile):p
    for(const x of [-2.13,2.13])for(let j=0;j<(h<8?2:3);j++){
      if(!j&&x>0&&h>8)door(q,x)
      else opening(q,x,2.14+j*3.39,2.4,2.04,3,2)
    }
  }
}
function gardens(s){
  const bounds=[[130,-790,83,-776],[134,-765,82,-750],[136,-741,82,-726],
    [137.8,-715,82,-699],[140.8,-664,85,-655],[144,-636,89,-626],
    [150.4,-605,99,-601],[152.5,-579,101,-573],[154.5,-556,104,-550],[156,-534,110,-529]]
  for(let j=0;j<bounds.length;j++){
    const [a,b,A,B]=bounds[j]
    const d=Math.hypot(A-a,B-b)
    const p=placed(s,(a+A)/2,(b+B)/2,Math.atan2(b-B,A-a),0)
    // Leave the western ends open where the wing of the school and
    // the early nurses' home reach the next plot.
    const short=j===3||j===4||j===5?16:0
    p.box(-short/2,.41,0,d-short,1.73,.24,stock)
    p.box(-short/2,1.29,0,d-short,.1,.32,trim)
    p.obstacle(-short/2,0,d-short,.24)
    if(!j)continue
    const [x,z]=bounds[j-1],w=Math.hypot(x-a,z-b)
    const q=placed(s,(a+x)/2,(b+z)/2,Math.atan2(z-b,a-x),0)
    for(const k of sides){
      const l=w/2-1.75
      q.box(k*(1.75+l/2),.04,0,l,.96,.36,stock)
      q.box(k*(1.75+l/2),.53,0,l,.12,.44,trim)
      q.box(k*(1.75+l/2),1.24,0,l,.06,.07,iron)
      q.obstacle(k*(1.75+l/2),0,l,.36)
      for(let i=.25;i<l;i+=.315)q.box(k*(1.75+i),.9,0,.045,.84,.045,iron)
      q.box(k*1.75,.59,0,.57,2.1,.57,stock)
      q.box(k*1.75,1.66,0,.68,.2,.68,trim)
    }
  }
}
export function banburySouth(s){
  park(s)
  institutions(s)
  gardens(s)
  // J J Stevenson, 1881–82 (NHLE 1369321). The Firs to the north
  // was lost. Its pitched brick elevations are conjectural.
  for(const [a,b,yaw,w,d] of [[128,-726,1.82,15.6,12],[121,-748.5,1.78,15.7,13]]){
    const f=house(s,a,b,yaw,w,d,8.1,4.7,red,tile,.44)
    dormers(f,8.1)
    door(f,0)
    pediment(f,0,2.89,2.54,.63)
    for(const x of [-5.8,-2.94,0,2.94,5.8]){
      if(x)sash(f,x,2.34,1.51,2.17)
      sash(f,x,6.12,1.54,2.19)
      f.box(x,7.46,.11,2.09,.19,.39,trim)
    }
    rail(f,12.81,-d*.28,6.8)
  }
  const p=house(s,112,-774,1.82,14,14,7.71,4.24,stock,slate,0)
  const g=gable(p,-3.9,7.71,5.8,4.19,stock,slate)
  for(const y of [2.32,5.78]){
    opening(g,0,y,2.84,2.08)
    opening(p,4.05,y,2.5,2.03)
  }
  door(p,.44)
  for(const [a,b,h] of [[151,-537,9],[147,-561,7],[145,-581,6],[143,-606,8],[140,-636,8],[133,-664,12],[111,-676,9],[121,-694,12],[134,-702,8],[94,-709,8],[131,-738,9],[127,-759,10],[123,-783,11],[96,-757,9],[86,-731,7],[114,-565,8],[110,-599,8],[105,-663,7]])tree(s,a,b,h)
}
