import {Color} from 'three'
import {run,face,groundLevel,sides,iron} from '../../architecture/range.js'
import {mouldings} from '../../architecture/nearby.js'
import {mitres} from '../../survey/streetProfile.js'
import {valley,manorLane,villageRoad,churchLane} from '../../survey/swinbrook.js'
import {path,parcel,oval,gravel} from '../../landscape/cover.js'
import {current} from '../../landscape/v2/season.js'
import {burfordLevel} from '../../survey/burfordRiver.js'
import {dryWall} from './duckWalls.js'
import {thorn,drift} from './widfordFields.js'
import {oak,rubble,stone} from './swinbrookStone.js'

const wheel={colour:'#ac9779',height:0,priority:23}
const earth={colour:'#a18b69',height:.014,priority:22}
const bank={colour:'#90914d',height:.22*current.growth,priority:1}
const damp={colour:'#687743',height:.38*current.growth,priority:2}
const trampled={colour:'#a59b6e',height:.041,priority:4}
const course=['#b4a388','#beae91','#bfb397','#ac9c83','#c5b697'].map(s=>new Color(s))

// SP2611–2812. Long field walls have a broad footing, broken beds and
// a narrower rack. Reserve individual through-stones for yard returns.
export function fieldWall(points,h=.97){
  for(let i=1;i<points.length;i++){
    const line=run(...points[i-1],...points[i]),n=Math.ceil(line.w/5.1),step=line.w/n
    let a=groundLevel(line,-line.w/2,0)
    for(let j=0;j<n;j++){
      const x=step*(j+.5)-line.w/2,f=face(line,x,0)
      const b=groundLevel(f,step/2,0),slope=(b-a)/step,y=h+(a+b)/2
      const l=Math.hypot(step,b-a)+.046,t=Math.atan(slope)
      f.box(0,y-h*.5-.27,0,l,h+.36,.416,rubble,0,t)
      f.box(0,y-.056,0,l,.132,.355,rubble,0,t)
      f.box(0,y-h*.77,0,l,.253,.469,rubble,0,t)
      const quad=mouldings(f,68),m=Math.ceil(step/.27)
      for(let k=0;k<m;k++){
        const u=step*(k/m-.5),v=u+step/m-.011,c=course[(k+3*j+i)%5]
        const top=.055+.034*Math.cos(7*u+13*j),r=.197+.009*Math.sin(17*k)
        for(const side of sides)quad(c,[u,y+u*slope-.104,side*.214],[v,y+v*slope-.104,side*.214],
          [v+.019,y+v*slope+top,side*r],[u+.019,y+u*slope+top,side*r])
        quad(c,[u+.019,y+u*slope+top,-r],[v+.019,y+v*slope+top,-r],
          [v+.019,y+v*slope+top,r],[u+.019,y+u*slope+top,r])
      }
      a=b
    }
    line.obstacle(0,0,line.w,.43)
  }
}

export function gate(p,q,open=1,foot=false){
  const f=run(...p,...q),w=f.w,h=foot?1.05:1.23
  for(const k of sides){
    const x=k*w/2,y=groundLevel(f,x,0)
    f.box(x,y+h*.5-.163,0,.293,h+.326,.331,stone)
    f.box(x,y+h+.054,0,.336,.112,.368,stone)
    f.obstacle(x,0,.316,.325)
  }
  const length=w-.42
  const leaf=face(f,.21-w/2,0,open*Math.PI*.46)
  const y=groundLevel(leaf,length/2,0)+.176
  for(const x of [0,length])leaf.box(x,y+.439,0,.094,1.02,.091,oak)
  for(let i=0;i<5;i++)leaf.box(length/2,y+i*.21,0,length,.063,.049,oak)
  leaf.beam(0,y,.049,length,y+.85,.049,.072,oak)
  for(const a of [y,y+.84])leaf.box(.15,a,.067,.46,.052,.028,iron)
  leaf.obstacle(length/2,0,length,.103)
  oval(...f.survey(0,0),w*.73,foot?1.37:2.63,-f.yaw,earth)
}

// One offset at each station, measured from the edge of metalling.
// Breaks and splays remain separate on opposite sides of the road.
function margins(g,[road,,,sections],rows){
  const normals=mitres(road)
  for(const [side,start,finish,widths,kind,h] of rows){
    function offset(i,fraction){
      const [a,b]=road[i],[u,v]=normals[i]
      const pad=widths[i-start],r=side*(sections[i].width/2+fraction*pad)
      return [a+u*r,b+v*r]
    }
    const line=t=>road.slice(start,finish+1).map((p,j)=>offset(j+start,t))
    const outer=line(1),inner=line(0)
    for(let i=1;i<outer.length;i++)
      parcel([inner[i-1],inner[i],outer[i],outer[i-1]],kind==='ditch'?damp:bank)
    path(line(.116),.62,trampled)
    if(kind==='stone')fieldWall(outer,h)
    if(kind==='thorn')thorn(g,outer,h,'laid')
    if(kind==='ditch'){
      path(line(.71),.88,{colour:'#646b3b',height:.15,priority:3})
      drift(line(.62),'rush')
    }else if(kind==='open')drift(line(.67))
  }
}

function footgate(){
  // Keep a clear tread beside the wooden step. End posts slant
  // towards the high stile rail at the foot of the path.
  const f=run(-23548,-5381,-23542,-5385)
  for(const x of [-.86,.86]){
    f.box(x,.415,0,.122,1.61,.143,oak)
    f.box(x*.42,.09,.416,.136,.52,.146,oak)
    f.box(x*.42,.09,-.416,.136,.52,.146,oak)
  }
  f.box(0,.39,0,.99,.099,1.48,oak)
  for(const h of [.66,1])f.box(0,h,0,1.78,.093,.07,oak)
  f.obstacle(0,0,1.85,.24)
  oval(-23541,-5384,1.86,2.52,-.19,earth)
}

// Taunt POX0137285, looking up the bridge. Closed boarding along
// the mill side only. The projecting bearers support diagonal shores.
function bridges(){
  for(const [a,b,u,v,r,h,w] of [[-22796,-5305,.31,-1,15.8,1.63,5.03],
    [-22786,-5354,.207,-1,11.8,1.37,4.65]]){
    const l=r/Math.hypot(u,v),f=run(a-u*l,b-v*l,a+u*l,b+v*l)
    const y=burfordLevel(b,a)+h-f.datum
    for(const k of sides){
      const z=k*(w/2-.066)
      for(const i of [-1,0,1]){
        const x=i*3.4
        f.box(x,y-.31,0,.23,.31,w+.58,oak)
        f.beam(x-1.68,y-1.71,z,x+1.68,y-.33,z,.146,oak)
      }
      for(const p of sides){
        const x=r*p,foot=groundLevel(f,x,z)
        f.box(x,foot+.46,z,.22,1.39,.211,oak)
        f.box(x,foot+1.127,z,.246,.056,.24,iron)
      }
    }
    if(a===-22786){
      for(let i=0;i<39;i++)f.box((i-19)*.171,y+.539,-w/2+.139,.165,.89,.044,'#908570')
      f.box(0,y+1.033,-w/2+.091,6.84,.092,.19,'#b9aa8d')
    }
  }
  // Gravel fans where wheels leave the timber and two short, dark
  // bearing walls supporting the bank without narrowing the rails.
  for(const p of [[-23739,-5296,2.22],[-23763,-5318,2.41],[-22788,-5342,2.37],
    [-22801,-5289,2.47],[-22791,-5321,2.53],[-22783,-5366,2.52]])
    oval(...p,2.83,0,gravel)
  fieldWall([[-22804,-5290],[-22800,-5300]],.71)
  fieldWall([[-22788,-5320],[-22790,-5311]],.65)
}

export function lanes(g){
  // Whitehill plots and the cottage approach remain Burford's.
  margins(g,valley,[
    [-1,1,6,[3.16,2.93,3.14,2.31,2.99,2.26],'thorn',1.09],
    [1,1,3,[3.1,3.38,3.92],'stone',.92],
    [1,7,11,[3.86,2.21,2.97,3.14,3.47],'thorn',1.19],
    [-1,6,10,[2.14,2.43,3.73,3.46,2.11],'stone',.91],
    [-1,10,14,[2.11,2.76,4.03,4.49,4.21],'open'],
    [1,11,14,[3.47,2.74,2.37,3.08],'stone',1.13],
    [-1,14,18,[4.21,3.98,2.61,2.37,2.93],'ditch'],
    [1,15,21,[2.86,2.74,3.18,3.62,3.29,2.91,2.73],'thorn',1.04],
    [-1,18,21,[2.93,2.55,1.88,2.48],'stone',.83],
    [1,26,30,[1.94,2.41,2.13,2.68,2.89],'stone',.96],
    [-1,27,29,[2.04,2.26,3.58],'open'],
    [-1,31,36,[3.86,3.17,2.5,2.79,3.94,3.57],'ditch'],
    [1,30,35,[2.89,2.41,2.17,2.51,2.02,1.76],'thorn',1.06],
    [1,35,38,[1.76,2.36,2.69,3.12],'stone',.89],
    [-1,36,38,[3.57,3.71,3.43],'thorn',1.12],
    [-1,40,42,[3.03,2.28,3.89],'open'],
    [1,40,43,[3.61,2.53,2.09,3.06],'stone',1.03],
    [-1,44,45,[2.43,3.68],'open']
  ])
  margins(g,manorLane,[
    [-1,5,9,[1.29,1.94,2.28,2.08,2.67],'thorn',1.17],
    [1,5,6,[1.12,1.38],'open'],
    [1,8,11,[2.13,1.91,2.17,1.73],'open'],
    [-1,10,13,[2.41,2.34,2.53,1.96],'stone',.99],
    [1,16,18,[1.71,2.21,2.68],'thorn',1.21]
  ])
  for(const [p,w] of [[manorLane,1.48],[churchLane,1.37]]){
    const [line]=p,normal=mitres(line)
    path(line,2.77,earth)
    for(const k of sides)path(line.map(([a,b],i)=>[a+k*normal[i][0]*w/2,b+k*normal[i][1]*w/2]),.49,wheel)
  }
  gate([-23828.4,-5382.2],[-23824.1,-5377.7],1)
  // SP2811, flood meadow 33 and pasture 35. The bank lines
  // survive on the plan. Gate positions and the use of thorn
  // rather than a dry wall beside these wet fields are estimates.
  thorn(g,[[-23233,-5416],[-23221,-5411.7],[-23208,-5407]],1.03)
  gate([-23208,-5407],[-23202,-5404.5],1)
  thorn(g,[[-23202,-5404.5],[-23166,-5390],[-23134,-5374]],.96)
  thorn(g,[[-22980,-5281],[-22957,-5263],[-22928,-5240]],1.12)
  gate([-22928,-5240],[-22923,-5236],1)
  thorn(g,[[-22923,-5236],[-22903,-5221],[-22881,-5207]],1.08)
  footgate()
  margins(g,villageRoad,[
    [-1,1,4,[3.04,2.74,2.46,1.49],'thorn',.96],
    [1,1,4,[3.49,2.86,2.67,1.93],'ditch'],
    [1,14,16,[3.13,3.23,4.38],'open'],
    [-1,14,15,[2.84,2.62],'open'],
    [-1,20,25,[1.93,2.37,2.83,2.06,1.84,1.79],'stone',.98],
    [1,26,27,[2.76,2.69],'thorn',1.17],
    [1,28,32,[2.38,2.89,2.46,2.55,3.05],'ditch'],
    [-1,43,46,[1.66,2.01,1.82,2.04],'stone',.93],
    [1,43,48,[4.19,3.41,4.71,3.38,3.43,3.17],'ditch'],
    [-1,47,51,[3.13,2.62,2.81,3.11,3.39],'thorn',1.04],
    [-1,52,56,[2.17,3.18,3.48,3.66,2.84],'open'],
    [1,60,62,[2.62,2.9,3.24],'stone',1.05],
    [1,64,68,[2.38,3.21,2.12,2.53,2.91],'thorn',1.18],
    [-1,65,69,[3.22,3.84,3.19,3.63,4.15],'open'],
    [1,69,72,[3.71,3.42,4.13,3.47],'open']
  ])
  dryWall([[-22792,-5420],[-22791,-5431],[-22787,-5456],[-22787,-5465]],.87)
  gate([-22778,-5463],[-22778,-5469],-1)
  bridges()
}
