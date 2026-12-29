import * as T from 'three'
import {profile} from '../engine/profile.js'
import {groundRange} from '../landscape/terrain.js'

function planRadius(bounds){
  // Wall occlusion works in plan, testing the vertical interval separately.
  // The height of a run of windows must not widen it across an alley.
  const dx=bounds.max.x-bounds.min.x,dz=bounds.max.z-bounds.min.z
  return .5*Math.sqrt(dx*dx+dz*dz)
}
function span(first,end,bounds,sphere=bounds.getBoundingSphere(new T.Sphere())){
  sphere.planRadius=planRadius(bounds)
  return {
    first,end,sphere,low:bounds.min.y,high:bounds.max.y,block:null,stop:0,
    frame:0,offset:-1,poses:null,colours:null,fixture:null
  }
}

const matrix=new T.Matrix4(),identity=new T.Matrix4(),point=new T.Vector3()
const bounds=new T.Box3(),blockBounds=new T.Box3(),center=new T.Vector3(),half=new T.Vector3()
export function profiled({type}){
  return type==='WindowFrame'||type==='WindowSill'
}
export function wallFitting(shape){
  return profiled(shape)||shape.type==='WindowGlass'||shape.type==='Spandrel'||shape.type==='Doorcase'
}

// A run has at most 32 instances. Store its length, the six instances
// defining its box and the one defining its backing plane. Referencing
// the source columns preserves the exact culling thresholds without
// shipping a second set of coordinates.
const stride=8
export function compileRuns(mesh,clusters){
  const {level,levels,field,plant}=mesh.userData
  const shape=mesh.geometry
  if(!level||!levels||field||plant||
    shape.type!=='BoxGeometry'&&!wallFitting(shape))return
  const records=new Uint8Array(mesh.count*stride),parts=[]
  const written=extendRuns(mesh,parts,shape,mesh.count,records,clusters)
  return records.subarray(0,written)
}

// Project one row of the survey frame onto a packed xyz column. Evaluate
// in the same order as Matrix4.premultiply, including the offset of an
// asymmetric shape, without reconstructing each instance's full matrix.
function project(w,row,m,i){
  return w[row]*m[i]+w[row+4]*m[i+1]+w[row+8]*m[i+2]
}
function edge(w,row,m,i,sign,centred){
  const x=project(w,row,m,i),y=project(w,row,m,i+3),z=project(w,row,m,i+6)
  const t=project(w,row,m,i+9)+w[row+12]
  const p=centred?t:x*center.x+y*center.y+z*center.z+t
  return sign?p+sign*(half.x*Math.abs(x)+half.y*Math.abs(y)+half.z*Math.abs(z)):p
}

function measure(geometry){
  if(!geometry.boundingBox)geometry.computeBoundingBox()
  geometry.boundingBox.getCenter(center)
  geometry.boundingBox.getSize(half).multiplyScalar(.5)
  return center.lengthSq()===0
}
const facingPlane={nx:0,nz:0,plane:0}
function readBounds(mesh,k,first,centred,front){
  const {staticRuns}=mesh
  const data=mesh.instanceMatrix.array,w=mesh.matrixWorld.elements
  const single=staticRuns[k]===1
  if(single){
    // For a single window both extremes and the backing plane come
    // from one pose. Project each axis once and reuse the centre.
    const i=12*first
    for(let row=0;row<3;row++){
      const x=project(w,row,data,i),y=project(w,row,data,i+3),z=project(w,row,data,i+6)
      const t=project(w,row,data,i+9)+w[row+12]
      const p=centred?t:x*center.x+y*center.y+z*center.z+t
      const r=half.x*Math.abs(x)+half.y*Math.abs(y)+half.z*Math.abs(z)
      bounds.min.setComponent(row,p-r)
      bounds.max.setComponent(row,p+r)
      point.setComponent(row,p)
    }
  }else{
    bounds.min.set(
      edge(w,0,data,12*(first+staticRuns[k+1]),-1,centred),
      edge(w,1,data,12*(first+staticRuns[k+2]),-1,centred),
      edge(w,2,data,12*(first+staticRuns[k+3]),-1,centred))
    bounds.max.set(
      edge(w,0,data,12*(first+staticRuns[k+4]),1,centred),
      edge(w,1,data,12*(first+staticRuns[k+5]),1,centred),
      edge(w,2,data,12*(first+staticRuns[k+6]),1,centred))
  }
  if(front){
    const c=12*first+6,p=12*(first+staticRuns[k+7])
    const x=project(w,0,data,c),z=project(w,2,data,c),length=Math.hypot(x,z)
    const nx=x/length,nz=z/length
    facingPlane.nx=nx
    facingPlane.nz=nz
    facingPlane.plane=single?point.x*nx+point.z*nz:
      edge(w,0,data,p,0,centred)*nx+edge(w,2,data,p,0,centred)*nz
  }
  return first+staticRuns[k]
}

// Every detail band ends a block. Extend the index only as a closer
// view needs the next band, leaving unseen fittings in their packed form.
export function extendRuns(mesh,parts,geometry,limit=mesh.count,records,clusters){
  const {instanceMatrix,staticRuns}=mesh
  const centred=measure(geometry)
  // A single profiled frame can cost more than a dozen boxes. Break at
  // gaps between frontages and keep the coarse index over eight runs.
  // A window has an opaque backing. Co-planar runs can reject the
  // opposite elevation even when its wall is too narrow for occlusion.
  const front=wallFitting(geometry)
  const fitting=front||geometry.type==='DoorLeaf'
  // A shop window is often a whole run by itself. Don't carry the
  // other side of a narrow street through the same visibility test.
  const close=(records||profile.compact)&&mesh.userData.level
  const size=geometry.type==='ExtrudeGeometry'?4:fitting?8:close?16:32
  const gap=close?2:4
  // Most shapes are centred and already in world space. Read their
  // compact affine columns directly, including the translation.
  const direct=mesh.matrixWorld.equals(identity)&&centred
  const m=direct?instanceMatrix.array:matrix.elements
  const column=direct?instanceMatrix.itemSize/4:4
  let written=0,clusterStart=0
  let blockStart=parts.length,first=parts.at(-1)?.end??0
  blockBounds.makeEmpty()
  for(const {count,range} of mesh.userData.levels){
    if(count>limit)break
    while(first<count){
      const k=records?written:parts.length*stride
      let end=first,nx,nz,plane
      if(staticRuns){
        end=readBounds(mesh,k,first,centred,front)
        if(front)({nx,nz,plane}=facingPlane)
      }else bounds.makeEmpty()
      for(;!staticRuns&&end<Math.min(first+size,count);end++){
        const a=direct?end*instanceMatrix.itemSize:0,b=a+column,c=b+column
        if(direct)point.fromArray(m,c+column)
        else{
          mesh.getMatrixAt(end,matrix)
          matrix.premultiply(mesh.matrixWorld)
          point.copy(center).applyMatrix4(matrix)
        }
        const {x,y,z}=point
        // Even a pair of adjacent entries in the colour stream can be
        // on opposite sides of the street, or in separate buildings.
        if(end>first&&(x<bounds.min.x-gap||x>bounds.max.x+gap||
          y<bounds.min.y-gap||y>bounds.max.y+gap||z<bounds.min.z-gap||z>bounds.max.z+gap))break
        if(front){
          const length=Math.hypot(m[c],m[c+2])
          const dx=m[c]/length,dz=m[c+2]/length
          if(first===end){
            nx=dx;nz=dz
            plane=x*dx+z*dz
          }else{
            if(Math.abs(dx-nx)+Math.abs(dz-nz)>.0001)break
            const distance=x*nx+z*nz
            if(records&&distance<plane)records[k+7]=end-first
            plane=Math.min(plane,distance)
          }
        }
        const w=half.x*Math.abs(m[a])+half.y*Math.abs(m[b])+half.z*Math.abs(m[c])
        const h=half.x*Math.abs(m[a+1])+half.y*Math.abs(m[b+1])+half.z*Math.abs(m[c+1])
        const d=half.x*Math.abs(m[a+2])+half.y*Math.abs(m[b+2])+half.z*Math.abs(m[c+2])
        if(records){
          if(x-w<bounds.min.x)records[k+1]=end-first
          if(y-h<bounds.min.y)records[k+2]=end-first
          if(z-d<bounds.min.z)records[k+3]=end-first
          if(x+w>bounds.max.x)records[k+4]=end-first
          if(y+h>bounds.max.y)records[k+5]=end-first
          if(z+d>bounds.max.z)records[k+6]=end-first
        }
        bounds.expandByPoint(point.set(x-w,y-h,z-d))
        bounds.expandByPoint(point.set(x+w,y+h,z+d))
      }
      if(records){
        // One conservative parent per group of nearby runs, never spanning
        // a detail cutoff. The packed leaves remain available for street views.
        if(clusters){
          blockBounds.union(bounds)
          if(end===count||end-clusterStart>=48){
            blockBounds.getCenter(point)
            const r=point.distanceTo(blockBounds.max)+.01
            clusters.push(point.x,point.y,point.z,r,clusterStart,end-clusterStart,range)
            blockBounds.makeEmpty()
            clusterStart=end
          }
        }
        records[k]=end-first
        written+=stride
        first=end
        continue
      }
      const sphere=bounds.getBoundingSphere(new T.Sphere())
      if(!mesh.userData.level){
        const [base,top]=groundRange(sphere)
        bounds.min.y+=base
        bounds.max.y+=top
        bounds.getBoundingSphere(sphere)
      }
      const part=span(first,end,bounds,sphere)
      part.range=range
      if(front){
        part.nx=nx;part.nz=nz
        part.plane=plane-.24
      }
      parts.push(part)
      // Nearby fittings usually become visible together. A coarse bound
      // lets us skip whole stretches of a street behind a wall.
      blockBounds.union(bounds)
      if(parts.length-blockStart===8||end===count){
        const start=parts[blockStart]
        if(parts.length-blockStart>=4){
          start.block=span(start.first,end,blockBounds)
          start.block.stop=parts.length
        }
        blockBounds.makeEmpty()
        blockStart=parts.length
      }
      first=end
    }
  }
  return written
}

// Street and flight share the first ten fields of each visibility row.
// A negative range heads a block and gives its run count. Attribute
// streams keep their last draw location in the final three fields,
// after the facing plane if a fitting has one.
const probe=new T.Sphere()
function writeRow(rows,i,box,end,range){
  box.getBoundingSphere(probe)
  const {center,radius}=probe
  rows[i]=center.x;rows[i+1]=center.y;rows[i+2]=center.z
  rows[i+3]=radius;rows[i+4]=end;rows[i+5]=range
  rows[i+6]=box.min.y;rows[i+7]=box.max.y;rows[i+8]=planRadius(box)
}
export function prepareCompiledRuns(item,limit){
  const {mesh,shape}=item
  const {staticRuns}=mesh
  // Each header covers four to eight runs. Extend the index only
  // through the last requested detail band.
  const n=staticRuns.length/stride,columns=item.stream.rigid?10:wallFitting(shape)?16:13
  const cache=item.compiledRuns??={columns,rows:new Float64Array(columns*(n+(n>>2))),run:0,offset:0,end:0}
  const {rows}=cache
  const centred=measure(shape)
  let {run,offset,end}=cache
  for(const {count,range} of item.levels){
    if(count>limit)break
    while(end<count){
      let stop=run
      for(let i=end;i<count&&stop<run+8;stop++)i+=staticRuns[stop*stride]
      const size=stop-run,header=offset
      if(size>=4){
        blockBounds.makeEmpty()
        offset+=columns
      }
      for(;run<stop;run++){
        end=readBounds(mesh,run*stride,end,centred,columns===16)
        if(columns===16){
          rows[offset+10]=facingPlane.nx
          rows[offset+11]=facingPlane.nz
          rows[offset+12]=facingPlane.plane-.24
        }
        writeRow(rows,offset,bounds,end,range)
        offset+=columns
        if(size>=4)blockBounds.union(bounds)
      }
      if(size>=4)writeRow(rows,header,blockBounds,end,-size)
    }
  }
  cache.run=run
  cache.offset=offset
  cache.end=end
  return cache
}

function hidden(walls,eye,rows,i){
  probe.planRadius=rows[i+8]
  probe.horizon=rows[i+9]
  const result=walls.hidden(eye,probe,rows[i+6],rows[i+7])
  rows[i+9]=probe.horizon
  return result
}

// Fold adjacent selected runs into one transfer. Short spans are
// cheaper to copy directly than to wrap in temporary array views.
function copySpan(source,target,first,last,dst,fitting){
  const m=source.instanceMatrix.array,c=source.instanceColor.array
  const f=source.geometry.attributes.fixture?.array
  const matrices=target.instanceMatrix.array,colours=target.instanceColor.array
  const lamps=target.geometry.attributes.fixture?.array
  const full=!first&&last===source.instanceMatrix.count
  if(last-first<=8||fitting&&!full){
    for(let i=first*12,j=dst*12;i<last*12;i+=4,j+=4){
      matrices[j]=m[i];matrices[j+1]=m[i+1];matrices[j+2]=m[i+2];matrices[j+3]=m[i+3]
    }
    for(let i=first*3,j=dst*3;i<last*3;i+=3,j+=3){
      colours[j]=c[i];colours[j+1]=c[i+1];colours[j+2]=c[i+2]
    }
    if(f)for(let i=first,j=dst;i<last;i++,j++)lamps[j]=f[i]
  }else{
    matrices.set(full?m:m.subarray(first*12,last*12),dst*12)
    colours.set(full?c:c.subarray(first*3,last*3),dst*3)
    if(f)lamps.set(full?f:f.subarray(first,last),dst)
  }
  const grid=target.geometry.attributes.paneGrid
  if(grid){
    const {lights,rows}=source.geometry.userData.joinery
    for(let i=dst*2;i<(dst+last-first)*2;i+=2){grid.array[i]=lights;grid.array[i+1]=rows*.5}
  }
}

export function appendCompiledRuns(item,stream,view,eye,margin,scale,nearest,clipSphere,walls,frame){
  const {mesh,edges}=item
  const {count,staticOffset}=mesh
  const {rows,columns}=item.compiledRuns?.end>=count?item.compiledRuns:prepareCompiledRuns(item,count)
  const ids=stream?.ids?.array,facing=columns===16&&margin!==undefined
  let dst=stream?.mesh.count,dirty=stream?.dirty,end=stream?.end
  let mask=edges,stop=0,previous=0
  let from=-1,to=-1,offset
  for(let i=0;previous<count;){
    if(i===stop)mask=edges
    const first=previous,row=i
    const x=rows[i],y=rows[i+1],z=rows[i+2],radius=rows[i+3],last=rows[i+4],range=rows[i+5]
    i+=columns
    previous=last
    if(range<0){
      stop=i-columns*range
      if(edges||walls){
        probe.center.set(x,y,z);probe.radius=radius
        mask=clipSphere(view,probe,edges)
        if(mask<0||walls&&hidden(walls,eye,rows,row)){i=stop;continue}
      }
      // A child centre and its radius are each within the block radius.
      // Include the full motion margin before rejecting the whole block.
      const distance=rows[i+5]<=380?rows[i+5]/scale:Infinity
      const d=distance===Infinity?0:(eye.x-x)**2+(eye.y-y)**2+(eye.z-z)**2
      if(d>(distance+2*radius+(margin||0))**2){i=stop;continue}
      if(facing||walls||mask||distance<radius||d>(distance-radius)**2){previous=first;continue}
      i=stop
    }else{
      if(range<=380){
        const reach=range/scale+radius,d=(eye.x-x)**2+(eye.y-y)**2+(eye.z-z)**2
        if(d>reach*reach){
          if(!margin||d>(reach+margin)**2)continue
          probe.center.set(x,y,z);probe.radius=radius
          if(nearest(eye,probe)*scale>range)continue
        }
      }
      if(facing&&rows[row+10]*eye.x+rows[row+11]*eye.z<rows[row+12]-margin)continue
      if(mask||walls){
        probe.center.set(x,y,z);probe.radius=radius
        if(mask&&clipSphere(view,probe,mask)<0||walls&&hidden(walls,eye,rows,row))continue
      }
    }
    if(!stream){
      mesh.visible=true
      return
    }
    if(!ids){
      const slot=row+columns-3
      const same=rows[slot]===frame-1&&rows[slot+1]===dst&&rows[slot+2]===stream.mesh.id
      rows[slot]=frame
      if(!same){
        rows[slot+1]=dst
        rows[slot+2]=stream.mesh.id
        if(to!==first){
          if(from!==-1)copySpan(mesh,stream.mesh,from,to,offset,columns===16)
          from=first;offset=dst
        }
        to=last
        if(dst<dirty)dirty=dst
        end=dst+last-first
      }
      dst+=last-first
      continue
    }
    // A change in an earlier street can shift every following span.
    // Compare the resident IDs directly before marking the upload range.
    for(let j=first;j<last;j++,dst++){
      const id=stream.features?stream.features[staticOffset+j]:staticOffset+j
      if(ids[dst]===id)continue
      ids[dst]=id
      if(dst<dirty)dirty=dst
      end=dst+1
    }
  }
  if(!stream)return
  if(from!==-1)copySpan(mesh,stream.mesh,from,to,offset,columns===16)
  stream.mesh.count=dst
  stream.dirty=dirty
  stream.end=end
}
