import * as T from 'three'
import {placed} from '../core/placement.js'
import {site} from '../core/site.js'
import {world} from '../survey/southRoads.js'
import {tree} from '../landscape/trees.js'
import {garden,gardenBearing} from '../survey/botanicSurvey.js'
import {magdalenBridge} from '../water/botanicBridge.js'

export {botanicViews,botanicRoads,bridgeHeight,onBridge,cherwellHead,cherwellNorth} from '../survey/botanicSurvey.js'

const pi=Math.PI,both=[-1,1]
const wall='#c3ac82',trim='#e0cca3',dark='#95805e',mortar='#a28c6e',iron='#393631'
const glass='#2b343a',wood='#64432a',slate='#6d6b69',lead='#878987'
const plot=(x,z,a=0)=>site(0,0,...garden(x,z),gardenBearing+a)
function frame(p,q){
  const [x,z]=p,[u,v]=q
  return [plot((x+u)/2,(z+v)/2,Math.atan2(v-z,u-x)),Math.hypot(u-x,v-z)]
}
function arch(f,x,y,v,r,t,d,col,n=17){
  for(let i=0;i<n;i++){
    const a=pi*((i+.5)/n-.5)
    f.box(x+r*Math.sin(a),y+r*Math.cos(a),v,2*r*Math.tan(pi/(2*n))+.022,t,d,col,0,-a)
  }
}
function pediment(f,u,y,v,w,h,d){
  f.gable(u,y,v-d/2,d,h,w,wall,pi/2)
  f.box(u,y,v-d/2,w+.06,.119,d+.106,trim)
  for(const k of both){
    const a=k*Math.atan(2*h/w)
    f.box(u-k*w/4,y+h/2,v-d/2,Math.hypot(w/2,h)+.134,.178,d+.261,trim,0,a)
    f.box(u-k*w/4,y+h/2+.111,v-d/2,Math.hypot(w/2,h)+.152,.055,d+.296,lead,0,a)
  }
}
function urn(f,u,y,v){
  f.box(u,y+.072,v,.538,.144,.538,trim)
  f.cyl(u,y+.217,v,.107,.25,.145,dark,10)
  f.cyl(u,y+.465,v,.284,.123,.399,wall,12)
  f.cyl(u,y+.748,v,.185,.285,.185,trim,12)
  f.cyl(u,y+.877,v,.079,.222,.15,wall,12)
  f.ball(u,y+.988,v,.079,.105,.079,trim)
}
function wallRun(p,q,h=3.17){
  const length=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.ceil(length/10)
  const pt=i=>p.map((a,j)=>a+(q[j]-a)*i/n)
  for(let j=0;j<n;j++){
    const [f,w]=frame(pt(j),pt(j+1))
    f.box(0,h/2-.62,0,w+.019,h+1.24,.74,wall)
    f.box(0,h-.083,0,w+.049,.131,.821,dark)
    f.box(0,h+.053,0,w+.04,.155,.951,trim)
    f.gable(0,h+.132,0,w+.044,.124,.917,wall)
    f.block(0,0,w,.734)
  }
}
// Make the intrados a true half-cylinder. The spandrels and soffit share
// the same springing and opening as the walkable space between the piers.
function archHead(f,r,y,top,depth){
  const vertices=[]
  for(let i=0;i<28;i++){
    const a=pi*i/28,b=pi*(i+1)/28
    const edge=(t,z,h=y+r*Math.sin(t))=>[r*Math.cos(t),h,z]
    const d=depth/2
    vertices.push(...edge(a,d),...edge(a,-d),...edge(b,d),...edge(a,-d),...edge(b,-d),...edge(b,d))
    for(const z of [-d,d])vertices.push(...edge(a,z),...edge(b,z),...edge(a,z,top),...edge(b,z),...edge(a,z,top),...edge(b,z,top))
  }
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geom.computeVertexNormals()
  const mesh=new T.Mesh(geom,new T.MeshLambertMaterial({color:wall,side:T.DoubleSide}))
  mesh.castShadow=mesh.receiveShadow=true
  f.add(mesh)
}
function king(f,u,v,k){
  const gold='#cfb488'
  f.box(u,2.326,v,.889,.207,.583,trim)
  f.box(u,2.036,v-.07,.68,.384,.39,dark)
  for(const d of both)f.beam(u+d*.14,2.4,v+.113,u+d*.088,3.18,v,.157,gold)
  f.cyl(u,3.242,v,.177,.316,.42,wall,8)
  f.cyl(u,3.705,v,.257,.181,.563,trim,9)
  f.cyl(u,3.998,v,.216,.146,.131,wall,9)
  f.ball(u,4.237,v,.165,.234,.171,gold)
  f.ball(u,4.136,v+.078,.127,.162,.123,trim)
  f.beam(u-.196*k,3.91,v,u-.324*k,3.569,v+.113,.142,gold)
  f.beam(u-.324*k,3.569,v+.113,u-.116*k,3.42,v+.228,.114,gold)
  f.beam(u+.184*k,3.938,v,u+.303*k,3.36,v+.112,.15,trim)
  f.beam(u+.303*k,3.36,v+.112,u+.368*k,2.459,v+.161,.046,gold)
}
// Nicholas Stone's Danby Gate. The stepped triple pediment, alternating
// rustication and paired royal niches follow the 1816 A. Pugin view.
// The secondary door west of the gate was only buried by the 1910 wing.
function danby(){
  const gate=plot(.049,-51.44)
  for(const k of both){
    gate.box(k*2.719,2.74,0,2.821,7.614,4.781,wall)
    gate.block(k*2.719,0,2.821,4.781)
  }
  archHead(gate,1.311,4.185,6.49,4.771)
  gate.box(0,6.462,0,8.273,.446,4.954,wall)
  gate.gable(0,6.69,0,4.878,2.014,8.18,wall,pi/2)
  for(const k of both){
    const f=placed(gate,0,k*2.392,k===1?0:pi,0)
    for(const d of both){
      const u=2.785*d
      f.box(u,.504,.226,2.95,1.217,.822,dark)
      f.box(u,.693,.66,2.533,.518,.107,wall)
      for(const h of [.218,1.132,1.313,5.54,5.859])f.box(u,h,.379,3.134,.153,.969,trim)
      f.box(u,5.986,.147,2.981,1.118,.775,wall)
      for(const p of [1.766,3.795]){
        f.cyl(d*p,3.32,.469,.241,.303,3.973,wall,13)
        for(let j=0;j<5;j++)f.box(d*p,1.694+j*.784,.511,.573,.329,.603,'#bda27d')
        for(const h of [1.4,5.157,5.29])f.cyl(d*p,h,.486,.359,.359,.123,trim,13)
        f.box(d*p,5.378,.41,.795,.142,.872,wall)
      }
      if(k<0){
        f.box(u,3.189,.051,1.205,2.676,.156,dark)
        for(let i=-5;i<=5;i++){
          const h=.611*Math.sqrt(1-(i/5.59)**2)
          f.box(u+i*.11,4.517+h/2,.056,.112,h,.147,dark)
        }
        arch(f,u,4.525,.217,.621,.091,.152,trim)
        king(f,u,.298,d)
      }else{
        f.box(u,3.349,.111,1.293,3.259,.143,dark)
        f.box(u,3.349,.173,1.078,3.012,.149,wall)
      }
    }
    arch(f,0,4.185,.233,1.467,.339,.618,trim,13)
    arch(f,0,4.185,.546,1.539,.097,.167,wall,15)
    f.ball(0,5.727,.585,.296,.357,.182,trim)
    f.box(0,6.387,.318,8.724,.208,.948,trim)
    f.sign('GLORIÆ DEI OPTIMI MAXIMI HONORI CAROLI REGIS',0,6.271,.849,7.89,.167,'#c1aa83','#65523d')
    f.sign('IN VSVM ACADEMIÆ ET REIPVBLICÆ HENRICVS COMES DANBY ANNO MDCXXXII',0,6.027,.839,7.897,.194,'#c8ae84','#625039')
    pediment(f,0,6.556,.65,8.564,2.153,.79)
    for(const d of both){
      pediment(f,d*2.873,6.557,1.163,3.275,.795,.901)
      f.ball(d*2.812,6.839,1.154,.192,.226,.171,trim)
      f.ball(d*.884,7.081,.668,.266,.376,.119,dark)
      f.ball(d*.884,7.085,.755,.199,.281,.118,trim)
    }
    arch(f,0,7.405,.779,.488,.118,.232,trim)
    f.ball(0,7.158,.761,.342,.251,.142,trim)
    f.ball(0,7.461,.782,.139,.183,.139,trim)
  }
  for(const k of both){
    const u=k*8.965
    const small=plot(u,-54.3)
    archHead(small,.702,1.917,3.233,.803)
    for(const d of both){
      small.box(d*1.045,1.118,0,.697,4.218,.811,wall)
      small.block(d*1.045,0,.7,.81)
      arch(small,0,1.917,d*.431,.832,.237,.205,trim,9)
    }
    small.box(0,3.316,0,2.907,.244,1.045,trim)
    wallRun([4.11*k,-54.29],[(8.965-1.392)*k,-54.29])
    wallRun([(8.965+1.392)*k,-54.29],[24*k,-54.29])
  }
}
function sideGate(x,z){
  const g=plot(x,z,pi/2)
  archHead(g,1.41,2.31,4.32,1.545)
  for(const d of both){
    g.box(d*2.124,1.696,0,1.436,5.241,1.558,wall)
    g.block(d*2.124,0,1.436,1.558)
    g.box(d*2.124,.358,0,1.519,.786,1.917,dark)
    for(let i=0;i<8;i++)g.box(d*2.081,.983+i*.383,0,1.336,.351,1.728,i%2?wall:trim)
    arch(g,0,2.31,d*.866,1.631,.431,.236,trim,13)
  }
  g.box(0,4.322,0,5.91,.27,2.09,trim)
  g.gable(0,4.447,0,1.877,.966,5.806,wall,pi/2)
  for(const d of both)g.box(d*1.455,4.926,0,3.192,.161,2.066,trim,0,-d*.328)
}
function perimeter(){
  for(const [x,z] of [[-58.02,-1.24],[56.03,.837]]){
    sideGate(x,z)
    wallRun([x,z-2.803],[x,x<0?-56.6:-37])
    wallRun([x,z+2.803],[x,52.1])
  }
  wallRun([-58.1,-54.287],[-57.38,-54.287])
  wallRun([-54.88,-54.287],[-39.8,-54.287])
  plot(-56.13,-54.287).box(0,2.932,0,2.63,1.12,.73,wall)
  wallRun([40.1,-50.513],[59.57,-50.513])
  const finial=plot(59.57,-50.513)
  finial.box(0,1.15,0,1.032,4.971,1.042,wall)
  urn(finial,0,3.621,0)
  for(const d of both){
    wallRun([d*1.936,52.024],[d*(d<0?58.16:56.14),52.024])
    const f=plot(d*2.17,52.024)
    f.box(0,1.478,0,.868,4.308,.923,wall)
    f.box(0,3.586,0,1.031,.168,1.114,trim)
    f.block(0,0,.89,.93)
    urn(f,0,3.659,0)
  }
  // Court perimeter between the High and the garden wall. Leave the
  // entrance to the court open directly opposite Magdalen tower.
  for(const [p,q] of [[[-64,-93.5],[-64,-65.9]],[[-64,-65.9],[-7,-65.1]],
    [[-7,-65.1],[-7,-79.87]],[[-7,-79.87],[-.696,-78.3]],[[3.79,-77.17],[39.59,-66.69]]]){
    const [f,w]=frame(p,q)
    f.box(0,-.24,0,w,.951,.429,wall)
    f.box(0,.25,0,w,.101,.502,trim)
    for(const y of [.449,1.536])f.box(0,y,0,w,.057,.07,iron)
    for(let u=-w/2;u<w/2;u+=.17)f.box(u,1.058,0,.043,1.587,.045,iron)
    f.block(0,0,w,.4,false)
  }
}
function sash(f,u,y,w,h,n=3){
  f.box(u,y,.046,w+.232,h+.177,.121,dark)
  f.box(u,y,.099,w,h,.093,glass)
  for(let j=0;j<=n;j++)f.box(u+w*(j/n-.5),y,.164,.042,h,.062,wood)
  for(let j=-2;j<=2;j++)f.box(u,y+h*j/5,.168,w,j?.036:.084,.065,wood)
  for(const d of both)f.box(u+d*(w/2+.112),y,.123,.156,h+.267,.258,trim)
  f.box(u,y-h/2-.084,.16,w+.549,.163,.481,trim)
  f.box(u,y+h/2+.073,.127,w+.461,.158,.27,trim)
  f.box(u,y+h/2+.155,.176,.292,.298,.329,wall)
}
function doorway(f,x,h=3.12){
  f.box(x,h/2,.017,1.61,h,.223,wood)
  for(const d of both){
    f.box(x+d*.924,h/2,.117,.207,h+.315,.318,trim)
    for(let i=0;i<3;i++){
      f.box(x+d*.383,h*(i+.5)/3,.153,.661,.254*h,.086,'#523122')
      f.box(x+d*.383,h*(i+.5)/3,.191,.516,.213*h,.079,'#71472c')
    }
  }
  f.box(x,h+.105,.207,2.286,.213,.468,trim)
}
function roof(f,w,d,y,rise,col=slate){
  f.gable(0,y,0,w,rise,d,wall)
  for(const k of both){
    f.box(0,y+rise/2,k*d/4,w+.326,.128,Math.hypot(d/2,rise)+.245,col,0,0,k*Math.atan2(rise,d/2))
    f.box(0,y-.054,k*d/2,w+.388,.233,.294,trim)
  }
}
function labs(){
  // Townesend's two orangeries with their nineteenth-century upper floors.
  // Omit the Manley Laboratory (1902) and Vines Wing (1910) from the OS range.
  for(const d of both){
    const east=d===1,w=east?18.36:17.42,depth=east?9.88:14.88,height=east?8.49:9.57
    const f=plot(east?31.99:-32.21,east?-52.54:-52.26)
    f.box(0,height/2-.846,0,w,height+1.692,depth,wall)
    f.block(0,0,w,depth)
    for(const k of both){
      const face=placed(f,0,k*depth/2,k<0?pi:0,0)
      const library=east&&k<0
      for(let i=-2;i<=2;i++){
        const u=w*i/5.1
        if(!east&&i===0)doorway(face,0)
        else sash(face,u,library?1.432:2.118,1.487,library?1.512:2.715)
        sash(face,u,library?5.353:6.347,1.455,library?3.042:2.443)
        if(library){
          face.box(u,7.124,.264,2.005,.181,.493,trim)
          for(const sign of both)face.box(u+sign*.736,6.95,.216,.154,.225,.338,dark)
        }
      }
      if(library){
        for(let j=0;j<7;j++)face.box(0,j*.386+.156,.036,w,.041,.086,dark)
        for(const i of [-1.5,-.5,.5,1.5]){
          const u=i*w/5.1
          face.cyl(u,5.418,.11,.256,.302,4.795,trim,14)
          for(const h of [3.134,7.738])face.box(u,h,.203,.783,.286,.738,trim)
        }
      }
      for(const h of [library?2.933:4.194,height-.258,height+.35])face.box(0,h,.026,w+.416,.192,.681,trim)
      face.box(0,height+.016,0,w+.073,.666,.493,wall)
      const side=placed(f,k*w/2,0,k*pi/2,0)
      for(let j=-1;j<=1;j++)for(const h of [2.164,6.214])sash(side,j*2.764,h,1.21,2.418)
      side.box(0,height+.161,0,depth,.422,.416,trim)
    }
    roof(f,w-.51,depth-.417,height,.996)
    if(east){
      const bay=placed(f,0,0,0,0)
      for(const [p,q] of [[[-6.211,4.917],[-3.745,7.576]],[[-3.745,7.576],[3.745,7.576]],[[3.745,7.576],[6.211,4.917]]]){
        const length=Math.hypot(q[0]-p[0],q[1]-p[1])
        const front=placed(bay,(p[0]+q[0])/2,(p[1]+q[1])/2,Math.atan2(p[1]-q[1],q[0]-p[0]),0)
        front.box(0,3.682,-.434,length,10.118,.868,wall)
        if(length>5){
          doorway(front,0)
          for(const u of [-2.419,2.419]){
            sash(front,u,2.079,1.248,2.854)
            sash(front,u,6.08,1.275,2.414)
          }
        }else sash(front,0,2.136,1.321,2.69)
        sash(front,0,6.181,1.39,2.437)
        for(const y of [4.211,8.168,8.71])front.box(0,y,0,length+.23,.191,.527,trim)
        front.block(0,-.391,length,.961)
      }
      bay.box(0,8.418,5.983,7.243,.171,2.691,lead)
    }
    for(const k of both)f.box(k*(w/2-1.156),height+1.114,0,.79,2.341,1.347,wall)
  }
  // Porter's lodge, gardener's cottage and the service house outside
  // the south-east corner are separate from the glazed ranges.
  for(const [x,z,w,d,h,rise] of [[18.44,-52.973,7.615,5.798,3.636,1.332],
    [-39.232,54.978,17.424,5.411,3.497,2.155],[58.809,44.316,5.627,15.18,3.848,1.564]]){
    const side=d>w,a=side?pi/2:0,width=side?d:w,depth=side?w:d
    const f=plot(x,z,a)
    f.box(0,h/2-.66,0,width,h+1.32,depth,wall)
    f.block(0,0,width,depth)
    roof(f,width,depth,h,rise)
    for(const k of both){
      const face=placed(f,0,k*depth/2,k<0?pi:0,0)
      doorway(face,0,2.262)
      for(const u of both)sash(face,u*width*.31,1.767,1.08,1.507)
    }
    f.box(width*.391,h+rise,0,1.024,2.94,.849,dark)
  }
}

// The 1893 range follows the individual hatched OS footprints. Frame pitch,
// ventilators and the internal displays are inferred. No modern steel houses.
function houses(){
  const paint='#c2c6ae',brick='#975d43'
  const material=new T.MeshLambertMaterial({color:'#a4c8c7',transparent:true,opacity:.42,depthWrite:false,side:T.DoubleSide})
  function house(x,z,len,width,eave,rise,turn,palm=false){
    const f=plot(x,z,turn),panes=[]
    const half=len/2,r=width/2,crest=eave+rise
    const profile=palm?[[-r,.49],[-r,eave],[-r*.37,crest-.938],[-r*.37,crest-.346],[0,crest],
      [r*.37,crest-.346],[r*.37,crest-.938],[r,eave],[r,.49]]:[[-r,.49],[-r,eave],[0,crest],[r,eave],[r,.49]]
    const pt=(u,[v,h])=>[u,h,v]
    function pane(a,b,c,d){panes.push(...a,...b,...c,...c,...d,...a)}
    const frames=Math.ceil(len/.793)
    for(let i=1;i<profile.length;i++){
      const a=profile[i-1],b=profile[i]
      pane(pt(-half,a),pt(half,a),pt(half,b),pt(-half,b))
      for(let j=0;j<=frames;j++){
        const u=-half+len*j/frames
        f.beam(...pt(u,a),...pt(u,b),j%4===0?.089:.042,paint)
      }
      const bars=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/1.54)
      for(let j=0;j<bars;j++)f.box(0,a[1]+j*(b[1]-a[1])/bars,a[0]+j*(b[0]-a[0])/bars,len+.211,.068,.067,paint)
    }
    for(const d of both){
      const u=d*half
      for(let i=1;i<profile.length;i++)panes.push(u,.48,0,...pt(u,profile[i-1]),...pt(u,profile[i]))
      for(let j=-5;j<=5;j++){
        const h=eave+(1-Math.abs(j)*.2)*rise
        f.box(u,(h+.47)/2,r*j/5,.079,h-.47,.079,paint)
      }
      for(const y of [.49,1.87,eave])f.box(u,y,0,.115,.091,width,paint)
      f.box(u,1.417,0,.134,2.916,1.456,'#44684f')
      f.box(u+d*.082,1.891,0,.084,1.448,1.191,glass)
      for(const h of [1.318,1.913,2.545])f.box(u+d*.154,h,0,.067,.062,1.217,paint)
      f.box(u+d*.147,1.945,0,.094,1.471,.077,paint)
      f.box(0,-.676,d*r,len,2.364,.336,brick)
      f.box(0,.507,d*r,len,.145,.439,trim)
      f.box(u,-.677,0,.297,2.353,width,brick)
      for(let j=0;j<len-1;j+=2.774){
        const a=j+1.22-half,b=d*r*.662,h=eave*(.52+.34*Math.abs(Math.sin(j+x)))
        f.cyl(a,.496,b,.578,.38,.919,brick,8)
        f.cyl(a,h/2+.46,b,.055,.122,h,dark,7)
        for(let k=0;k<5;k++){
          const t=k*1.257+j,v=Math.cos(t),w=Math.sin(t)
          f.beam(a,h+.46,b,a+v*.863,h+.841,b+w*.863,.105,'#507036')
          f.beam(a+v*.863,h+.841,b+w*.863,a+v*1.363,h+.28,b+w*1.363,.183,'#6c8b43')
        }
      }
    }
    const geom=new T.BufferGeometry()
    geom.setAttribute('position',new T.Float32BufferAttribute(panes,3))
    geom.computeVertexNormals()
    const mesh=new T.Mesh(geom,material)
    f.add(mesh)
    f.block(0,0,len,width)
  }
  house(49.12,-47.291,15.795,6.113,2.31,1.48,0)
  house(17.65,-49.582,11.139,2.572,2.006,.858,0)
  house(60.421,-13.85,22.393,8.512,3.872,3.42,pi/2,true)
  house(62.929,13.278,16.06,13.771,2.981,2.978,pi/2)
  house(58.13,25.001,7.655,4.153,2.496,.926,pi/2)
  house(62.861,31.206,7.952,13.433,2.428,2.271,pi/2)
  house(65.49,46.944,15.675,4.051,2.122,1.225,pi/2)
  house(57.88,60.8,10.239,10.616,2.469,1.952,pi/2)
}
function fountain(z,scale){
  const f=plot(0,z),water='#5c8981'
  const profile=[[3.764,-.5],[3.764,.276],[3.843,.312],[3.843,.482],[3.443,.482],[3.443,.256],
    [.484,.256],[.484,.339],[.345,.396],[.199,.579],[.217,.799],[.473,.964],[.797,1.068],[.891,1.198],[.888,1.283],[0,1.283]]
  const rim=new T.Mesh(new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),56),new T.MeshLambertMaterial({color:wall,side:T.DoubleSide}))
  rim.scale.x=scale
  rim.castShadow=rim.receiveShadow=true
  f.add(rim)
  const pond=new T.Mesh(new T.CylinderGeometry(3.452,3.452,.044,56),new T.MeshLambertMaterial({color:water}))
  pond.position.y=.331
  pond.scale.x=scale
  pond.receiveShadow=true;f.add(pond)
  f.cyl(0,1.294,0,.785,.785,.045,water,32)
  f.cyl(0,1.666,0,.02,.049,.75,'#b6d3c8',8)
  for(let i=0;i<8;i++){
    const pt=t=>[Math.sin(i*pi/4)*t*1.144,1.289+2.296*t-3.24*t*t,Math.cos(i*pi/4)*t*1.144]
    for(let j=0;j<8;j++)f.beam(...pt(j/8),...pt((j+1)/8),.018,'#b6d3c8')
  }
  for(let j=0;j<8;j++){
    const a=j*pi/4
    f.obstacle(2.07*scale*Math.sin(a),2.07*Math.cos(a),2.701*scale,3.367,a)
  }
}
function planting(s){
  // Balfour's 1884–88 rectangular systematic beds. The OS gives walks
  // and compartments, not a plant-by-plant record of the collection.
  const pos=[],colors=[],tint=new T.Color()
  let seed=1897
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  const leaves=['#70823a','#778a47','#657735','#4e7334','#839047','#69782f','#597144']
  const blooms=['#f7e5ba','#cf6337','#e7c94e','#ad5358','#d9916a','#d2a3bf','#967fac']
  const pick=a=>a[Math.floor(rand()*a.length)]
  const [cx,cz]=world(...garden(0,0)),[bx,bz]=world(...garden(1,0))
  const c=bx-cx,t=bz-cz
  const f=placed(s,cx,cz,-Math.atan2(t,c),0)
  function triangle(col,a,b,d){
    tint.set(col).multiplyScalar(.81+.29*rand())
    for(const [u,y,v] of [a,b,d]){
      pos.push(cx+c*u-t*v,y,cz+t*u+c*v)
      colors.push(tint.r,tint.g,tint.b)
    }
  }
  function bed(x,z,w,d){
    f.box(x,-.016,z,w,.152,d,'#6f5237')
    f.box(x,.017,z,w+.087,.056,d+.095,'#a2895f')
    const groups=Math.ceil(w/3.72)
    for(let j=0;j<groups;j++){
      const col=pick(leaves),flower=rand()<.63?pick(blooms):null,h=.288+rand()*.572
      const offset=x-w/2+j*w/groups
      f.box(offset+.264,.256,z-d*.409,.037,.46,.047,'#796448')
      f.box(offset+.264,.478,z-d*.409,.189,.103,.031,'#e7e0cc',0,0,-.374)
      for(let l=0;l<Math.ceil(w/groups*d*5);l++){
        const u=offset+rand()*w/groups,v=z+(rand()-.5)*d*.92,height=h*(.46+rand()*.61),r=.13+rand()*.15
        for(let k=0;k<4;k++){
          const a=rand()*2*pi,sn=Math.sin(a),cs=Math.cos(a)
          triangle(col,[u,.04,v],[u+r*sn,height,v+r*cs],[u+r*cs,.05,v-r*sn])
        }
        if(flower&&rand()<.35){
          const y=height+.063
          triangle(flower,[u-.088,y,v],[u,y-.113,v+.054],[u+.088,y,v])
          triangle(flower,[u,y,v-.088],[u,y-.122,v],[u,y,v+.088])
        }
      }
    }
  }
  for(const [x,w] of [[-44.75,13.37],[-16.01,22.17],[16.175,21.94],[42.061,12.46]]){
    for(const side of both){
      const count=x< -40?6:side<0?7:8
      for(let j=0;j<count;j++){
        const y=side*(8.97+3.927*j)
        const shorten=j===0&&Math.abs(x)<20?5.24:0
        bed(x+Math.sign(x)*shorten/2,y,w-shorten,2.117)
      }
    }
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geometry.computeVertexNormals()
  const plants=new T.Mesh(geometry,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}))
  plants.receiveShadow=true;plants.castShadow=true;s.add(plants)
  // Retain open views through the two axes. The locations of individual
  // specimens and trees flanking the pinetum are approximate.
  for(const [x,z,h] of [[-53.34,-33.211,9.3],[-38.4,-5.289,8.6],[-28.29,6.29,7.39],
    [-26,-6.39,10.37],[-10.42,4.59,8.09],[8.22,-5.02,10.15],[27.876,-4.269,7.45],[36.289,5.496,8.72],
    [49.14,-33.71,8.46],[-52.98,27.18,6.9],[-37.1,43.22,9.48],[-14.69,43.06,10.47],
    [11.15,44.09,8.39],[35.316,45.76,9.86],[49.1,33.96,6.81],
    [12.04,-65.31,14.16],[21.06,-65.7,15.45],[-4.357,-68.021,8.675],
    [-61.53,-44.81,12.331],[-62.453,-33.92,14.723],[-62.16,-14.698,11.573],
    [73.71,21.085,8.14],[73.91,30.28,12.35],[68.57,58.715,8.541],
    [-45.76,71.65,13.844],[-37.73,74.26,12.264],[-24.43,75.3,8.44]])
    tree(s,...world(...garden(x,z)),h)
  // Beds and equipment of the later rock and bog gardens did not yet
  // occupy the meadow south of the lower pool.
  const plinth=plot(0,63.88)
  plinth.box(0,.512,0,1.04,1.143,1.029,wall)
  plinth.box(0,1.125,0,1.243,.152,1.273,trim)
  urn(plinth,0,1.198,0)
  plinth.block(0,0,1.07,1.07)
}
export function botanic(s){
  magdalenBridge()
  danby()
  perimeter()
  labs()
  houses()
  fountain(0,1)
  fountain(59.69,.685)
  planting(s)
}
