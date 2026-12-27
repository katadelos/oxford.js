import {indexedSurface} from '../core/indexedSurface.js'
import {BufferGeometry,Float32BufferAttribute,Uint8BufferAttribute,Mesh,MeshLambertMaterial,Color,Matrix4} from 'three'
import {heightAt} from '../landscape/terrain.js'
import {detailRanges} from '../core/placement.js'
import {recordFlag} from './streetProfile.js'
import {distance,mix} from './pavementPlan.js'

const flags=['#b3a892','#baaf99','#afa48f','#b9ab93','#bdb29c']
const kerb='#c6bba4',channel='#887d6e'
// Small closing pieces on a slope are part of the surface. Keep them
// through the touch detail cut, including sub-divided kerbs and gullies.
const stonePaint=new Map([...flags,kerb,channel].map(finish=>[finish,{memberBand:detailRanges.indexOf(185),finish}]))

// A cut stone carries its actual four corners through to the renderer.
// Batch cut stones by street block. Ordinary parallel beds can share the
// workshop's compact unit box even on a slope or with a skewed joint.
export function pavingStones(paving,index){
  const matrix=new Matrix4(),tiles=new Map(),colours=new Map()
  const paint=new MeshLambertMaterial({vertexColors:true})
  function cut(points,tint){
    const [x,,z]=points[0],key=Math.floor(x/72)*65536+Math.floor(z/72)
    let tile=tiles.get(key)
    if(!tile)tiles.set(key,tile={vertices:[],rgb:[],indices:[]})
    const {vertices,rgb,indices}=tile,i=vertices.length/3
    let colour=colours.get(tint)
    if(!colour)colours.set(tint,colour=new Color(tint).toArray().map(x=>Math.round(255*x)))
    // Duplicate the four upper corners for the arris. Averaging the
    // vertical joint into the bed would turn a narrow stone dark, and
    // the touch lighting pass needs actual normals for the snow cover.
    for(const drop of [0,0,.16])for(const [x,y,z] of points){
      vertices.push(x,y-drop,z)
      rgb.push(...colour)
    }
    indices.push(i,i+2,i+1,i,i+3,i+2)
    for(let j=0;j<4;j++){
      const l=i+4+j,r=i+4+(j+1)%4
      indices.push(l,r,r+4,l,r+4,l+4)
    }
  }
  function* finish(){
    for(const [key,{vertices,rgb,indices}] of tiles){
      const geometry=new BufferGeometry()
      geometry.setAttribute('position',new Float32BufferAttribute(vertices,3))
      geometry.setAttribute('color',new Uint8BufferAttribute(rgb,3,true))
      geometry.setIndex(indices)
      indexedSurface(geometry)
      const mesh=new Mesh(geometry,paint)
      mesh.receiveShadow=true
      paving.add(mesh)
      tiles.delete(key)
      yield
    }
  }
  function stone(a,b,c,d,low,high,tint){
    const x=(a[0]+b[0]+c[0]+d[0])*.25,z=(a[1]+b[1]+c[1]+d[1])*.25
    const A=heightAt(...a)+low,B=heightAt(...b)+low,C=heightAt(...c)+high,D=heightAt(...d)+high
    const y=(A+B+C+D)*.25
    if(Math.abs(heightAt(x,z)+(low+high)*.5-y)>.008||Math.abs(A+C-B-D)>.032){
      const l=distance(a,b),w=distance(b,c)
      if(Math.max(l,w)>.18){
        if(l>w){
          const p=mix(a,b,.5),q=mix(d,c,.5)
          stone(a,p,q,d,low,high,tint);stone(p,b,c,q,low,high,tint)
        }else{
          const p=mix(a,d,.5),q=mix(b,c,.5),h=(low+high)/2
          stone(a,b,q,p,low,h,tint);stone(p,q,c,d,h,high,tint)
        }
        return
      }
    }
    if(Math.abs(a[0]+c[0]-b[0]-d[0])>.009||Math.abs(a[1]+c[1]-b[1]-d[1])>.009){
      cut([[a[0],A,a[1]],[b[0],B,b[1]],[c[0],C,c[1]],[d[0],D,d[1]]],tint)
      return
    }
    matrix.set(
      (b[0]+c[0]-a[0]-d[0])/2,0,(d[0]+c[0]-a[0]-b[0])/2,x,
      (B+C-A-D)/2,.16,(D+C-A-B)/2,y-.08,
      (b[1]+c[1]-a[1]-d[1])/2,0,(d[1]+c[1]-a[1]-b[1])/2,z,
      0,0,0,1)
    paving.boxMatrix(matrix,stonePaint.get(tint))
  }

  // The diagnostic survey accepts oriented rectangles. Keep that sampling
  // separate from the exact polygons used for walking and the city archive.
  function survey(a,b,c,d,line,side){
    const span=distance(a,b),u=(b[0]-a[0])/span,v=(b[1]-a[1])/span
    const yaw=Math.atan2(-side*v,side*u)
    const polygon=[a,b,c,d].map(([x,z])=>[(x-a[0])*u+(z-a[1])*v,(z-a[1])*u-(x-a[0])*v])
    const stops=polygon.map(p=>p[0]).sort((x,y)=>x-y)
    for(let j=1;j<stops.length;j++){
      const start=stops[j-1],length=stops[j]-start
      if(length<.001)continue
      let slope=0
      for(let i=0;i<4;i++){
        const [l,p]=polygon[i],[r,q]=polygon[(i+1)%4]
        if((l>start)!==(r>start))slope=Math.max(slope,Math.abs((q-p)/(r-l)))
      }
      const count=Math.ceil(length*Math.min(8,Math.max(1/1.14,slope/.08)))
      for(let i=0;i<count;i++){
        const x=start+length*(i+.5)/count
        let lo=Infinity,hi=-Infinity
        for(let k=0;k<4;k++){
          const [l,p]=polygon[k],[r,q]=polygon[(k+1)%4]
          if((l>x)===(r>x))continue
          const z=p+(x-l)*(q-p)/(r-l)
          lo=Math.min(lo,z);hi=Math.max(hi,z)
        }
        lo=Math.max(.19,lo)
        const z=(lo+hi)/2
        if(hi-lo>.01)recordFlag(a[0]+x*u-z*v,a[1]+x*v+z*u,yaw,length/count,hi-lo,side,line)
      }
    }
  }

  function row(p,q,r,s,width,offset,y,Y,colour,j,joint=true){
    const len=(distance(p,q)+distance(r,s))/2
    if(len<.001)return
    const count=Math.max(1,Math.round(len/width))
    const gap=Math.min(.005/len,.09/count)
    for(let k=0;k<count+offset;k++){
      const i=(k-offset)/count,h=(k+1-offset)/count
      const l=i<=0&&!joint?0:Math.max(0,i)+gap
      const u=h>=1&&!joint?1:Math.min(1,h)-gap
      stone(mix(p,q,l),mix(p,q,u),mix(s,r,u),mix(s,r,l),y,Y,colour??flags[(k*3+j)%flags.length])
    }
  }

  // Keep the kerb and whole courses running past a jamb. Only the last
  // course is cut back to the case or carried into the shop entrance.
  // Levels, course widths and joint positions are construction estimates.
  function course(panels,start,end,side){
    const drop=panels[start].drop,low=drop?.045:.09
    let narrow=Infinity
    for(let i=start;i<end;i++){
      const {left,right}=panels[i]
      narrow=Math.min(narrow,distance(left.edge,left.front),distance(right.edge,right.front))
    }
    const p=side>0?panels[start].left:panels[end-1].right
    const q=side>0?panels[end-1].right:panels[start].left
    const a=p.edge,b=q.edge,span=distance(a,b)
    if(span<.001)return
    const level=w=>drop?.045+.045*Math.min(1,w/Math.max(.5,narrow)):.09+.012*Math.min(3,w)
    const across=({edge,front},w)=>mix(edge,front,Math.min(1,w/Math.max(.0001,distance(edge,front))))
    const A=across(p,.19),B=across(q,.19)
    row(a,b,B,A,1.06,0,low,level(.19),kerb)
    const u=(b[0]-a[0])*.155/span,v=(b[1]-a[1])*.155/span
    if(!drop)row([a[0]+v,a[1]-u],[b[0]+v,b[1]-u],b,a,1.14,0,.007,.014,channel)
    const count=Math.max(1,Math.round((narrow-.19)/.97))
    let bed=.19
    for(let j=0;j<count-1;j++){
      const h=.19+(j+1)/count*(narrow-.19)
      row(across(p,bed),across(q,bed),across(q,h),across(p,h),1.18,
        j%2&&span>1?.5:0,level(bed),level(h),null,j)
      bed=h
    }
    for(let i=start;i<end;i++){
      const {left,right}=panels[i]
      const l=side>0?left:right,r=side>0?right:left
      const {edge:a,front:d}=l,{edge:b,front:c}=r
      const depth=(distance(a,d)+distance(b,c))/2
      if(distance(a,d)<=bed&&distance(b,c)<=bed)continue
      const rows=Math.max(1,Math.round((depth-bed)/.97))
      const from=panels[start].start,to=panels[end-1].end
      const L=across(p,bed),R=across(q,bed)
      const at=t=>mix(L,R,side>0?(t-from)/(to-from):(to-t)/(to-from))
      const U=end===start+1?L:at(side>0?panels[i].start:panels[i].end)
      const V=end===start+1?R:at(side>0?panels[i].end:panels[i].start)
      for(let j=0;j<rows;j++){
        const t=j/rows,h=(j+1)/rows,k=count-1+j
        row(mix(U,d,t),mix(V,c,t),mix(V,c,h),mix(U,d,h),1.18,k%2&&distance(a,b)>1?.5:0,
          level(bed+t*(depth-bed)),level(bed+h*(depth-bed)),null,k,end-start===1)
      }
    }
  }
  function run({bed:panels,walk},line,side){
    if(index)for(const {left,right,drop} of walk){
      const {edge:a,front:d}=side>0?left:right,{edge:b,front:c}=side>0?right:left
      const depth=(distance(a,d)+distance(b,c))/2
      const low=drop?.045:.09,high=drop?.09:.09+.012*Math.min(3,depth)
      const parts=Math.ceil(Math.max(distance(a,b),distance(c,d))/8)
      for(let j=0;j<parts;j++){
        const t=j/parts,h=(j+1)/parts
        index.add(...mix(a,b,t),...mix(a,b,h),...mix(d,c,h),...mix(d,c,t),low,high)
      }
      if(recordFlag)survey(a,b,c,d,line,side)
    }
    for(let start=0;start<panels.length;){
      let end=start+1
      while(end<panels.length){
        const l=panels[end-1],r=panels[end]
        if(l.drop!==r.drop||l.end!==r.start||
            l.left.width<.25||l.right.width<.25||r.left.width<.25||r.right.width<.25)break
        end++
      }
      course(panels,start,end,side)
      start=end
    }
  }
  return {run,finish}
}
