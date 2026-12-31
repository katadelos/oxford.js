import {material} from '../../architecture/materials.js'
import {mitredRange} from '../../architecture/mitredRange.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {brickHead,stack,oak,slate,iron} from '../../architecture/range.js'

// Keep the lane and the rear yards open behind the south side. The OS
// north inset contains later rebuilding. The building line is much more
// certain than the subdivision of the works behind it.
const source='OS 25-inch north inset. Bellamy POX0102983 (1899), looking south to George Street. POX0110782, Gloucester Street (1890–1904).'
const inferred='Pre-redevelopment divisions, heights and colours inferred. Roughcast, small-paned sashes and bare brick returns from the Gloucester Street views. No identified tenants.'
const brick=material('brick','#96573f'),stock=material('brick','#a07a56'),burnt=material('brick','#7e5141')
const wash=material('render','#c6bca6'),stone=material('rubble','#b4a489'),green='#28423a'
const tile='#7f5142'
const edge=[[159.47,78.66],[150.74,83.01],[137.24,89.3],[129.1,92.05],
  [119.67,94.99],[125.05,105.14],[128.12,111.07],[131.42,117.09]]

function lights(f,y,xs,w=1.1,h=1.5,kind='sash'){
  xs.forEach(x=>f.opening({id:'light-'+x+'-'+y,x,y,width:w,height:h,kind,
    lights:kind==='sash'?3:2,rows:kind==='sash'?4:3}))
}
function brickSashes(f,y,xs,w,h){
  lights(f,y,xs,w,h)
  for(const x of xs)brickHead(f,x,y+h/2,w)
}
function entry(f,x,paint=green,width=1.02){
  const paired=width>1.4
  f.door({id:'door-'+x,x,width,height:paired?2.84:2.12,kind:paired?'boarded':'panelled',
    paired,paint,trim:paint,fanlight:paired?undefined:'square',fanHeight:paired?0:.32})
}
function range(id,i,depth,eaves,rise,wall,colour=slate){
  const spec={id:'red-lion/'+id,period:1907,source,inferred,depth,eaves,wall,
    roof:{kind:'pitched',rise,cover:material('slate',colour)}}
  const {front:f,rear:r,ends,ridge}=typeof i==='number'?
    mitredRange({...spec,from:edge[i],to:edge[i+1],previous:edge[i-1],next:edge[i+2]}):
    streetRange({...spec,from:i[0],to:i[1],gableEnds:i[2]})
  f.cyl(f.w/2-.19,eaves/2,.11,.059,.059,eaves,iron,8)
  f.cyl(0,eaves-.085,.102,.078,.078,f.w,iron,8,Math.PI/2)
  function flue(k,n=2){
    const x=(ridge?.[k<0?0:1]??k*f.w/2)-k*(.39+.2*n)
    stack(f,x,eaves+rise-.32,-depth/2,n,burnt)
  }
  return {f,r,ends,flue}
}

export function redLionSouth(){
  // Return at the entrance to the theatre yard. Iron-strapped leaves
  // face the square. The side door looks across the gap to the outbuildings.
  const gate=range('yard-gate',0,7.34,5.97,2.47,burnt,tile)
  entry(gate.f,-2.43,oak,2.82)
  lights(gate.f,1.66,[.52,3.14],1.42,1.48,'casement')
  lights(gate.f,4.39,[-2.43,.52,3.14],1.08,1.37)
  entry(gate.ends[-1],1.7)
  lights(gate.ends[-1],4.52,[-1.4,1.7])
  lights(gate.ends[-1],6.59,[0],.92,.92,'casement')
  lights(gate.r,4.4,[-2.42,.54,2.93],1,1.16,'casement')
  gate.flue(1)

  const works=range('works',1,7.94,7.18,2.29,brick)
  entry(works.f,-5.61,iron)
  entry(works.f,4.48,green,3.12)
  brickSashes(works.f,1.88,[-3.26,-.73,1.65],1.53,1.97)
  brickSashes(works.f,5.28,[-5.61,-2.8,0,2.82,5.61],1.42,1.87)
  works.f.course({y:3.47,height:.21,depth:.22,material:burnt})
  entry(works.r,-4.36,oak,2.48)
  lights(works.r,1.77,[.41,3.65],1.36,1.43,'casement')
  lights(works.r,5.15,[-4.36,-1.14,2.11,5.17],1.42,1.56,'casement')
  works.flue(-1,3)

  const pair=range('little-court',2,5.24,5.64,2.33,wash,tile)
  for(const k of [-1,1])entry(pair.f,k*.83,k<0?green:oak)
  lights(pair.f,1.59,[-2.71,2.71],1.29,1.39)
  lights(pair.f,4.16,[-2.71,2.71])
  // Open lower shutters as in Bellamy's view of the rendered houses.
  for(const x of [-2.71,2.71])for(const k of [-1,1]){
    const centre=x+k*.99
    pair.f.box(centre,1.59,.054,.59,1.44,.092,green)
    for(const y of [1.28,1.93])pair.f.box(centre,y,.111,.46,.53,.032,'#364d43')
  }
  lights(pair.r,4.17,[-1.88,1.88],1.04,1.17,'casement')
  entry(pair.r,1.88)
  pair.flue(1,4)

  // The two fronts turn together. Bisect the roofs and party wall,
  // retaining the narrow strip of yard on the inside of the elbow.
  const head=range('corner-house',3,5.83,6.54,2.21,stock)
  entry(head.f,-.33)
  lights(head.f,1.72,[-3.14,2.87],1.33,1.69)
  brickSashes(head.f,4.82,[-3.14,-.33,2.87],1.15,1.62)
  lights(head.r,4.69,[0],.97,1.19,'casement')
  head.flue(-1,3)
  const elbow=range('gloucester-turn',4,5.83,6.54,2.21,stock)
  entry(elbow.f,3.81,iron,2.44)
  lights(elbow.f,1.69,[-3.62,.16],1.24,1.49)
  brickSashes(elbow.f,4.82,[-3.62,.16,3.81],1.15,1.62)
  lights(elbow.r,4.75,[-1.41,1.41],1.14,1.27,'casement')

  const yard=range('gloucester-yard',5,8.57,7.34,2.33,brick)
  entry(yard.f,1.52,oak)
  brickSashes(yard.f,1.83,[-1.24],1.47,1.82)
  brickSashes(yard.f,5.34,[-1.24,1.52],1.24,1.73)
  lights(yard.r,5.34,[-1.42,1.42],1.08,1.41)
  yard.flue(-1,3)
  const south=range('gloucester-end',6,4.23,6.3,2.04,wash,tile)
  entry(south.f,-2.27,oak)
  lights(south.f,1.68,[.12,2.21],1.17,1.48)
  lights(south.f,4.74,[-2.27,.12,2.21],1.04,1.43)
  lights(south.r,4.71,[-1.3,1.3],.91,1.16,'casement')
  lights(south.ends[1],4.71,[-1.008,1.008],1.046)
  south.flue(1)

  const west=range('west-return',[[113.67,106.35],[107.43,96.85],[-1,1]],8.08,7.32,2.79,brick)
  entry(west.f,-1.39,green,2.17)
  brickSashes(west.f,1.89,[-4.13,1.42,4.02],1.21,1.94)
  brickSashes(west.f,5.46,[-4.13,-1.39,1.42,4.02],1.21,1.75)
  lights(west.r,5.26,[-3.59,.13,3.62],1.12,1.36,'casement')
  lights(west.ends[1],5.46,[-1.84,1.84],1.17,1.75)
  lights(west.ends[1],8.07,[0],.94,1.22,'casement')
  entry(west.ends[1],1.84,oak)
  lights(west.ends[-1],5.46,[1.84],1.14,1.48)
  west.flue(-1,3)

  const store=range('courtyard-store',[[148.6,94.88],[137.2,99.14],[-1,1]],4.28,4.65,1.89,stone,tile)
  entry(store.f,-3.48,iron,2.84)
  lights(store.f,1.81,[-.32,2.41,4.72],1.21,1.18,'casement')
  lights(store.r,2.46,[-3.04,.12,3.15],1.26,.96,'casement')
  lights(store.ends[-1],4.42,[0],1.13,1.16,'casement')
  entry(store.ends[1],0,oak)
}
