// Sections through the unlit production meshes, including unlabelled neighbours.
// X runs right along the elevation. +Z points out, towards the viewer.
import {Matrix4,Vector3} from 'three'
import {grid} from '/src/survey/southRoads.js'
import {Stamp} from './oxgeometry.js'
import {pieces,metres} from './oxmembers.js'

function drawing(name,axis,cut,u,v,extent,size){
  const [width,height]=size,[x,w]=extent[u],[y,h]=extent[v]
  const pad=Math.min(24,height*.13)
  const scale=Math.min((width-16)/w,(height-pad*2)/h)
  const left=width/2-x*scale,sign=v==='y'?-1:1,top=height/2-y*scale*sign
  const canvas=document.createElement('canvas')
  canvas.width=width
  canvas.height=height
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='#fffdf6'
  ctx.fillRect(0,0,width,height)
  ctx.save()
  ctx.beginPath()
  ctx.rect(0,pad,width,height-2*pad)
  ctx.clip()
  const solids=new Path2D(),panes=new Path2D(),masks=new Path2D()
  const counts={solid:0,glass:0,clearance:0},owners=new Set()
  const tile={name,plane:{axis,metres:metres(cut),axes:[u,v],pixelsPerMetre:metres(scale),segments:counts}}
  // Skip off-sheet members, even when a single batch crosses several buildings.
  function line(a,b,kind,owner){
    const x1=left+a[u]*scale,y1=top+a[v]*scale*sign,x2=left+b[u]*scale,y2=top+b[v]*scale*sign
    if(Math.max(x1,x2)<0||Math.min(x1,x2)>width||Math.max(y1,y2)<pad||Math.min(y1,y2)>height-pad||
       Math.abs(x1-x2)+Math.abs(y1-y2)<1e-5)return
    const path=kind==='glass'?panes:kind==='solid'?solids:masks
    path.moveTo(x1,y1)
    path.lineTo(x2,y2)
    counts[kind]++
    if(owner)owners.add(owner)
  }
  function finish(cached){
    tile.plane.buildings=[...owners].sort()
    if(cached)return
    ctx.strokeStyle='#283b43'
    ctx.lineWidth=1.35
    ctx.stroke(solids)
    ctx.strokeStyle='#018db1'
    ctx.lineWidth=2
    ctx.stroke(panes)
    ctx.strokeStyle='#c35627'
    ctx.lineWidth=1
    ctx.setLineDash([5,3])
    ctx.stroke(masks)
    ctx.restore()
    ctx.font=Math.min(12,pad*.65)+'px monospace'
    ctx.fillStyle='#293c40'
    ctx.fillText(axis+' = '+tile.plane.metres+' m',8,pad*.74,width-16)
    const length=10**Math.floor(Math.log10(width*.35/scale))
    ctx.fillRect(8,height-pad*.45,length*scale,2)
    ctx.fillText(length+' m',14+length*scale,height-pad*.3)
    ctx.textAlign='right'
    if(counts.glass){ctx.fillStyle='#018db1';ctx.fillText('glass',width-8,pad*.74)}
    if(counts.clearance){ctx.fillStyle='#b54a1e';ctx.fillText('walker limit',width-8,height-pad*.3,width*.38)}
    tile.png=canvas.toDataURL().split(',')[1]
  }
  function intersects({min,max}){
    return min[axis]<=cut&&max[axis]>=cut&&
      min[u]<=x+width/(2*scale)&&max[u]>=x-width/(2*scale)&&
      min[v]<=y+(height/2-pad)/scale&&max[v]>=y-(height/2-pad)/scale
  }
  return {axis,cut,tile,line,finish,intersects}
}

export async function sections(units,model,face,req,names){
  let part=[...face.parts,...(face.openings??[])].find(p=>p.id===req.part)
  if(req.part&&!part){
    part=model.parts.find(p=>p.id===req.part)
    if(!part)throw Error('Unknown part '+req.part+' on '+face.id)
    face=model
  }
  const [a,b]=face.origin
  const inverse=new Matrix4().makeRotationY(face.yaw).setPosition(a,face.datum,b).invert()
  const w=part?.width??face.width,h=part?.height??((face.top??model.eaves)-(face.base??0))
  if(!(w>0&&h>0))throw Error('Section needs positive width and height')
  const x=part?.x??0,y=part?.y??((face.base??0)+h/2)
  const z=part?.z??(part?(part.projection??0)/2:-model.depth/2)
  const depth=part?Math.max(Math.abs(part.depth??0),part.projection??0,.8):model.depth
  const extent={x:[x,1.24*w+.25],y:[y,1.35*h+.25],z:[z,Math.max(1.24*depth+.7,2*Math.abs(z)+1.2)]}
  const planes={section:['y',req.cutY??y,'x','z'],vertical:['x',x+(req.cutX??0),'z','y'],
    transverse:['z',req.cutZ??z,'x','y']}
  const sheets=names.map(name=>drawing(name,...planes[name],extent,req.size))
  const hash=new Stamp()
  hash.value([req.style,req.size,extent,inverse.elements,units.map(u=>[u.geometry.key,u.blocks,u.worldBlocks])])
  await Promise.all(sheets.map(async sheet=>{
    const key=new Stamp()
    key.value([hash.key(),sheet.axis,sheet.cut])
    sheet.tile.key=key.key()
    // Pixel cache hits still need the intersection counts for the response.
    sheet.cached=await (await fetch('/cached?key='+sheet.tile.key)).json()
  }))
  const points=[new Vector3(),new Vector3(),new Vector3()],p=new Vector3(),q=new Vector3()
  for(const {bounds,start,end,point,glass,label} of pieces(units,{drape:true})){
    bounds.applyMatrix4(inverse)
    const hits=sheets.filter(s=>s.intersects(bounds))
    if(!hits.length)continue
    for(let j=start;j+2<end;j+=3){
      for(let i=0;i<3;i++)point(j+i,points[i]).applyMatrix4(inverse)
      for(const {axis,cut,line} of hits){
        // A half-open plane cuts shared vertices once. Coplanar triangles
        // contribute no diagonals to the section.
        let first=true
        for(let i=0;i<3;i++){
          const a=points[i],b=points[(i+1)%3]
          if((a[axis]>cut)===(b[axis]>cut))continue
          const hit=first?p:q
          hit.lerpVectors(a,b,(cut-a[axis])/(b[axis]-a[axis]))
          if(!first)line(p,q,glass?'glass':'solid',label.building)
          first=false
        }
      }
    }
  }
  const plan=sheets.find(s=>s.axis==='y')
  if(plan)for(const unit of units)for(const blocks of [unit.blocks,unit.worldBlocks]){
    for(const [x,z,w,d,c=1,s=0] of blocks){
      const corners=[[-w,-d],[w,-d],[w,d],[-w,d]].map(([u,v])=>{
        let a=x+c*u+s*v,b=z-s*u+c*v
        if(blocks===unit.worldBlocks)[a,b]=grid(a,b)
        return new Vector3(a,0,b).applyMatrix4(inverse)
      })
      corners.forEach((p,i)=>plan.line(p,corners[(i+1)%4],'clearance'))
    }
  }
  for(const sheet of sheets)sheet.finish(sheet.cached)
  return sheets.map(s=>s.tile)
}
