import {indexedSurface} from '../../core/indexedSurface.js'
import * as T from 'three'
import {addAtLevel} from '../../core/site.js'
import {mitres} from '../../survey/streetProfile.js'
import {world} from '../../survey/southRoads.js'
import {heightAt} from '../terrain.js'
import {path,oval} from '../cover.js'
import {recordWalk} from './groundRegion.js'

const earth=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
const trodden={colour:'#a28c68',height:0,priority:17}
const shoulder={colour:'#88884c',height:.078,priority:16}

// OS Crawley SP3311–3411, 1904. The dotted B.R. beside 119 has a
// continuous worn tread. Only the broad cart approach at 186 gets two
// wheel hollows. Widths and the section of displaced earth are inferred.
export function farmTrack(points,width){
  const cart=width>2.7
  path(points,width+.91,shoulder)
  path(points,width,trodden,cart?'cart':'track')
  if(!cart)return
  path(points,width*.27,{colour:'#818349',height:.059,priority:18})
  ruts(points,width)
}

// Splay the approaches on both sides. Stop short of the hanging posts.
// The visible scuff, the cut into the turf and the crop clearance share
// the same opening, including where the boundary changes direction.
export function gateWear({from:[a,b],to:[x,z]},paths=[]){
  const length=Math.hypot(x-a,z-b)
  if(length<.75)return
  const u=(x-a)/length,v=(z-b)/length,A=(a+x)/2,B=(b+z)/2
  const r=Math.min(1.95,length*.46),yaw=Math.atan2(v,u)
  oval(A,B,r+.24,2.82,yaw,shoulder)
  oval(A,B,r,1.92,yaw,{colour:'#8a7958',height:0,priority:19})
  oval(A+.22*v,B-.22*u,r*.84,.82,yaw,{colour:'#766247',height:0,priority:19})
  recordWalk([[a,b],[x,z]],Math.min(3.4,2*r),'gate')
  // At a skew crossing the track, not the normal to the gate, owns
  // the wheel line. Do not add cart marks across a mapped footpath.
  if(length<2.8)return
  for(const {points,width} of paths)for(let i=1;i<points.length;i++){
    const [e,f]=points[i-1],dx=points[i][0]-e,dz=points[i][1]-f
    const t=Math.max(0,Math.min(1,((A-e)*dx+(B-f)*dz)/(dx*dx+dz*dz||1)))
    if(Math.hypot(e+t*dx-A,f+t*dz-B)<width/2+r)return
  }
  ruts([[A-2.55*v,B+2.55*u],[A+2.55*v,B-2.55*u]],Math.min(3.2,length-.24))
}

// A shallow trough between two crushed lips, merging into the existing
// ground at both ends. Keep the invert at grade so the terrain cannot
// cut through the sides. No change to the walking surface or collision.
function ruts(points,width){
  const normals=mitres(points),vertices=[],colors=[],indices=[]
  const section=[[-.182,-.026,.92],[-.114,.029,.94],[-.055,.009,.66],[.046,.008,.61],[.094,.021,.9],[.17,-.023,.88]]
  const stride=section.length*2
  let distance=0,total=0
  for(let i=1;i<points.length;i++)total+=Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1])
  const spacing=total<6?.31:1.14
  for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],[x,z]=points[i],length=Math.hypot(x-a,z-b)
    const n=Math.ceil(length/spacing)
    for(let j=i===1?0:1;j<=n;j++){
      const t=j/n,A=a+t*(x-a),B=b+t*(z-b),s=distance+t*length
      const [u,v]=normals[i-1].map((m,k)=>m+t*(normals[i][k]-m))
      const drift=.039*Math.sin(A*.47+B*.21)+.05*Math.cos(B*.58)
      for(const sign of [-1,1]){
        // A cart crosses the same soft patches with both wheels.
        // One shoulder can still break down before the other.
        const soft=.74+.29*Math.sin(A*.91+B*.57)+.19*Math.cos(s*2.8+sign)
        const end=Math.min(1,s/(1.74+sign*.41),(total-s)/(1.92-sign*.34))
        const cut=end*Math.max(.12,soft)
        // Even in high sun the damp earth beside the gate is darker
        // than the open, drying track. Break the raised rim into it.
        const stain=(total<6?.66:.91)*(1.12-.22*cut+.093*Math.sin(A*1.6-B*2.07+sign))
        for(const [d,h,light] of section){
          const offset=sign*width*.26+drift+d*(end*(.35+.16*Math.sin(s*2+sign))+.77*cut)
          const e=A+u*offset,f=B+v*offset,k=vertices.length/3
          const rise=h*cut-.009*(1-cut)-.045*(1-end)**2+.004*end*Math.sin(9*A+6*B+d*25)
          vertices.push(e,heightAt(...world(e,f))+rise,f)
          colors.push(.337*light*stain,.244*light*stain,.143*light*stain)
          if(k>=stride&&k%section.length)indices.push(k-stride-1,k-1,k,k-stride-1,k,k-stride)
        }
      }
    }
    distance+=length
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.setIndex(indices)
  indexedSurface(geo)
  const soil=new T.Mesh(geo,earth)
  soil.receiveShadow=true
  addAtLevel(soil)
}
