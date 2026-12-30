import * as T from 'three'
import {placed} from '../core/placement.js'
import {reliefColour} from '../architecture/materials.js'
import {nearby} from '../architecture/nearby.js'
import {samples,sweep} from '../architecture/geometry/surfaces.js'
import {carving} from '../architecture/ornament/relief.js'
import {both,pi} from './sheldonianFabric.js'

// August 2024, Street View 9JLRB_l0D-gS68p1VAZgBg. Count from the
// opening light: four rows over eight, five quarries across. The circular
// ventilator cuts the lead net, including the upright on the centre line.
// Colours, thicknesses and iron fittings estimated for c.1905.
const wood=reliefColour('#56352a','wood'),oak=reliefColour('#774431','wood')
const iron=reliefColour('#312f2c','iron'),lead=reliefColour('#756f68','lead')
const brass=reliefColour('#b19255','brass'),putty=reliefColour('#aca387','paint')
const glass=new T.MeshLambertMaterial({color:'#98a9ac',transparent:true,opacity:.33,
  depthWrite:false,side:T.DoubleSide})
glass.forceSinglePass=true
glass.userData.transmit=true
function glazing({vertices,indices}){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const mesh=new T.Mesh(geo,glass)
  mesh.userData.maxRange=380
  return mesh
}
export function pane(f,z,path){
  const {vertices,indices,pose}=nearby(f,'Sheldonian glass',glazing)
  const p=new T.Vector3(),start=vertices.length/3
  for(const [x,y] of path){
    p.set(x,y,z).applyMatrix4(pose).toArray(vertices,vertices.length)
    const j=vertices.length/3-1
    if(j>=start+2)indices.push(start,j-1,j)
  }
}

const bead=[[-.004,-.025],[.027,-.025],[.027,.003],[.022,.008],[.016,.008],[.011,.013],[-.004,.013]]
const came=[[-.008,-.007],[.008,-.007],[.008,.004],[.004,.007],[-.004,.007],[-.008,.004]]
function edging(f,c,path,section,loop=false,range=185){
  sweep(f,c,path,section,{up:[0,0,1],range,loop,closed:true,caps:!loop})
}
const corners=(r,l,h,z)=>[[-r,l,z],[-r,h,z],[r,h,z],[r,l,z]]
export function lights(f,w,low,high,z,n,m,opening=4){
  const a=w/2,b=a-.048,y=high-(high-low)*opening/m
  pane(f,z,corners(a,low,high,z))
  const g=carving(f,{colour:wood,range:380}),bars=g.tint(iron)
  for(const k of both)g.block(k*(a-.024),(low+high)/2,z-.073,.051,high-low,.113,.006)
  for(const v of [low+.022,high-.022])g.block(0,v,z-.073,w,.048,.113,.005)
  if(opening){
    bars.block(0,y,z-.029,w,.047,.071,.004)
    g.tint(putty).block(0,y+.011,z+.04,w-.084,.009,.006)
    for(const k of both){
      bars.block(k*(b-.012),(high+y)/2,z-.037,.024,high-y-.039,.075,.004)
      for(const h of [y+.069,high-.115]){
        bars.block(k*b,h,z+.025,.051,.061,.01,.002)
        bars.tube([[k*b,h-.021,z+.037],[k*b,h+.021,z+.037]],.007,{caps:true})
      }
    }
  }
  for(const [l,h] of opening?[[low+.043,y-.022],[y+.022,high-.043]]:[[low+.043,high-.043]])
    edging(f,putty,corners(b,l,h,z),[[-.003,-.008],[.009,-.006],[.001,.009]],true)
  for(let i=1;i<n;i++){
    const x=(i/n-.5)*(w-.088)
    edging(f,lead,[[x,low+.04,z],[x,high-.04,z]],came)
  }
  for(let i=1;i<m;i++){
    if(i===m-opening)continue
    const h=low+.04+(high-low-.08)*i/m
    edging(f,lead,[[-b,h,z+.001],[b,h,z+.001]],came)
    if(i%4===0){
      bars.block(0,h,z-.021,w,.024,.017,.003)
      for(let j=1;j<n;j+=2)bars.block((j/n-.5)*(w-.088),h,z+.005,.021,.027,.006,.002)
    }
  }
}

// Follow each came as far as the rim. The pieces outside the moving
// circle mustn't continue across the radial work. Keep clear glass behind.
export function lunette(f,r,y,z,roundel=true){
  const arc=samples(48,t=>[r*Math.cos(t*pi),y+r*Math.sin(t*pi),z])
  pane(f,z,arc)
  edging(f,wood,arc,[[-.009,-.077],[.058,-.077],[.058,.034],[.046,.046],[0,.046]],false,380)
  const g=carving(f,{colour:wood,range:380})
  g.block(0,y+.018,z-.067,2*r,.042,.104,.007)
  const R=r-.047,v=R/2+.015,d=roundel?R/2-.008:0
  const net=(vertical,u,start,end,a,b)=>{
    const bar=(l,h)=>{
      if(h-l<.005)return
      edging(f,lead,[l,h].map(t=>vertical?[u,y+t,z]:[t,y+u,z+.001]),came)
    }
    if(!roundel||a===b)bar(start,end)
    else{bar(start,Math.min(end,a));bar(Math.max(start,b),end)}
  }
  const reach=(r,x)=>Math.sqrt(Math.max(0,r*r-x*x))
  for(let j=-6;j<=6;j++){
    const x=j*R/7,t=reach(d,x)
    net(true,x,.03,reach(R,x),v-t,v+t)
  }
  for(let j=1;j<6;j++){
    const h=j*R/6,t=reach(d,h-v),u=reach(R,h)
    net(false,h,-u,u,-t,t)
  }
  if(!roundel)return
  const point=(r,a)=>[r*Math.cos(a),y+v+r*Math.sin(a),z+.009]
  for(const [t,w] of [[1,.052],[.76,.009],[.54,.02],[.155,.008]]){
    const outline=samples(48,u=>point(t*d,2*pi*u),true)
    edging(f,t===1?wood:t===.54?putty:lead,outline,
      [[-w,-w],[w,-w],[w,.84*w],[.78*w,w],[-w,w]],true)
  }
  for(let i=0;i<16;i++){
    const a=i*pi/8
    edging(f,lead,[point((i%2?.54:.155)*d,a),point(d,a)],came)
  }
}

export function grille(f,w,b,t,z){
  const g=carving(f,{colour:iron,range:380})
  g.tint('#242322').block(0,(b+t)/2,z-.134,w,t-b,.041)
  const n=Math.round(w/.126)
  for(let j=0;j<n;j++)g.block(w*((j+.5)/n-.5),(t+b)/2,z-.008,.024,t-b,.029,.004)
  for(let i=0;i<4;i++){
    const y=t-.146-i*.232
    g.block(0,y,z-.013,w,.037,.058,.004)
    for(let k=1;k<n;k+=2)g.oval(w*((k+.5)/n-.5),y,z+.046,.011,.012,.008,6)
  }
}

// A leaf is hinged on its outside corner. On the open pair the diagonal
// lining, return of the stile and iron straps are all seen from the stair.
export function doors(f,w,h,z,{open=false,eye=false,south=false}={}){
  const a=w/2,b=(a-.254)/2
  for(const k of both){
    const leaf=placed(f,k*a,z,open?k*pi*.486:0,0,k*(a/2-.007))
    const g=carving(leaf,{colour:wood,range:380}),edge=g.tint(oak),metal=g.tint(iron)
    g.block(0,h/2,-.1,a-.01,h-.016,.081,.007)
    for(const side of both)edge.block(side*(a/2-.067),h/2,-.032,.117,h-.012,.047,.005)
    const stations=south?[0,.26,.45,.84,1]:eye?[0,.195,.443,.599,.836,1]:[0,.43,1]
    for(let i=1;i<stations.length;i++){
      const low=h*stations[i-1],top=h*stations[i],y=(top+low)/2
      const c=low+(i===1?.116:.073),d=top-.073
      g.block(0,(c+d)/2,-.015,2*b,d-c,.042,.008)
      const frame=corners(b-.028,c+.028,d-.028,.031)
      edging(leaf,oak,frame,bead,true)
      const field=corners(b-.063,c+.063,d-.063,.028)
      edging(leaf,wood,field,[[0,0],[.016,0],[.016,.008],[.011,.012],[0,.01]],true)
      edge.block(0,top-.037,-.016,a-.177,.076,.034,.006)
      if(eye&&i===stations.length-1){
        const eye= samples(24,t=>[.181*Math.cos(t*2*pi),y+.115*Math.sin(t*2*pi)],true)
        g.tint('#26292a').slab(eye,.024,.014)
        edging(leaf,brass,eye.map(([x,v])=>[x,v,.042]),bead,true)
      }
      for(let j=-1;j<=1;j++)metal.oval(j*b*.7,top-.039,.018,.012,.012,.009,6)
    }
    edge.block(0,.058,-.019,a-.016,.105,.047,.005)
    for(let j=-4;j<h/.159;j++){
      const a=j*.159
      const l=Math.max(-b-.108,.026-a),r=Math.min(b+.108,h-.026-a)
      if(r-l>.02)metal.tube([[k*l,a+l,-.101],[k*r,a+r,-.101]],.003,{steps:4})
    }
    for(const y of [.234,h*.56,h-.45]){
      metal.block(0,y,-.121,a-.062,.068,.021,.006)
      metal.block(k*(a/2-.043),y+.076,-.122,.06,.203,.024,.005)
      metal.tube([[k*a/2,y-.03,-.075],[k*a/2,y+.24,-.075]],.028,{steps:10,caps:true})
      for(let j=-2;j<=2;j++)metal.oval(j*a*.165,y,-.125,.012,.012,.009,7)
    }
    const x=-k*(a/2-.092)
    metal.block(x,1.096,.012,.111,.203,.024,.007)
    metal.block(x,1.096,-.161,.137,.25,.061,.005)
    const grip=g.tint(brass)
    for(const z of [.036,-.161]){
      const s=Math.sign(z)
      grip.tube([[x,1.133,z],[x,1.133,z+s*.052]],.024,{steps:10})
      grip.oval(x,1.133,z+s*.059,.042,.043,.036,14)
      grip.oval(x,1.051,z,.012,.012,.005,8)
    }
  }
}
