import {stoneBridge} from '../../architecture/stoneBridge.js'
import {material} from '../../architecture/materials.js'
import {face,pi,sides} from '../../architecture/range.js'

const wall=material('ashlar','#b9a88b'),dress=['#cabb9e','#d3c2a5','#c2b295','#cebd9f']

function cutwater(f,x,k,water){
  const foot=face(f,x,k*5.63,pi/4)
  foot.box(0,water-.44,0,.89,1.68,.89,wall)
  foot.box(0,water+.45,0,.98,.14,.98,dress[0])
  foot.cyl(0,water+.79,0,.027,.677,.55,dress[2],4,0,0,pi/4)
}

// Short splayed returns die into the bank. The downstream corner
// on the north side is occupied by Bridge House instead.
function wing(f,j,k,top,water){
  const r=face(f,10.77*j,5.59*k,-k*pi/2+j*k*.26)
  for(let i=0;i<3;i++){
    const h=top-.29*i,base=water-1.94
    r.box(i+.5,(base+h)/2,0,1,h-base,.73,wall)
    r.box(i+.5,h+.06,0,1.055,.148,.86,dress[i])
  }
}

// The downstream pier continues to the end wall of Bridge House.
// Carry the flagstones across the narrow gap on stone lintels,
// leaving the side arch open into the mill's river frontage.
function houseReturn(f,bed,water){
  const base=water-2.5,end=bed(5.15)
  f.box(4.78,(base+end)/2,6.23,.76,end-base,1.19,wall)
  f.box(4.78,end+.079,6.23,.81,.174,1.22,dress[2])
  for(let i=5;i<15;i++){
    const from=Math.max(5.15,i),x=(from+i+1)/2
    const depth=1.13+(i+1-5.15)*.52/7.98
    const width=i+1-from,h=bed(x)
    f.box(x,h-.102,5.65+depth/2,width+.003,.21,depth,dress[i%4],0,Math.atan(bed(i+1)-bed(i)))
    if(i>=10){
      const start=Math.max(i,10.3)
      f.box((start+i+1)/2,(base+h)/2,5.65+depth/2,i+1-start,h-base,depth,wall)
    }
  }
}

// Kelly, Witney p301 (Leicester 307867), three stone arches rebuilt
// 1822. Oxfordshire Bridges Book 1905 no.127 records £19 repairs in
// 1903. POX0591173 (1845 drawing) shows a taller, slightly pointed
// middle eye. Spans, cutwaters, rise and courses inferred, c.1912.
export function bridgeMasonry(f,level){
  const bed=x=>level(x)-.2-f.height,water=15.94-f.height
  const arch=(x,span,clearance,stones,crownSlope=0)=>({
    x,span,spring:water-.25,rise:clearance+.25,stones,crownSlope
  })
  stoneBridge(f,{length:30,width:11.31,base:water-2.5,bed,wall,dress,ringWidth:.295,
    arches:[arch(-7.7,5.2,1.06,18),arch(0,7.6,1.54,26,.118),arch(7.7,5.2,1.06,18)]})
  houseReturn(f,bed,water)
  for(const k of sides){
    for(const j of sides){
      if(k>0&&j>0)continue
      cutwater(f,j*4.45,k,water)
      wing(f,j,k,bed(10.77*j)-.21,water)
    }
    for(let i=-15;i<(k>0?5:15);i++){
      const x=i+.5,y=(bed(i)+bed(i+1))/2
      f.box(x,y+.111,k*5.66,1.004,.23,.22,dress[(i+15)%4],0,Math.atan(bed(i+1)-bed(i)))
    }
  }
}
