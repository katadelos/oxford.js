import * as T from 'three'
import {placed} from '../core/placement.js'

// Deane's Meadow Building, 1862–66. Archiseek, plates 0110 (measured
// elevation) and 0082 (east return) are designs. Use the built facade
// in Alamy FG16G7 for the balcony groups, oriel and open crow steps.
// OS 25-inch college plate, EA 1 m DSM/DTM and Earth plan & obliques
// (552,592) give the passage axis, unequal wings and rear cross roofs.
export function meadowBuilding(ground){
  const origin=[562.68,598.56]
  const s=placed(ground.level(...origin),...origin,.104,0)
  const {box,cyl,beam,block,gable}=s
  const pi=Math.PI,D=[-1,1]
  const ash='#d3b58c',trim='#eedaba',buff='#dfc499',base='#ac885f',shadow='#846648',sand='#c8875d'
  const lead='#56535a',roof='#535867',pane='#34404c',iron='#4c463e',oak='#4e3221'
  function masonry(shapes,z,depth,col,angle=0,x=0){
    const geometry=new T.ExtrudeGeometry(shapes,{depth,curveSegments:6,bevelEnabled:false})
    const mesh=new T.Mesh(geometry,new T.MeshLambertMaterial({color:col}))
    mesh.position.set(x,0,z)
    mesh.rotation.y=angle
    mesh.castShadow=mesh.receiveShadow=true
    s.add(mesh)
  }
  function panel(x,y,w,h){
    const p=new T.Shape()
    p.moveTo(x,y);p.lineTo(x+w,y);p.lineTo(x+w,y+h);p.lineTo(x,y+h);p.closePath()
    return p
  }
  function ogive(path,x,y,r,h){
    path.quadraticCurveTo(x-r,y+h*.55,x,y+h)
    path.quadraticCurveTo(x+r,y+h*.55,x+r,y)
  }
  // Each planar facade has its own recessed lights. Cut the window heads
  // through its stone facing and keep the glass at the back of the reveal.
  function face(x,z,a=0){
    const c=Math.cos(a),t=Math.sin(a)
    const X=(u,v)=>x+c*u+t*v,Z=(u,v)=>z-t*u+c*v
    const B=(u,y,v,w,h,d,col)=>box(X(u,v),y,Z(u,v),w,h,d,col,a)
    const L=(u,y,v,U,Y,V,w,col)=>beam(X(u,v),y,Z(u,v),X(U,V),Y,Z(U,V),w,col)
    const R=(u,y,v,r,h,col)=>cyl(X(u,v),y,Z(u,v),r,r,h,col,8)
    function arch(u,y,r,h,v,w,col){
      for(const e of D){
        let l=u+e*r,k=y
        for(let i=1;i<=6;i++){
          const q=i/6,m=u+e*r*(1-q*q),n=y+h*q*(1.1-.1*q)
          L(l,k,v,m,n,v,w,col)
          l=m;k=n
        }
      }
    }
    function light(wall,u,low,spring,r,rise,v=0,color=pane){
      const h=spring-low,m=(spring+low)/2
      if(wall){
        const hole=new T.Path()
        hole.moveTo(u-r,low);hole.lineTo(u-r,spring)
        if(rise)ogive(hole,u,spring,r,rise)
        else hole.lineTo(u+r,spring)
        hole.lineTo(u+r,low);hole.closePath()
        wall.holes.push(hole)
        B(u,m+rise/2,v-.19,2*r+.05,h+rise+.06,.05,color)
      }else{
        B(u,m,v+.03,r*2,h,.08,color)
        if(rise)for(let i=0;i<5;i++)B(u,spring+(i+.5)*rise/5,v+.03,2*r*(1-((i+.5)/5)**2),rise/5+.01,.08,color)
      }
      const glass=v+(wall?-.13:.09)
      for(let j=1;j<h/.71;j++)B(u,low+j*.62,glass,2*r,.04,.05,'#a9a598')
      if(r>.36)B(u,m,glass,.03,h,.048,iron)
      for(const e of D){
        B(u+e*(r+.042),m,v+.04,.083,h,.14,trim)
        if(rise)B(u+e*(r+.032),spring,v+.07,.16,.11,.19,buff)
      }
      if(rise)arch(u,spring,r+.04,rise+.05,v+.07,.107,trim)
      else B(u,spring+.045,v+.04,2*r+.2,.09,.17,buff)
      B(u,low-.052,v+.07,2*r+.22,.11,.23,trim)
    }
    function cluster(wall,u,n,step,low,spring,rise,v=0){
      for(let j=0;j<n;j++)light(wall,u+(j-(n-1)/2)*step,low,spring,step/2-.092,rise,v)
    }
    return {B,L,R,arch,light,cluster}
  }
  function pitched(x,z,w,d,y,h,across=false){
    const half=(across?w:d)/2
    for(const e of D){
      box(x+(across?e*half/2:0),y+h/2,z+(across?0:e*half/2),across?d:w,.17,Math.hypot(half,h)+.19,roof,across?pi/2:0,0,e*Math.atan(h/half))
      gable(x+(across?0:e*(w/2-.09)),y,z+(across?e*(d/2-.09):0),.18,h,half*2,buff,across?pi/2:0)
    }
    box(x,y+h,z,across?.17:w,.18,across?d:.17,base)
  }
  function balcony(f,u){
    const {B,L}=f
    B(u,4.65,.51,3.22,.19,1.14,shadow)
    B(u,4.74,.53,3.28,.13,1.17,trim)
    B(u,5.58,.53,3.26,.13,1.16,base)
    B(u,5.64,1.04,3.32,.07,.23,trim)
    for(let j=-1;j<=1;j++){
      const x=u+j*1.36
      L(x,4.13,.02,x,4.59,.95,.2,base)
      B(x,4.45,.5,.27,.2,.98,buff)
    }
    for(let i=-2;i<=2;i++){
      const x=u+i*.619
      for(const d of D){
        for(const k of D)L(x+d*.296,5.16,1.04,x,5.16+k*.34,1.04,.108,trim)
        B(x+d*.296,5.16,1.04,.11,.75,.14,buff)
      }
    }
    for(const e of D){
      B(u+e*1.55,5.16,.53,.13,.76,1.09,buff)
      B(u+e*1.55,5.18,1.06,.16,.8,.16,trim)
    }
  }
  // The wings have a continuous slate pitch on the south. Single
  // stair windows alternate with the pairs of projecting balconies.
  const front=face(0,5.58),back=face(0,-5.58,pi)
  for(const e of D){
    const length=e<0?47.85:42.5,mid=e*(3.5+length/2)
    block(mid,0,length,11.16)
    box(mid,5.4,-.125,length,13.82,10.91,ash)
    pitched(mid,0,length,11.51,12.31,5.92)
    const bays=[7,12.62,16.55,20.46,26.16,30.04,33.94,39.62,44]
    if(e<0)bays.push(48.4)
    const panels=[]
    for(const [j,d] of bays.entries()){
      const u=d*e,lo=j?(d+bays[j-1])/2:3.5,hi=j+1<bays.length?(d+bays[j+1])/2:3.5+length
      const wall=panel(e>0?lo:-hi,-1.48,hi-lo,13.79)
      panels.push(wall)
      const {B,L,arch,light,cluster}=front
      const stair=j===2||j===5
      if(stair){
        cluster(wall,u,2,1.02,1.2,2.42,0)
        cluster(wall,u,2,1.02,3.46,5.97,0)
        B(u,4.55,.11,.21,3.42,.27,base)
        cluster(wall,u,2,.97,7.44,8.92,.58)
        arch(u,9.03,1.19,2.21,.03,.18,base)
        arch(u,9.03,1.32,2.34,.13,.12,trim)
        for(const k of D)B(u+k*1.2,4.49,.06,.15,9.06,.22,buff)
        for(let k=-3;k<=3;k++)B(u+k*.29,6.81,.09,.163,.99,.21,base)
        for(let k=0;k<8;k++){
          const t=k*pi/4
          s.ball(u+.17*Math.cos(t),10.1+.17*Math.sin(t),5.651,.115,.117,.046,iron)
        }
        s.ball(u,10.1,5.66,.15,.15,.043,pane)
      }else if(j>=8){
        cluster(wall,u,2,1.05,2.08,4.11,.59)
        cluster(wall,u,2,1.05,5.41,7,.76)
        cluster(wall,u,3,.97,9.41,10.81,.68)
      }else{
        cluster(wall,u,2,1.27,2.07,4.2,0)
        cluster(wall,u,2,1.26,5.17,6.96,.81)
        const singles=(e<0?j%3===0:j%3===1)
        for(const k of D){
          const x=u+k*.63
          arch(x,6.94,.621,1.05,.14,.138,base)
          arch(x,6.94,.714,1.22,.16,.096,trim)
          for(let m=-2;m<=2;m++)L(x+.2*m,2.08,-.08,x+.2*m,4.18,-.08,.032,iron)
          for(let m=0;m<3;m++)for(const b of D)L(x-b*.47,2.08+m*.69,-.07,x+b*.47,2.76+m*.69,-.07,.027,iron)
          if(singles)light(wall,u+k*1.13,9.41,10.84,.374,.62)
        }
        if(!singles)cluster(wall,u,3,1.03,9.41,10.81,.63)
        balcony(front,u)
        if(j===1||j===4)cluster(wall,u,2,1.35,.014,.54,.21)
      }
      // Three shades of stone run through the spandrels. Leave the
      // staircase lights, which fall halfway between floors, clear.
      if(!stair){
        for(const [y,h,col] of [[2.03,.13,trim],[9.31,.15,trim]])B(e*(lo+hi)/2,y,.036,hi-lo,h,.097,col)
        const span=1.55
        const left=j===1||j===4?1.35:0
        if(left){
          B(e*(lo+d-left)/2,.98,.005,d-left-lo,2.01,.026,base)
          B(e*(hi+d+left)/2,.98,.005,hi-d-left,2.01,.026,base)
          B(u,1.45,.005,left*2,1.01,.026,base)
        }else B(e*(lo+hi)/2,.98,.005,hi-lo,2.01,.026,base)
        for(const [y,h,col] of [[3.59,.33,base],[4.73,.16,base],[6.78,.23,sand],[10.7,.2,base]]){
          const r=y===10.7?span:1.29
          B(e*(lo+d-r)/2,y,.018,d-r-lo,h,.06,col)
          B(e*(hi+d+r)/2,y,.018,hi-d-r,h,.06,col)
        }
      }
    }
    masonry(panels,5.33,.25,ash)
    front.B(mid,12.38,.073,length,.26,.46,trim)
    front.B(mid,12.23,.17,length,.071,.4,shadow)
    for(let i=0;i<length/.83;i++){
      const u=mid-length/2+.21+i*.83
      front.B(u,12.05,.137,.23,.31,.39,base)
      front.B(u,12.15,.185,.3,.15,.45,buff)
    }
    for(const y of [3.95,8.58])back.B(-mid,y,.05,length,.19,.34,base)
    // Chaplains' Quad, Earth 174° and 148° at (562,590). Stair doors
    // occupy the narrow valleys and carry small slate dormers above.
    const rear=e<0?[6.61,12.36,20.45,26.22,34.03,39.67,47.31]:[8.41,14.07,21.97,27.66,35.61,41.42]
    for(const d of e<0?[16.4,30.12,43.51]:[4.94,18.02,31.63]){
      const u=-e*d,g=back
      g.B(u,1.3,.052,1.77,2.68,.14,oak)
      for(const k of D){
        g.B(u+k*.905,1.32,.12,.152,2.73,.36,trim)
        g.B(u+k*.393,1.39,.14,.641,2.36,.07,'#624631')
      }
      g.arch(u,2.62,.924,1.12,.16,.162,trim)
      g.B(u,2.65,.136,1.86,.154,.26,base)
      for(let i=0;i<6;i++)g.B(u,2.73+i*.152,.056,1.69*(1-(i/6)**2),.155,.14,pane)
      for(const y of [4.15,7.96])g.light(null,u,y,y+2.03,.46,.7,.26)
      box(-u,12.83,-3.98,2.05,1.77,2.98,lead)
      pitched(-u,-3.97,2.2,3.31,13.7,3.39,true)
      g.cluster(null,u,3,.62,12.02,13.71,0,.13)
    }
    for(const [i,d] of rear.entries()){
      const x=d*e,u=-x,g=back
      for(const y of [1.04,5.13,9.26])g.cluster(null,u,2,.985,y,y+1.62,.63)
      const k=e*(i%2===0?1:-1)
      const side=u+k*1.99
      for(const y of [1.04,5.13,9.26])g.light(null,side,y,y+1.59,.343,.61)
      g.light(null,side,12.21,13.07,.176,.37)
      g.B(side,12.02,.14,.73,.19,.54,base)
      box(x,12.24,-3.18,5.15,.84,4.84,ash)
      pitched(x,-3.17,5.44,5.27,12.64,5.67,true)
      g.cluster(null,u,2,1.06,12.84,14.48,.81,.28)
      for(const r of D)g.L(u+r*2.78,12.5,.32,u,18.41,.32,.19,trim)
      for(const y of [15.63,16.6])g.B(u,y,.25,5.44*(18.31-y)/5.67,.18,.13,base)
      g.B(u,12.61,.23,2.26,.16,.48,base)
    }
    // Seven dormers west, six east. The taller rear gables face
    // Chaplains' Quad and interlock with the main ridge.
    const dormers=e<0?[7,12.62,20.46,26.16,33.94,39.62,47.15]:[8.4,14.05,22.1,27.82,35.67,41.53]
    for(const u of dormers){
      const X=e*u
      box(X,13.06,3.54,2.84,1.66,3.77,buff)
      pitched(X,3.56,3.12,3.97,13.86,2.58,true)
      const f=face(X,5.54)
      f.cluster(null,0,2,1.04,12.68,13.97,.64)
      for(const k of D)f.L(k*1.62,13.8,.13,0,16.52,.13,.134,trim)
      s.ball(X,15.24,5.618,.225,.229,.041,shadow)
      s.ball(X,15.24,5.657,.167,.171,.052,trim)
    }
    const chimneys=e<0?[9.8,23.29,36.77]:[11.31,24.84,38.52]
    for(const d of chimneys){
      const x=e*d
      box(x,16.4,1.78,1.22,5.91,1.97,ash)
      for(const y of [18.97,19.35])box(x,y,1.78,1.48,.18,2.21,base)
      for(const k of D)box(x,19.59,1.78+k*.44,.66,.31,.66,shadow)
      for(const k of D){
        box(x,15.28,k*2.83,.264,.29,8.41,base,0,0,k*.815)
        box(x,15.46,k*2.83,.31,.13,8.44,trim,0,0,k*.815)
      }
    }
    for(const d of [chimneys[0],chimneys[2]]){
      const x=e*d
      cyl(x,6,5.86,.075,.075,12.3,iron,8)
      cyl(x,11.96,5.86,.23,.118,.31,lead,8)
      for(const y of [1.03,4.74,9.27])cyl(x,y,5.86,.109,.109,.123,iron,8)
    }
    const end=face(e*(length+3.5),0,e*pi/2)
    for(const y of [2.03,3.58,6.81,9.3,10.74,12.3])end.B(0,y,.05,10.66,.17,.22,y===6.81?sand:base)
    end.cluster(null,.04,2,1.1,13.56,15.03,.9,.12)
    end.cluster(null,0,3,.92,6.15,7.98,.81,.17)
    for(const k of D)end.light(null,k*1.63,1.2,2.94,.48,.69,.08)
  }
  // A single vaulted passage runs right through the narrow tower.
  // Recess each order of the portal behind the next, at both mouths.
  for(const e of D)block(e*2.56,0,1.88,11.14)
  const archway=new T.Shape()
  archway.moveTo(-3.5,-1.5)
  archway.lineTo(-1.62,-1.5);archway.lineTo(-1.62,2.91)
  ogive(archway,0,2.91,1.62,2.57)
  archway.lineTo(1.62,-1.5);archway.lineTo(3.5,-1.5)
  archway.lineTo(3.5,18.6);archway.lineTo(-3.5,18.6);archway.closePath()
  masonry(archway,-5.58,11.16,buff)
  for(const z of [-4,-1.33,1.33,4]){
    const f=face(0,z)
    for(const e of D){
      f.R(1.62*e,1.46,0,.11,2.94,base)
      f.B(e*1.61,2.91,0,.35,.18,.36,trim)
    }
    f.arch(0,2.91,1.62,2.57,0,.15,trim)
  }
  // The folded oak leaves lie against the passage, leaving the route clear.
  for(const e of D){
    box(e*1.471,1.46,2.54,.13,3.02,1.64,oak)
    for(let j=0;j<8;j++)box(e*1.397,1.46,1.85+j*.198,.042,3,.183,'#5d402b')
    for(const y of [.38,1.63,2.71])box(e*1.354,y,2.53,.054,.112,1.59,iron)
    box(e*1.514,1.46,3.48,.26,3.09,.18,oak)
  }
  box(0,3.1,3.48,3.15,.21,.19,oak)
  for(let j=-6;j<=6;j++){
    const y=2.23*Math.sqrt(1-Math.abs(j/7))
    box(j*.224,3.15+y/2,3.48,.052,y,.08,iron)
  }
  // Canted sides, paired lancets on each floor and a deep corbel
  // distinguish the one oriel over the gate from the shallow balconies.
  for(const [y,w,d] of [[7.52,1.08,.61],[7.72,1.68,.96],[7.92,2.24,1.17],[8.12,2.86,1.39],[8.32,3.19,1.54]]){
    box(0,y,5.58+d/2,w,.2,d,base)
    box(0,y+.083,5.58+d/2,w+.09,.061,d+.1,trim)
  }
  const bay=face(0,7.13)
  box(0,11.68,6.35,2.22,6.6,1.55,buff)
  bay.cluster(null,0,2,.85,9.4,11.04,.52)
  bay.cluster(null,0,2,.85,12.56,13.91,.56)
  for(const e of D){
    const a=e*pi/3,X=e*1.48,Z=6.43
    box(X-e*.25,11.68,Z-.144,1.62,6.6,.58,buff,a)
    const side=face(X,Z,a)
    side.light(null,0,9.4,11.04,.326,.52)
    side.light(null,0,12.56,13.91,.326,.56)
    for(const [y,h] of [[8.48,.16],[9.27,.18],[11.98,.17],[12.44,.15],[14.96,.22]]){
      side.B(0,y,.04,1.73,h,.21,trim)
      side.B(0,y-.103,.053,1.7,.055,.18,base)
    }
    for(const x of [1.06,1.87])front.R(e*x,11.71,x>1.2?.18:1.55,.095,6.58,trim)
  }
  for(const y of [8.48,9.27,11.98,12.44,14.96]){
    bay.B(0,y,.04,2.26,.16,.21,trim)
    bay.B(0,y-.102,.05,2.27,.059,.18,base)
  }
  cyl(0,15.36,5.58,1.07,1.88,.65,lead,6,0,0,pi/6)
  for(const f of [front,back]){
    const {B,L,R,arch,light,cluster}=f
    for(const e of D){
      for(let i=0;i<4;i++){
        const u=e*(1.65+i*.218),v=.041+i*.153
        R(u,1.43,v,.122,2.99,i%2?trim:ash)
        for(const y of [.35,.53,2.76,2.92])R(u,y,v,.175,.14,y<1?base:trim)
        if(e<0){
          arch(0,2.95,-u,2.58+i*.25,v,.208,i%2?trim:ash)
          arch(0,2.95,-u+.083,2.61+i*.25,v+.076,.052,shadow)
        }
      }
      for(const y of [3.59,4.73])B(e*2.89,y,.01,1.2,.14,.09,base)
    }
    for(const [y,h,col] of [[6.78,.23,sand],[9.31,.15,trim],[10.7,.2,base],[13.77,.22,sand],[16.11,.2,base],[17.36,.17,sand],[18.55,.17,base]]){
      B(0,y,.021,7,h,.08,col)
    }
    // Deep hood and a blind centre light behind the oriel roof.
    for(let j=-2;j<=2;j++){
      const u=j*.95
      light(null,u,16.2,17.43,.376,.53,.12,j?pane:base)
      arch(u,17.46,.428,.73,.22,.092,base)
      arch(u,17.46,.465,.84,.27,.069,trim)
    }
    if(f===back){
      for(const y of [7.49,12.55])for(const k of D)light(null,k*1.22,y,y+1.52,.36,.61,.14)
      light(null,0,9.64,11.04,.52,.62,.15)
      for(const k of D)L(k*1.24,8.99,.32,k*.18,9.51,.28,.16,base)
    }
    B(0,18.82,.093,7.26,.26,.61,trim)
    for(let j=-5;j<=5;j++)B(j*.645,18.58,.163,.19,.36,.34,base)
    // Open arcade and crow steps stand clear of the receding roof.
    for(let i=-5;i<=5;i++){
      const u=i*.48
      B(u-.24,19.39,.14,.115,.98,.47,trim)
      arch(u,19.53,.24,.36,.33,.082,buff)
      L(u-.246,19.72,.34,u,20.05,.34,.083,trim)
      L(u+.246,19.72,.34,u,20.05,.34,.083,trim)
    }
    B(2.64,19.39,.14,.115,.98,.47,trim)
    for(const e of D)B(e*3.12,19.52,.09,.92,1.38,.5,buff)
    B(0,20.03,.09,7.44,.18,.72,trim)
    B(0,20.23,.035,6.45,.25,.53,ash)
    for(const e of D){
      for(let j=0;j<5;j++){
        const u=e*(.29+j*.54),y=26.46-j*1.09
        B(u,y-.59,.04,.233,1.28,.45,buff)
        B(u-e*.267,y,.04,.82,.17,.54,trim)
        B(u-e*.267,y+.117,.03,.85,.08,.61,base)
      }
      B(e*2.835,20.65,.039,.22,1.03,.46,buff)
    }
    cluster(null,0,2,.57,20.55,21.85,.37,.18)
    arch(0,21.98,.835,1.08,.28,.138,trim)
    arch(0,21.98,1.03,1.38,.28,.118,base)
    arch(0,21.98,1.117,1.47,.32,.1,trim)
  }
  // Recess the ridge between the two screens so the sky shows through
  // the narrow slots in the steps from the meadow.
  box(0,19.4,0,6.7,1.78,9.21,buff)
  pitched(0,0,6.66,9.37,20.23,4.88,true)
  for(const e of D){
    for(let i=0;i<5;i++){
      box(0,20.835+1.09*i,e*5.1,4.65-i*1.08,1.09,1.04,buff)
    }
    box(0,25.73,e*5.1,.69,.22,1.04,trim)
  }
  for(const e of D){
    const side=face(e*3.5,0,e*pi/2)
    for(const y of [17.34,18.77])side.B(0,y,0,11.18,.21,.27,base)
    for(const x of [-3.67,0,3.67])side.light(null,x,16.2,17.32,.33,.56,.17)
  }
  const stair=face(4.55,5.58)
  stair.light(null,0,1.19,2.34,.46,0,.1)
  stair.light(null,0,3.42,5.23,.412,.71,.1)
  stair.light(null,0,7.38,9.18,.412,.71,.15)

  serviceCourt(ground)
}

// The stables and school plots precede the Memorial Garden. Insall,
// Faculty of Music heritage statement §§2.1.4–5, pl. 2.8 (1873–74) and
// 25-inch OS. The trade changed around 1899, so no livery name.
function serviceCourt(ground){
  const s=ground,ash='#c3af8c',trim='#e2ceaa',base='#a18e73',roof='#666869'
  const D=[-1,1],pane='#394141',lead='#454741',oak='#4f3728'
  function yardWall(x,z,X,Z,height,width,col){
    const n=Math.ceil(Math.hypot(X-x,Z-z)/2),dx=(X-x)/n,dz=(Z-z)/n
    for(let j=0;j<n;j++){
      const u=x+(j+.5)*dx,v=z+(j+.5)*dz
      s.box(u,height/2-.12,v,Math.hypot(dx,dz)+.025,height+.24,width,col,-Math.atan2(dz,dx))
      s.box(u,height+.04,v,Math.hypot(dx,dz)+.05,.16,width+.14,trim,-Math.atan2(dz,dx))
      s.block(u,v,Math.abs(dx)+width*.68,Math.abs(dz)+width*.68)
    }
  }
  function yardHouse(x,z,X,Z,d,h,bays,coach=false){
    const s=ground.level((x+X)/2,(z+Z)/2)
    const w=Math.hypot(X-x,Z-z),C=(X-x)/w,S=(Z-z)/w,b=-Math.atan2(S,C)
    function B(u,y,v,width,height,depth,col,rx=0){
      s.box(x+C*u-S*v,y,z+S*u+C*v,width,height,depth,col,b,0,rx)
    }
    B(w/2,h/2-1.46,-d/2,w,h+2.92,d,coach?'#99664b':ash)
    const cx=(x+X+S*d)/2,cz=(z+Z-C*d)/2
    s.footprint(cx,cz,w,d,b)
    s.obstacle(cx,cz,w,d,b)
    for(let j=0;j<bays;j++){
      const u=w*(j+.5)/bays
      if(coach){
        B(u,1.61,.05,3.38,3.26,.14,oak)
        for(let i=-5;i<=5;i++)B(u+i*.292,1.53,.136,.27,2.96,.066,i%2?'#54432e':'#604933')
        for(const e of D){
          for(const y of [.57,2.52])B(u+e*1.23,y,.195,.89,.088,.056,lead)
          B(u+e*1.74,1.74,.15,.23,3.5,.36,base)
        }
        B(u,3.36,.17,3.86,.28,.4,trim)
        if(h>4.8){
          B(u,h-.87,.1,1.1,.95,.2,oak)
          for(let j=-2;j<=2;j++)B(u,h-.87+j*.16,.21,1,.084,.1,base)
        }
      }else{
        for(const y of [1.89,4.99]){
          if(y===1.89&&j===1){
            B(u,1.28,.1,1.34,2.56,.15,oak)
            B(u,2.77,.15,1.83,.26,.52,trim)
            continue
          }
          B(u,y,.04,1.46,2.03,.17,trim)
          B(u,y,.14,1.24,1.78,.09,pane)
          for(const e of D)B(u+e*.22,y,.21,.042,1.76,.05,cream)
          for(let i=-1;i<=1;i++)B(u,y+i*.44,.21,1.26,.05,.06,cream)
          B(u,y-.98,.2,1.62,.16,.43,base)
        }
      }
    }
    for(const e of D){
      B(w/2,h,-d*(1-e)/2,w+.25,.22,.32,lead)
      B(w/2,h+d*.17,-d/2+e*d/4,w+.35,.19,d*.61+.34,coach?'#725449':roof,e*.598)
      const u=w/2+e*(w-.28)/2
      s.gable(x+C*u+S*d/2,h,z+S*u-C*d/2,.29,d*.34,d,coach?'#9c674d':ash,b)
    }
    B(w/2,h+d*.34,-d/2,w+.46,.2,.22,base)
    if(!coach){
      B(w*.81,h+d*.3,-d/2,1.42,3.35,.91,'#966046')
      for(const e of D)B(w*.81+e*.34,h+d*.3+1.89,-d/2,.39,.81,.43,'#9e604b')
    }
  }
  const cream='#ede0c1'
  // Service sheds alongside Trill Mill Stream, on the inside bend
  // of the track to the barn. Door divisions are conjectural.
  yardHouse(516,686,500.5,663,4.65,4.07,6,true)
  yardHouse(521.8,698,516,686,4.57,4.23,3,true)
  yardHouse(413,574,425,572,7,7.81,3)
  yardHouse(425,572,444,581,4.6,5.27,4,true)
  yardHouse(443,585,462,591,6,5.52,4,true)
  yardWall(413,574,414,585,2.58,.48,base)
  yardWall(414,585,433,589,2.45,.48,base)
  yardWall(438,590,460,595,2.45,.48,base)
  yardWall(461,590,461,595,2.45,.48,base)
  for(const [x,z] of [[433,589],[438,590],[414,585],[415,597]]){
    s.box(x,1.52,z,.88,3.16,.88,ash)
    s.box(x,3.09,z,1.15,.25,1.15,trim)
    s.cyl(x,3.39,z,.23,.56,.41,base,4)
    s.block(x,z,.92,.92)
  }
  // Open iron leaves stand clear of the lane.
  for(const e of D){
    const x=435.5+e*2.47,z=589.5+e*.5
    for(let i=1;i<=13;i++){
      s.box(x,1.35,z-i*.176,.048,2.55,.048,lead)
      s.cyl(x,2.72,z-i*.176,.009,.081,.23,lead,5)
    }
    for(const y of [.38,2.34])s.box(x,y,z-1.23,.1,.11,2.34,lead)
  }
  yardWall(462,585,461,572,1.77,.42,base)
  yardWall(461,572,466,565,1.77,.42,base)
  yardWall(462,585,475,586,1.47,.36,base)
  for(let i=0;i<5;i++){
    const u=465+2.51*i
    s.box(u,.095,576,1.94,.18,14,'#795e41')
    for(let j=0;j<17;j++){
      const v=569.7+j*.79
      for(const e of D)s.ball(u+e*.41,.33,v,.36,.22,.34,['#5c7433','#738742','#7b914d'][(j+i)%3])
    }
  }
  yardHouse(433,604,434,628,10,7.24,6)
  yardHouse(427,625,433,624,6,5.13,1,true)
  yardHouse(443,628,456,627,6.3,6.3,3)
  yardHouse(456,611,456,623,5.54,6.54,3)
  yardWall(427,604,432,606,1.77,.41,base)
  yardWall(443,608,454,610,1.66,.45,base)

  // Henry Keene's Anatomy School (NHLE 1369650, 1766). Ground plan
  // from the OS. Pre-1970 roof and yard elevations are conjectural.
  yardHouse(474.8,605,489.2,603.5,13.55,8.21,3)
  yardWall(460,595,474.8,605,2.6,.46,ash)
  yardWall(483,612.5,511.5,610,2.38,.56,ash)
  yardWall(490,603.4,491,611.9,2.18,.41,ash)
  yardWall(550.5,580.5,570,580.5,2.71,.59,base)
  yardWall(570,580.5,599.4,581.4,2.71,.59,base)
  yardWall(599.4,581.4,600.4,589.6,2.71,.59,base)
  // Kitchen, scullery and the three gables at the west end of
  // Meadow Building. Earth at (492,590), EA roof peaks 12–14 m.
  const k=placed(ground.level(503,580),503,580,.078,0)
  const {box,block,beam}=k
  function lights(x,y,z,n,a){
    const c=Math.cos(a),t=Math.sin(a)
    const B=(u,Y,v,w,h,d,col)=>box(x+u*c+v*t,Y,z-u*t+v*c,w,h,d,col,a)
    B(0,y,0,n*.57+.28,2.14,.22,trim)
    B(0,y,.126,n*.57,1.88,.08,pane)
    for(let j=1;j<n;j++)B(.57*(j-n/2),y,.21,.088,1.88,.16,trim)
    B(0,y+.23,.21,n*.57,.103,.16,trim)
    B(0,y+1.16,.16,n*.57+.51,.15,.31,base)
  }
  for(const [z,d,w,h] of [[-12.4,10.6,11.6,10.4],[.18,14.56,14.9,10.1],[12.37,9.81,14.86,9.52]]){
    box(0,h/2-1.84,z,w,h+3.68,d,ash)
    block(0,z,w,d)
    for(const e of D){
      box(e*w/4,h+1.53,z,Math.hypot(w/2,3.07)+.26,.21,d+.27,roof,0,-e*Math.atan(6.14/w))
      k.gable(0,h,z+e*(d-.31)/2,.32,3.07,w,ash,Math.PI/2)
      box(e*w/2,h,z,.57,.34,d+.2,trim)
      for(const i of [-1,0,1]){
        const v=z+d*i*.33
        lights(e*w/2,7.57,v,2,e*Math.PI/2)
        if(i)lights(e*w/2,2.86,v,2,e*Math.PI/2)
        else box(e*w/2,.55,v,.25,4.44,1.92,oak)
      }
    }
  }
  box(0,13.24,.2,2.53,1.56,2.47,lead)
  box(0,14.09,.2,3.02,.24,2.95,roof)
  for(const e of D){
    box(e*7.46,10.04,.18,.64,.39,14.42,base)
    for(let j=-4;j<=4;j++)box(e*7.46,10.42,.17+j*1.61,.65,.69,.91,ash)
    for(const z of [-6.75,6.78]){
      box(e*7.21,6,z,1.33,13.88,1.56,base)
      for(const y of [11.53,12.93])box(e*7.21,y,z,1.64,.25,1.89,trim)
    }
  }
  for(const i of [-1,0,1]){
    const x=i*4.91
    k.gable(x,9.5,17.27,4.07,3.21,4.94,ash,Math.PI/2)
    for(const e of D){
      box(x+1.24*e,11.1,17.25,4.24,.15,4.34,roof,0,-e*.913)
      beam(x+e*2.52,9.52,19.42,x,12.76,19.42,.19,trim)
    }
    box(x,8.12,18.2,4.92,2.84,2.21,ash)
    lights(x,10.27,19.36,2,0)
    for(const y of [1.07,5.18,8.1])lights(x,y,y>6?19.36:17.29,3,0)
  }
  box(-9.95,6.85,12.11,5.23,3.58,2.83,ash)
  box(-9.95,8.76,12.11,5.31,.28,2.93,lead)
  for(const e of D)lights(-9.95+e*1.22,6.7,13.55,2,0)
}
