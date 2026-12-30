import {heightAt} from '../../src/landscape/terrain.js'

// Mirror skyline() in src/viewer/flight.js while the decoded web instances
// still have their source transforms. Keep one box per instance and make the
// 12 m cell references share it across street and district boundaries.
export function skyline() {
  const cells = new Map(), blocks = []
  let count = 0, entries = 0, block
  function extreme(a,b,x,y,z) {
    return x*(x<0?a.x:b.x)+y*(y<0?a.y:b.y)+z*(z<0?a.z:b.z)
  }
  function capture(mesh) {
    const {rollingStock, levels, level, plant, field} = mesh.userData
    if (!mesh.isInstancedMesh || rollingStock) return
    const end = levels?.findLast(l=>l.range>=800)?.count ?? (plant && mesh.name==='Tree crowns' ? mesh.count : 0)
    if (!end) return
    if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox()
    const {min,max} = mesh.geometry.boundingBox
    return (i,m) => {
      if (i>=end) return
      const x=m[12], z=m[14], ground=heightAt(x,z)
      const top=m[13]+extreme(min,max,m[1],m[5],m[9])+(level?0:ground)
      if (top<ground+.65) return
      const yaw=Math.atan2(m[2],m[0]), c=Math.cos(yaw), s=Math.sin(yaw)
      const ax=c*m[0]+s*m[2], ay=c*m[4]+s*m[6], az=c*m[8]+s*m[10]
      const bx=c*m[2]-s*m[0], by=c*m[6]-s*m[4], bz=c*m[10]-s*m[8]
      const lo=extreme(max,min,ax,ay,az), back=extreme(max,min,bx,by,bz)
      const w=(extreme(min,max,ax,ay,az)-lo)/2, d=(extreme(min,max,bx,by,bz)-back)/2
      const a=x+c*(lo+w)-s*(back+d), b=z+s*(lo+w)+c*(back+d)
      const u=Math.abs(c*w)+Math.abs(s*d)+3, v=Math.abs(s*w)+Math.abs(c*d)+3
      const left=Math.floor((a-u)/12), right=Math.floor((a+u)/12)
      const north=Math.floor((b-v)/12), south=Math.floor((b+v)/12)
      if (count%65536===0) blocks.push(block=new Float32Array(65536*8))
      block.set([top,a,b,c,s,w,d,plant||field?0:1],(count%65536)*8)
      for (let row=north;row<=south;row++) for (let col=left;col<=right;col++) {
        const key=row*65536+col
        if (!cells.has(key)) cells.set(key,[])
        cells.get(key).push(count)
        entries++
      }
      count++
    }
  }
  async function finish(write) {
    if (!count) throw Error('No flight collision data in city')
    const directory=new Int32Array(4+cells.size*2), indices=new Uint32Array(entries)
    directory.set([cells.size,entries,count,0])
    let i=4, offset=0
    for (const key of [...cells.keys()].sort((a,b)=>a-b)) {
      const list=cells.get(key)
      directory[i++]=key
      directory[i++]=offset
      indices.set(list,offset)
      offset+=list.length
    }
    await write('roofs.bin',directory)
    await write('roofs.bin',indices)
    for (const [i,data] of blocks.entries()) {
      await write('roofs.bin',data.subarray(0,(count-i*65536)*8))
    }
    console.log('Flight collisions',count,'boxes in',cells.size,'cells')
  }
  return {capture,finish}
}
