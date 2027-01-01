import {retain} from '../core/placement.js'
import {material} from './materials.js'
import {groundLevel} from './range.js'
import {eavesGutter,fallPipe} from './roofs/eavesIron.js'

const iron=material('iron','#393738')
const screws=material('iron','#715e47')
const oak=material('wood','#67493a')

// The shop cases have their own edge gutter. Stop at the roof of the
// case, or carry the discharge down to the actual paving in open courts.
export function castEaves(f,x,y,w=f.w,base=groundLevel(f,x),u=0,z=.182){
  eavesGutter(f,w,y,z,u)
  fallPipe(f,x,y,base,z)
}

// At the projecting heads of commercial lights the band returns up
// behind the bed, leaving a dry slit between the drip and the masonry.
export function drip(f,x,y,z,w,c){
  for(const [h,out,b] of [[0,.051,.048],[.032,.069,.016],[.054,.074,.028],[.078,.089,.02]])
    f.box(x,y+h,z+out/2-.006,w+out*1.7,b,out+.012,c)
  f.box(x,y-.029,z+.043,w+.081,.011,.012,c)
}

// Pilaster caps facing a line of iron-framed shop windows. The pediment
// is above the blind box. A stopped flute terminates shy of each bed.
export function shopPier(host,x,tint){
  const f=retain(host,'console'),paint=material('paint',tint)
  const dark=material('paint','#342c23')
  for(const k of [-1,0,1]){
    const u=x+k*.054
    f.box(u,1.616,.682,.024,1.976,.011,dark)
    for(const h of [.628,2.604])f.ball(u,h,.682,.012,.014,.006,dark)
    f.box(u+.013,1.616,.688,.006,1.977,.007,paint)
  }
  for(const y of [.504,2.692,2.84,3.018,3.443,3.521])
    f.box(x,y,.761,.279,.022,.178,paint)
  f.box(x,3.234,.776,.248,.426,.062,paint)
  f.box(x,3.247,.811,.203,.256,.014,dark)
  for(let j=0;j<8;j++){
    const a=j*Math.PI/4
    f.ball(x+.058*Math.cos(a),3.247+.058*Math.sin(a),.821,.03,.03,.019,paint)
  }
  f.cyl(x,3.247,.832,.036,.044,.049,screws,20,0,Math.PI/2)
  f.gable(x,3.712,.772,.228,.237,.446,paint,Math.PI/2)
  for(const k of [-1,1])
    f.beam(x+k*.237,3.721,.909,x,3.966,.909,.047,paint)
}

// Sockets at the hanging stile, flat straps let into the ledges. May
// also dress an existing boarded gate without adding a second leaf.
export function strapPair(host,x,y,z,width,height){
  const f=retain(host,'strap-hinges')
  for(const k of [-1,1])for(const t of [-1,1]){
    const u=x+k*(width/2-.066),v=y+t*(height/2-.247),r=width*.32
    f.box(u-k*r/2,v,z,r,.073,.019,iron)
    f.ball(u-k*r,v,z,.057,.064,.014,iron)
    f.box(u+k*.029,v-.104,z-.013,.081,.236,.041,iron)
    f.cyl(u,v,z+.022,.025,.025,.155,iron,12)
    for(const n of [.07,.48,.89])f.cyl(u-k*r*n,v,z+.015,.011,.015,.013,screws,6,0,Math.PI/2)
    for(const dy of [-.187,-.104])f.cyl(u+k*.045,v+dy,z+.012,.01,.013,.018,screws,6,0,Math.PI/2)
  }
  f.box(x,y,z+.023,width*.18,.028,.044,iron)
  for(const k of [-1,1]){
    const u=x+k*width*.061
    f.box(u,y,z+.033,.041,.102,.036,iron)
    for(const dy of [-.039,.039])f.cyl(u,y+dy,z+.056,.007,.009,.013,screws,6,0,Math.PI/2)
  }
}


// A bill pasted over an older one. Keep the mass and leading of the
// printed matter where a plate does not resolve individual words. The
// printer's rules and silhouettes are deliberate guesses, not readings.
export function pastedBill(host,x,y,z,w,h,style){
  const f=retain(host,'pasted-sheets')
  const [paper,ink,accent]=[
    ['#e1d5b8','#402f23','#8e392e'],['#734636','#f2e3b8','#c9985d'],
    ['#c1aa75','#65402e','#863725'],['#3b4847','#f4e5c1','#ba9250'],
    ['#dccbad','#353638','#994233']
  ][style]
  const rw=Math.min(w,h)*.012
  f.box(x+w*.011,y-.026,z,w,h,.004,'#a19078')
  f.box(x,y,z+.004,w,h,.004,paper)
  for(const k of [-1,1]){
    f.box(x+k*w*.47,y,z+.007,rw,h*.934,.002,ink)
    f.box(x,y+k*h*.461,z+.007,w*.941,rw,.002,ink)
  }
  function line(v,span,high,colour,n){
    const step=span*w/n
    for(let i=0;i<n;i++){
      const u=x+step*(i+.5-n/2)
      f.box(u,y+h*v,z+.008,step*(i%5===3?.41:.742),high*h,.002,colour)
    }
  }
  line(.369,.832,.106,ink,style===2?8:13)
  line(.269,.542,.041,accent,16)
  if(style===0||style===3){
    for(let i=0;i<4;i++){
      line(.159-i*.118,i===2?.524:.782,.059,i===1?accent:ink,i===1?6:16)
      f.box(x,y+h*(.112-i*.118),z+.007,w*.722,.007,.002,ink)
    }
  }else{
    // Two-colour roundel on a field of paper, with a narrow margin.
    const r=Math.min(w*.376,h*.233)
    for(const [i,c] of [accent,ink,paper].entries())
      f.cyl(x,y-.018*h,z+.008+i*.002,r*(1-i*.073),r*(1-i*.073),.002,c,36,0,Math.PI/2)
    if(style===1){
      f.ball(x,y+h*.021,z+.014,r*.282,r*.453,.006,ink)
      f.ball(x,y-.619*r,z+.014,r*.584,r*.207,.005,ink)
    }else{
      f.box(x,y,z+.015,1.342*r,.229*r,.003,ink,0,.087)
      for(const k of [-1,1])f.box(x,y+k*.327*r,z+.015,.817*r,.044*r,.003,accent)
    }
  }
  line(-.321,.776,.056,ink,14)
  line(-.399,.67,.029,accent,19)
}

export function billFrame(host,x,y,z,w,h,style){
  const f=retain(host,'bill-frame')
  f.box(x,y,z,w,h,.083,oak)
  for(const k of [-1,1]){
    f.box(x+k*(w/2-.034),y,z+.051,.067,h,.051,iron)
    f.box(x,y+k*(h/2-.043),z+.058,w-.128,.083,.066,iron)
    for(const t of [-1,1])f.cyl(x+k*(w/2-.034),y+t*(h/2-.066),z+.082,.008,.01,.014,screws,8,0,Math.PI/2)
  }
  pastedBill(host,x,y,z+.044,w-.159,h-.187,style)
}

// The broad loft door sits back from the edge of a short loading
// platform. A bracket under each outer board leaves the entry clear.
export function loadingStage(host,x,y,width,depth){
  const f=retain(host,'loading-stage',380)
  const n=Math.ceil(width/.153),step=width/n
  for(let i=0;i<n;i++){
    const u=x+step*(i+.5-n/2)
    f.box(u,y-.033,depth/2,step-.004,.066,depth,oak)
    for(const z of [.086,depth-.086])
      f.cyl(u,y-.001,z,.009,.009,.005,screws,8)
  }
  for(const z of [.086,depth-.086])
    f.box(x,y-.139,z,width+.062,.148,.138,oak)
  f.box(x,y-.043,depth+.012,width+.044,.082,.028,iron)
  for(const k of [-1,1]){
    const u=x+k*(width/2-.173)
    f.box(u,y-.497,.052,.128,.789,.113,oak)
    f.beam(u,y-.841,.073,u,y-.166,depth-.095,.117,oak)
    f.box(u,y-.282,depth/2,.137,.147,depth+.02,oak)
    for(const dy of [.069,.267,.795])
      f.cyl(u,y-dy,dy>.4?.131:depth+.02,.021,.022,.046,iron,6,0,Math.PI/2)
  }
}
