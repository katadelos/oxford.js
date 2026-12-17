import * as T from 'three'
import {placed} from '../core/placement.js'
import {masonry} from '../districts/west/castle.js'
import {churchGlass} from '../districts/radcliffe/maryGlass.js'
import {tree} from '../landscape/trees.js'
import {stone,trim,shade,lead,pane,oak,face,light,door,gablets,greatLights,gatehouse,hall} from './orielDetail.js'

// Oriel c.1900, after the 1897 porch and before St Mary Hall was
// absorbed in 1902. OS city sheet, 1876 index XXXIII.15.23, Earth
// centred on 623,362 (plan and 91, 271, 0 degree obliques) and EA 1 m
// DSM–DTM. The old kitchen yard, planting and flue positions are estimates.
export function oriel(ground){
  const D=[-1,1],pi=Math.PI
  function frame(x,z,X,Z,d){
    const w=Math.hypot(X-x,Z-z),a=Math.atan2(z-Z,X-x)
    x=(x+X)/2
    z=(z+Z)/2
    const f=placed(ground.level(x,z),x,z,a,0)
    const side=k=>face(f,0,k*d/2,k<0?pi:0)
    f.footprint(0,0,w,d)
    return {f,side,w,d}
  }
  function roof({f,w,d},h,r){
    for(const k of D){
      f.gable(k*(w/2-.115),h,0,.23,r,d,stone)
      f.box(0,h+r*.5,k*d/4,w+.047,.165,Math.hypot(d/2,r)+.237,lead,0,0,k*Math.atan(2*r/d))
      f.box(0,h-.061,k*d/2,w,.194,.333,shade)
    }
    f.box(0,h+r,0,w+.092,.185,.22,lead)
  }
  function shell(x,z,X,Z,d,h,r){
    const b=frame(x,z,X,Z,d)
    masonry(b.f,0,h/2-.66,0,b.w,h+1.32,d,stone,0,'ashlar')
    b.f.obstacle(0,0,b.w,d)
    if(r)roof(b,h,r)
    return b
  }
  function range(x,z,X,Z,d,h,r,n,style='front'){
    const b=shell(x,z,X,Z,d,h,r),{w,f}=b
    const plain=style==='plain',step=w/n
    for(const k of D){
      const side=b.side(k)
      for(const v of [.69,h-.29])side.box(0,v,.052,w,.161,.298,trim)
      if(!plain){
        masonry(side,0,2.284,.022,w,2.98,.106,'#beaa8a')
        gablets(side,w,h,n,style==='second')
        side.box(0,3.78,.084,w,.122,.233,shade)
      }
      for(let j=0;j<n;j++){
        const u=step*(j+.5)-w/2
        if(!plain){
          // Earth plan shows a short cross roof behind each gablet.
          const cap=face(side,u,-d*.25,pi/2)
          for(const sign of D)cap.box(0,h+r*.46,sign*step*.25,d*.48,.112,
            Math.hypot(step*.5,r*.92),lead,0,0,sign*Math.atan2(r*.92,step*.5))
        }
        if(!plain&&k<0&&j%5===2)door(side,u)
        else light(side,u,2.091,Math.min(1.53,step*.496),1.744)
        if(h>6)light(side,u,5.171,1.39,1.851)
        if(h>8.8)light(side,u,h-1.327,1.319,1.639)
        if(j%5===1)side.cyl(u+step*.49,h/2,.19,.064,.064,h,'#4e4742',7)
      }
    }
    if(h>7)for(let i=1;i<n;i+=4){
      const u=(i+.17)*step-w/2
      f.box(u,h+r-.114,0,1.52,3.3,.84,stone)
      for(const y of [1.166,1.58])f.box(u,h+r+y,0,1.714,.151,1.057,shade)
      for(let j=-1;j<=1;j++)f.cyl(u+j*.482,h+r+1.88,0,.157,.184,.506,stone,8)
    }
    return b
  }

  // Keep the two covered passages free. The outer gate and its
  // corresponding rib use the same elliptical head as the vault.
  function gateway(x,z,X,Z,d,h,r,spring,rise){
    const b=frame(x,z,X,Z,d),{w,f}=b
    for(const k of D){
      const u=k*(w/2+r)/2
      masonry(f,u,h/2-.58,0,w/2-r,h+1.16,d,stone,0,'ashlar')
      f.obstacle(u,0,w/2-r,d)
      f.box(k*(r-.088),spring/2,0,.143,spring+.14,d*.46,oak)
      for(const y of [.47,2.04])f.box(k*(r-.17),y,0,.069,.12,d*.446,lead)
    }
    for(let i=0;i<22;i++){
      const a=i*pi/22,u=r*Math.cos(a),v=r*Math.cos(a+pi/22)
      const y=spring+rise*Math.sin(a+pi/44)
      f.box((u+v)/2,(h+y)/2,0,u-v+.012,h-y,d,stone)
      for(const Z of [-d*.476,0,d*.476])f.beam(u,spring+rise*Math.sin(a),Z,v,spring+rise*Math.sin(a+pi/22),Z,.151,trim)
    }
    return b
  }
  // Oriel Square and the main gate tower. The broad south and
  // north elevations have three storeys and an uninterrupted crest.
  range(598.79,361.03,598.43,383.62,7.83,9.88,2.05,8)
  const south=range(598.21,391.62,597.66,411.23,7.79,9.88,2.05,7)
  const corner=face(south.f,south.w/2,0,pi/2)
  for(const v of [.69,3.78,9.59])corner.box(0,v,.043,7.79,.16,.264,trim)
  for(const y of [2.09,5.17,8.55])for(const k of D)light(corner,k*1.986,y,1.391,1.694)
  gablets(corner,7.79,9.88,3)
  range(601.64,405.95,637.14,404.07,7.76,9.94,2.18,12)
  const gate=gateway(598.43,383.62,598.21,391.62,8.03,13.83,1.97,2.61,1.36)
  for(const k of D){
    gatehouse(gate.side(k),gate.w,k>0)
    const flank=face(gate.f,k*gate.w/2,0,k*pi/2)
    flank.box(0,14.06,0,gate.d,.644,.33,stone)
    for(let i=-2;i<=2;i++)flank.box(i*1.59,14.411,0,.86,.472,.42,trim)
  }
  gate.f.box(0,13.844,0,gate.w,.118,gate.d,lead)
  // Front to back quad passage.
  range(602.25,367.82,625.17,367.72,7.62,9.86,2.08,8)
  range(627.66,367.72,635.97,367.62,7.68,9.86,2.08,3)
  const link=gateway(625.17,367.72,627.66,367.72,7.64,9.86,1.07,2.33,.84)
  roof(link,9.86,2.08)
  for(const k of D){
    const f=link.side(k)
    light(f,0,5.171,1.313,1.851)
    light(f,0,8.533,1.319,1.639)
    gablets(f,2.49,9.86,1)
  }

  // Hall and antechapel. Two roof lanterns, six lights, the
  // projecting dais and chapel bays and the centre porch span the quad.
  const east=shell(640.39,361.74,640.87,403.48,10.04,10.59,3.22)
  hall(face(east.side(1),3.57,0))
  for(let i=-3;i<=3;i++)light(east.side(-1),i*3.64,6.119,2.172,4.51,3,true)
  const chapel=shell(644.86,396.53,658.59,394.61,7.98,10.91,3.29)
  const end=face(chapel.f,chapel.w/2,0,pi/2)
  for(const [f,centres,w] of [[end,[0],4.23],[chapel.side(1),[-4.27,0,4.27],2.74],[chapel.side(-1),[-4.27,0,4.27],2.74]]){
    // Shared painted glass evokes the 19th-century glazing. The
    // individual lights and figures are not iconographic reproductions.
    const glass=churchGlass()
    greatLights(f,centres,3.58,w,6.32,glass)
    f.add(glass.mesh())
    for(const y of [.92,3.28,10.33])f.box(0,y,.082,centres.length===1?7.96:chapel.w,.199,.329,trim)
  }
  for(const k of D){
    end.box(k*3.49,5.23,.13,.69,10.46,.43,stone)
    end.box(k*3.49,10.53,.15,.78,.22,.51,trim)
    end.beam(k*3.94,10.91,.06,0,14.24,.06,.25,trim)
  }
  range(649.32,375.3,650.16,392.31,7.99,3.58,1.23,4,'plain')
  range(653.24,375.17,656.98,391.75,2.66,3.39,1.47,4,'plain')

  // Second Quad. Seven matched gables on each range. The Library
  // frontage follows the south elevation in Country Life, "A royal
  // foundation", with rustication, Ionic order and fanlights.
  range(602.17,334.38,599.42,361.66,6.73,9.48,2.26,7,'second')
  range(613.24,363.39,620.46,363.38,2.91,9.51,2.37,2,'plain')
  range(636.31,340.77,637.57,364.33,11.71,9.91,2.67,7,'second')
  range(630.88,339.81,637.59,339.57,3.21,8.85,2.15,2,'plain')
  range(638.26,324.89,640.73,336.48,5.88,4.12,1.52,3,'plain')
  const library=shell(603.48,321.08,630.67,319.78,10.64,13.48,0)
  libraryFront(library)
  range(599.86,308.98,630.24,307.14,6.76,8.79,2.58,7,'plain')
  range(602.1,311.29,602.36,317.62,4.56,8.26,2.25,2,'plain')
  range(630.31,307.12,635.99,305.94,7.36,8.27,2.49,2,'plain')
  range(629.52,312.51,637.27,311.34,3.87,4.18,1.58,2,'plain')
  range(648.19,363.43,651.69,363.21,2.99,4.63,1.46,1,'plain')
  range(651.6,367.47,653.35,374.97,2.79,4.54,1.45,2,'plain')
  enclosure(600.31,317.42,598.13,334.71,2.68)
  enclosure(630.74,325.01,636.31,324.61,2.58)
  enclosure(637.14,312.71,639.81,324.57,2.62)
  enclosure(643.45,336.33,648.08,354.61,2.21)
  enclosure(648.08,354.61,648.29,364.46,2.21)
  enclosure(651.56,364.36,652.12,367.53,2.21)
  enclosure(649.24,367.78,652.71,367.58,2.21)
  enclosure(649.24,367.78,649.83,375.36,2.21)
  function enclosure(x,z,X,Z,h){
    const {f,w}=frame(x,z,X,Z,.56)
    masonry(f,0,h/2-.34,0,w,h+.68,.56,stone)
    f.box(0,h+.07,0,w+.12,.17,.73,trim)
    f.obstacle(0,0,w,.56)
  }

  // OS city sheet. Pair of clipped lawns aligned on the steps. Keep
  // the front walk and the link to the library clear of the grass.
  const quad=face(ground,617.76,386.72,.019)
  quad.box(0,.024,0,33.46,.095,30.54,'#b6a486')
  for(const k of D){
    const lawn=face(quad,0,k*5.77)
    const outline=new T.Shape()
    outline.moveTo(-7.89,-4.06)
    outline.lineTo(7.89,-4.06)
    outline.absarc(7.89,-2.06,2,-pi/2,0)
    outline.absarc(7.89,2.06,2,0,pi/2)
    outline.absarc(-7.89,2.06,2,pi/2,pi)
    outline.absarc(-7.89,-2.06,2,pi,pi*1.5)
    const turf=new T.ShapeGeometry(outline,5)
    turf.rotateX(-pi/2)
    turf.translate(0,.145,0)
    const patch=new T.Mesh(turf,new T.MeshLambertMaterial({color:'#728445'}))
    patch.receiveShadow=true
    lawn.add(patch)
    const pts=outline.getPoints(5)
    for(let i=1;i<pts.length;i++){
      const a=pts[i-1],b=pts[i]
      lawn.beam(a.x,.118,-a.y,b.x,.118,-b.y,.139,trim)
    }
  }
  quad.box(0,.074,0,32,.044,2.53,'#c5b595')
  for(let i=-10;i<=10;i++)quad.box(i*1.43,.096,0,.023,.014,2.53,'#8c806a')
  ground.box(617.76,.036,341.53,17.64,.17,28.63,'#728252',.027)
  tree(ground,605.17,329.64,8.91,4)
  tree(ground,630.43,330.62,8.58,3)

  // Oriel Street c.1905, Oxford History. Creeper on the lower masonry,
  // broken around the openings and the heraldry over the main gate.
  for(const [x,z,h] of [[594.34,381.78,5.94],[594.39,375.96,5.55],[594.05,397.18,4.67],[593.84,405.41,6.32],[635.53,379.13,3.46],[635.74,393.45,3.18]]){
    const base=face(ground.level(x,z),x,z,-pi/2)
    let last=0
    for(let i=0;i<h/.31;i++){
      const y=.31*i,u=Math.sin(i*.61+x)*.248
      base.beam(last,y,.225,u,y+.31,.225,.039,'#5f5535')
      if(i%2===0){
        const k=i%4?1:-1,reach=.35+.8*Math.sin(i*2.35+x)**2
        const tip=u+k*reach
        base.beam(u,y,.21,tip,y+.46,.211,.034,'#5f5535')
        for(let j=0;j<6;j++){
          const v=u+k*reach*j/6,dy=.15+.119*Math.sin(i*7.69+j*9.74)
          base.ball(v,y+j*.078+dy,.198,.194,.14+.07*Math.cos(j),.072,j%2?'#66783b':'#475834')
        }
      }
      last=u
    }
  }
}

function libraryFront({f,w,d,side}){
  const b=side(1),pi=Math.PI
  for(const y of [4.91,5.31,12.3,13.19])b.box(0,y,.127,w,.246,.51,trim)
  b.box(0,13.57,.17,w+.42,.245,.79,shade)
  const step=w/7
  for(let i=0;i<=7;i++){
    const x=(i-3.5)*step
    b.cyl(x,8.91,.41,.279,.389,6.43,stone,12)
    for(const y of [5.52,5.82,12.16])b.box(x,y,.434,.958,.217,.93,trim)
    for(const k of [-1,1])b.cyl(x+k*.383,11.97,.61,.18,.18,.66,trim,9,0,pi/2)
    if(i===7)break
    const u=x+step/2
    light(b,u,8.36,1.758,3.37,2)
    b.box(u,10.43,.164,2.33,.168,.416,shade)
    b.box(u,2.02,.092,2.06,2.24,.155,i===0||i===6?'#516556':pane)
    b.cyl(u,3.001,.099,1.012,1.012,.141,pane,14,0,pi/2)
    for(const k of [-1,1]){
      for(let j=0;j<9;j++)b.box(u+k*1.389,.21+j*.36,.15,.752,.331,.36,stone)
      for(let j=0;j<6;j++){
        const a=pi*(j+.5)/12
        b.box(u+k*1.382*Math.cos(a),3.1+1.382*Math.sin(a),.145,.739,.379,.384,stone,0,k*a)
        b.beam(u,3.08,.23,u+k*Math.cos(a),3.08+Math.sin(a),.23,.033,trim)
      }
    }
    for(const j of [-1,0,1])b.box(u+j*.491,1.989,.206,.045,2.16,.059,trim)
    for(const y of [1.44,2.17,3.08])b.box(u,y,.219,2.078,.051,.067,trim)
    if(!i||i===6)b.box(u,.573,.129,2.074,1.308,.175,'#516556')
    light(side(-1),u,8.36,1.728,3.37,2)
  }
  const length=w/2,depth=d/2,ridge=length-depth
  const verts=[]
  for(const k of [-1,1]){
    verts.push(-length,13.48,k*depth,length,13.48,k*depth,ridge,15.82,0,
      -length,13.48,k*depth,ridge,15.82,0,-ridge,15.82,0,
      k*length,13.48,-depth,k*length,13.48,depth,k*ridge,15.82,0)
    for(let j=-9;j<=9;j++)f.beam(j*.812,15.84,0,j*.812,13.51,k*depth,.054,'#577268')
  }
  const shape=new T.BufferGeometry()
  shape.setAttribute('position',new T.Float32BufferAttribute(verts,3))
  shape.computeVertexNormals()
  const cover=new T.Mesh(shape,new T.MeshLambertMaterial({color:'#759086',side:T.DoubleSide}))
  cover.castShadow=cover.receiveShadow=true
  f.add(cover)
}
