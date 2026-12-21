import {run,face,arch,stack,sides,trim,brick,stone,slate,oak,gradedSill} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {hip} from '../../architecture/hipped.js'
import {material} from '../../architecture/materials.js'

// OS SU6189 and EA DSM E461180 N189500. The fort is marked only as
// a site. Leave both the causeway meadows and rectory garden open.
const tile='#855046',cream='#e1d5ba',red='#994c37',flint='#968d7d'
function spec(id,depth,eaves,rise,c,cover=tile){
  return {id:'wallingford/crowmarsh/'+id,depth,eaves,roof:{rise,cover},period:1905,
    source:'OS SU6189, EA composite DSM and DTM',inferred:'Openings, colours and heights of lost cottages',
    wall:material(c===cream?'render':c===flint?'rubble':'brick',c)}
}

export function wallingfordCrowmarsh(g){
  church()
  street()
}

// NHLE 1059582, west door and south elevation. The ridge tower is
// timber, not a masonry projection in front of the west door.
function church(){
  function part(id,s,d,h,r){
    const data=spec(id,d,h,r,cream)
    return streetRange({...data,source:data.source+', NHLE 1059582',gableEnds:sides},s)
  }
  const s=run(10453.5,17190,10469.9,17192.1)
  const nave=part('nave',s,8.45,6.49,3.98)
  const chancel=part('chancel',run(10470,17191.4,10480.45,17192.74),6.34,5.04,2.93)
  const transept=part('transept',run(10465.14,17178.51,10464.58,17182.89),5.72,5.31,2.72)
  function light(f,x,y,w=.72,h=2.01){
    f.opening({id:'lancet-'+x,kind:'fan',x,y,width:w,height:h,lights:1,rows:4,trim})
    arch(f,x,y+h/2-w/2,w/2+.075,w/2+.075,.17,.13,stone)
  }
  for(const x of [-6.34,-3.68,1.95])light(nave.front,x,3.83)
  for(const x of [-5.16,-1.95,1.77])light(nave.rear,x,3.72)
  nave.front.opening({id:'south-east',kind:'tracery',pattern:'panel',x:5.54,y:3.22,width:2.75,height:4.07,lights:3,bars:0})
  for(const x of [-3.45,0,3.45])light(chancel.front,x,2.95)
  light(chancel.ends[1],0,3.43,1,3.2)
  for(const k of sides)light(transept.ends[k],0,3.53,.87,2.39)
  const west=nave.ends[-1]
  west.door({id:'west-door',width:1.84,height:2.43,paired:true,kind:'boarded',paint:oak})
  for(const f of [west,nave.front]){
    const x=f===west?0:-.75
    for(const r of [1.04,1.23,1.42]){
      arch(f,x,2.53,r,r,.38,.185,stone)
      for(const k of sides)f.cyl(x+k*r,1.22,.14,.096,.12,2.6,stone,10)
    }
  }
  light(west,0,5.58,.95,2.12)
  for(const k of sides)west.cyl(k*2.53,4.65,.045,.46,.46,.14,'#3d4244',18,Math.PI/2)
  const bell=face(s,-5.57,-4.225)
  bell.box(0,10.06,0,3.55,3.82,3.55,'#574c40')
  for(let i=0;i<4;i++){
    const f=face(bell,0,0,i*Math.PI/2)
    for(let j=0;j<7;j++)f.box(0,10.56+j*.178,1.8,2.83,.12,.21,oak,0,0,.31)
  }
  hip(bell,3.87,3.87,11.95,3.62,tile)
}

// Coordinates from the E461000 N189500 corner. The south terrace
// turns twice and has separate rear returns into narrow gardens.
function house(id,x,z,X,Z,d,h,c,bays,entries,cover=tile,ends=[]){
  const s=run(10000+x,17000+z,10000+X,17000+Z)
  const r=Math.min(d*(cover===tile?.39:.29),3.2)
  const data=spec(id,d,h,r,c,cover)
  const range=streetRange(ends.length?{...data,gableEnds:ends}:data,s)
  const {front:f,rear}=range
  function light(plane,x,y,w=1.05){
    plane.opening({id:'light-'+x+'-'+y,x,y,width:w,height:h>5.3?1.56:1.24,
      kind:h>5.3?'sash':'casement',lights:h>5.3?3:2,rows:3})
  }
  for(let i=0;i<bays;i++){
    const x=s.w*((i+.5)/bays-.5)
    if(entries.includes(i))f.door({id:'door-'+i,x,width:.99,height:2.05,sill:gradedSill(f,x,.99),paint:c===cream?'#3a4a42':oak})
    else light(f,x,1.51)
    if(h>=4.5)light(f,x,h-1)
    if(i%2===0)light(rear,-x,h>=4.5?h-1.11:1.57)
  }
  for(const k of ends){
    light(range.ends[k],0,h+.17,.81)
    light(range.ends[k],-k*1.34,1.52)
  }
  if(h>4)for(const k of s.w>12?sides:[1])stack(s,k*(s.w/2-.72),h+r-.4,-d/2,2,brick)
}

function street(){
  house('orchard',338,162,329,158.8,6.54,4.74,red,3,[0],tile,sides)
  // Pair of rear rooms between the orchard and the first well.
  house('orchard-store',332,179,328,177,4,2.93,red,2,[0])
  house('well-cottage',354,188.7,348.7,186.4,6.42,4.25,cream,2,[1])
  house('orchard-shed',340,171,335,169,4.47,3.02,brick,2,[1])
  house('south-west',380,185,368,176.6,6.25,4.58,cream,5,[0,4],tile,[1])
  house('south-centre',397.4,197.3,380,185,7.54,4.87,brick,8,[1,2,5,6],slate)
  house('south-east',420.5,210.3,397.6,197.45,7.66,4.72,red,9,[0,3,5,8],tile,[-1])
  house('west-back',369.8,185.9,367,190.4,5.1,3.08,brick,2,[1])
  house('centre-back',380,194.8,376,201.3,4.2,3.21,flint,2,[1])
  house('east-back',412.5,215.17,410,220.47,5.25,3.42,brick,2,[1])
  house('east-yard',405,234,408,225,5.13,3.14,red,3,[1])
  house('east-store',414,236,417,228,5.7,3.28,flint,2,[0])
  house('yard-lavatory',373.3,196.7,369.8,194.5,2.11,2.83,red,1,[0])
  house('north-west',348,150.2,355,153.6,5.6,4.87,brick,3,[0])
  house('north-centre',357,154.8,368.8,161,6.65,5.14,cream,5,[1,4],tile,[-1])
  house('north-east',368.8,161,380,167.45,6.4,5.64,red,4,[1],slate,[1])
  house('north-wing',364,150.8,368,144,4.1,3.45,brick,2,[1])
  house('north-rear',350,143.9,354.3,145.88,2.12,3.14,brick,2,[1])
  house('court-shed',368.88,138.7,371.2,135.32,2.64,2.8,red,1,[0])
  house('court-west',353,104,347,119,4.12,3.27,red,4,[1])
  house('court-north',357,109,364,111.6,3.68,3.05,brick,2,[1])
  house('court-barn',370,115.3,380,119,6.45,3.76,brick,3,[1],tile,sides)
  house('court-east',377,120,370,134,3.82,3.27,flint,4,[0,2])
  house('garden-shed',386.11,146.1,392.4,148.8,2.32,2.85,brick,2,[1])
  house('garden',414,166,421,168.3,6.1,4.6,red,3,[1])
  house('garden-house',428,161.3,443,162.8,8.35,5.42,brick,5,[2],slate,sides)
  house('garden-service',435,167,443,168.1,4.72,3.29,brick,3,[0])
  house('rectory',450,172,462,173.3,12.2,6.15,cream,5,[2],slate,sides)
  house('rectory-return',449.81,173.1,450.16,166.46,3.18,4.32,brick,2,[1])
  house('rectory-store',446.44,178.19,446.85,174.16,3.32,3.02,red,2,[0])
  house('rectory-barn',446.48,161.9,447,145.98,2.73,4.32,red,4,[1])
  house('rectory-wing',447,145,452,146,10.1,4.35,red,2,[0])
}
