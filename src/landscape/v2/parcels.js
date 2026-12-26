import * as T from 'three'
import {run,groundLevel} from '../../architecture/range.js'
import {addAtLevel} from '../../core/site.js'
import {mitres} from '../../survey/streetProfile.js'
import {world} from '../../survey/southRoads.js'
import {laidHedge} from './hedges.js'
import {heightAt} from '../terrain.js'
import {parcel,path,surface} from '../cover.js'
import {division} from './parcelsPlan.js'

const crops={
  hay:{colour:'#a6a052',height:.35},pasture:{colour:'#88944d',height:.19},
  marsh:{colour:'#6c8348',height:.4},wood:{colour:'#6b783f',height:.08},orchard:{colour:'#83924e',height:.115},
  arable:{colour:'#b4a05c',height:.61}
}
const verge={colour:'#788544',height:.31,priority:4}
const timber='#776049',pale='#957d56'
const bankMaterial=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})

function field({points,use},angle){
  const material={...crops[use],priority:use==='orchard'?3:1}
  parcel(points,material)
  if(use!=='arable'&&use!=='hay')return
  const x=points.map(p=>p[0]),z=points.map(p=>p[1])
  const a=Math.min(...x),b=Math.min(...z),r=Math.hypot(Math.max(...x)-a,Math.max(...z)-b)
  // The headland is the turning strip; the same direction is used for
  // the moving field of near-eye crop geometry. Clip to the enclosure.
  const arable=use==='arable'
  surface([a,b,Math.max(...x),Math.max(...z)],{...material,colour:arable?'#ae934d':'#9a9948'},g=>{
    g.beginPath()
    for(const [u,v] of points)g.lineTo(u,v)
    g.closePath()
    g.clip()
    g.translate(a,b)
    g.rotate(angle)
    g.beginPath()
    g.lineWidth=arable?1.35:2.9
    for(let row=-r;row<r;row+=arable?3.45:6.2){
      g.moveTo(-r,row)
      g.lineTo(r,row)
    }
    g.stroke()
  })
  path([...points,points[0]],arable?7.6:3.4,{colour:arable?'#998747':'#86914c',height:.22,priority:2})
}

// Long low spoil banks frame the drainage cut. Keep the wet bottom on the
// shared terrain, rather than opening a gap below the coarse valley mesh.
function drain(points){
  path(points,2.54,verge)
  path(points,1.23,{colour:'#625735',height:.12,priority:5})
  path(points,.65,{colour:'#3d4930',height:.027,priority:6})
  bank(points,false)
}
function bank(points,hedge){
  const normals=mitres(points)
  const positions=[],colors=[],indices=[]
  for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],[x,z]=points[i],n=Math.ceil(Math.hypot(x-a,z-b)/1.8)
    for(let j=i===1?0:1;j<=n;j++){
      const t=j/n,A=a+(x-a)*t,B=b+(z-b)*t
      const [u,v]=normals[i-1].map((q,k)=>q+(normals[i][k]-q)*t)
      const h=.24+.047*Math.sin(.71*A+.41*B),k=positions.length/3
      const section=hedge?[
        [0,.66*h,.09,.068,.029],[.46,h*.72,.11,.094,.041],[.79,h*.47,.139,.164,.036],[1.21,-.08,.107,.124,.033]
      ]:[
        [.32,-.04,.085,.065,.025],[.72,h,.125,.143,.041],[1.07,h*.88,.174,.194,.068],[1.68,-.075,.117,.133,.033]
      ]
      for(const sign of [-1,1])for(const [d,y,r,g,f] of section){
        const X=A+u*d*sign,Z=B+v*d*sign
        positions.push(X,heightAt(...world(X,Z))+y,Z)
        colors.push(r,g,f)
      }
      if(k)for(const d of [0,1,2,4,5,6]){
        const p=k+d
        if(d<4)indices.push(p-8,p,p+1,p-8,p+1,p-7)
        else indices.push(p-8,p+1,p,p-8,p-7,p+1)
      }
    }
  }
  const shape=new T.BufferGeometry()
  shape.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  shape.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  shape.setIndex(indices)
  shape.computeVertexNormals()
  const bank=new T.Mesh(shape,bankMaterial)
  bank.receiveShadow=true
  addAtLevel(bank)
}

function fence(points){
  for(let i=1;i<points.length;i++){
    const f=run(...points[i-1],...points[i]),n=Math.ceil(f.w/2.75)
    f.obstacle(0,0,f.w,.18)
    for(let j=0;j<=n;j++){
      const x=f.w*(j/n-.5),y=groundLevel(f,x,0)
      if(!j||j<n||i===points.length-1)f.box(x,y+.49,0,.116,1.25,.116,timber)
      if(j){
        const prev=x-f.w/n
        for(const h of [.45,.93])f.beam(prev,groundLevel(f,prev,0)+h,.083,x,y+h,.083,.077,pale)
      }
    }
  }
}

// Open field gate. Carry weight on the hanging post; leave the clear gap.
// The leaf rests back alongside the preceding hedge.
function gate({from,to}){
  const f=run(...from,...to),w=f.w-.26,x=-f.w/2
  for(const u of [x,-x]){
    f.box(u,groundLevel(f,u,0)+.58,0,.2,1.52,.2,timber)
    f.obstacle(u,0,.2,.2)
  }
  const y=groundLevel(f,x,0),end=Math.max(y,groundLevel(f,x-w,0))
  for(const h of [.25,.48,.71,.94,1.17])f.beam(x,y+h,.64,x-w,end+h,.64,.073,pale)
  for(const [u,v] of [[x,y],[x-w,end]])f.box(u,v+.71,.64,.102,1.07,.088,timber)
  f.beam(x,y+.25,.69,x-w,end+1.17,.69,.074,timber)
  for(const h of [.28,1.12])f.box(x,y+h,.34,.046,.053,.7,'#433933')
  f.obstacle(x-w/2,.64,w,.12)
}

// The short F.B. over a drain has no raised approaches. Lay boards on
// the walking grade, not the datum of the more substantial river spans.
function planks(points,i,width){
  const [a,b]=points[i],[u,v]=points[i-1],[x,z]=points[i+1]
  const scale=1.89/Math.hypot(x-u,z-v),dx=(x-u)*scale,dz=(z-v)*scale
  const f=run(a-dx,b-dz,a+dx,b+dz),steps=18
  for(let j=0;j<steps;j++){
    const s=f.w*((j+.5)/steps-.5)
    f.box(s,groundLevel(f,s,0)+.004,0,f.w/steps-.012,.081,width,j%3?pale:timber)
  }
  for(const sign of [-1,1]){
    const h=width*.5*sign
    for(const s of [-1.61,0,1.61]){
      f.box(s,groundLevel(f,s,h)+.4,h,.097,1.19,.097,timber)
      f.obstacle(s,h,.1,.1)
    }
    for(const s of [-1.61,0])f.beam(s,groundLevel(f,s,h)+.9,h,s+1.61,groundLevel(f,s+1.61,h)+.9,h,.089,pale)
  }
}

export function farmlandV2(g,{parcels,paths,boundaries,cropAngle}){
  const {fields,runs,gates}=division(parcels,boundaries)
  for(const p of fields.values())field(p,cropAngle)
  for(const run of runs){
    const {kind,points,uses}=run
    if(kind==='ditch')drain(points)
    else if(kind==='fence')fence(points)
    else{
      path(points,2.65,verge)
      bank(points,true)
      laidHedge(g,points,uses.has('arable')?1.52:1.21,run)
    }
  }
  for(const g of gates)gate(g)
  for(const {points,width,bridgeAt} of paths){
    if(bridgeAt!==undefined)planks(points,bridgeAt,width)
    path(points,width+.95,{colour:'#8d914d',height:.085,priority:16})
    path(points,width,{colour:'#b39b72',height:0,priority:17})
    if(width>2.7)path(points,.89,{colour:'#929250',height:.08,priority:18})
  }
}
