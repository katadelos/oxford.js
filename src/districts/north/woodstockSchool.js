import {run,stack,trim,slate,brick,gradedSill} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {path,parcel,gravel} from '../../landscape/cover.js'
import {tree} from '../../landscape/trees.js'

// OS SP4416 NE, School and Lodge beside the Terminus, BM 328.9.
// POX0580427–9 (undated plan thumbnails) confirm the T, separate
// playgrounds and roadside house. POX0160445 (1910 thumbnail) shows
// coursed rubble and transomed lights. Follow the OS for porch depths.
// Geograph 3374644 caption records the school name and 1870 date.
const wall=material('rubble','#c1af91'),paint='#39473e'
const tile='#775348'
const origin=[-6280.88,-10128]
const lane=run(...origin,-6267,-10117.4)
const p=(x,z)=>lane.point(x-lane.w/2,z)

function range(id,x,z,X,Z,depth,eaves,rise,cover=slate,gableEnds=[]){
  return streetRange({id:'woodstock/school/'+id,period:1905,
    source:'OS SP4416 NE, POX0580427–9, POX0160445 and POX0105144',
    inferred:'Ridge heights, roof finishes, lodge openings and joinery',
    from:p(x,z),to:p(X,Z),depth,eaves,wall,roof:{cover,rise},gableEnds})
}
function window(f,id,x,y,width,height,lights=2){
  f.opening({id,kind:'casement',x,y,width,height,lights,rows:4,
    trim:material('paint','#e9e0c9')})
  f.box(x,y+height/2+.11,.045,width+.32,.19,.21,trim)
}
function door(f,x,width=1.12){
  f.door({id:'entry',x,width,height:2.16,sill:gradedSill(f,x,width),
    kind:'boarded',paint,trim,paired:width>1.3})
}

function school(){
  const house=range('house',0,0,12.36,0,5.68,5.98,3.18,tile,[-1])
  for(const [i,x] of [-4.28,-.43,3.63].entries()){
    window(house.front,'attic-'+i,x,4.35,1.42,1.71)
    if(i===1)door(house.front,x)
    else window(house.front,'ground-'+i,x,1.67,1.84,1.78,3)
  }
  for(const y of [1.76,4.35])window(house.ends[-1],'end-'+y,0,y,1.42,1.61)
  for(const x of [-5.08,3.05])stack(house.front,x,8.47,-2.84,3,brick)
  const porch=range('porch',12.32,-8.56,8.38,-8.56,2.88,3.07,1.26)
  door(porch.front,0)

  // The gable faces Oxford Road. The longitudinal walls face the
  // playground and the service passage on the lodge side.
  const hall=range('hall',12.36,-16.68,12.36,0,5.18,5.91,3.39,slate,[1])
  const g=hall.ends[1]
  // POX0105144 (1912–18), looking past the station. Three tall
  // lights below the gable slit and a spired bellcote farther back.
  // Its position along the ridge and exact height are estimated.
  g.opening({id:'road',x:0,y:3.43,kind:'pointed',width:2.81,height:4.31,lights:3,rows:6})
  g.box(0,1.17,.085,3.35,.19,.29,trim)
  for(const k of [-1,1])g.box(k*2.38,1.46,.081,.33,3.12,.34,trim)
  g.opening({id:'vent',x:0,y:7.27,width:.32,height:1.09,kind:'pointed',lights:1,bars:2})
  const ridge=hall.front
  ridge.box(-1.97,9.08,-2.59,1.49,1.31,1.49,wall)
  ridge.box(-1.97,9.75,-2.59,1.72,.19,1.72,trim)
  for(const k of [-1,1])for(const j of [-1,1])
    ridge.box(-1.97+k*.61,10.39,-2.59+j*.61,.16,1.26,.16,paint)
  ridge.cyl(-1.97,10.86,-2.59,.055,.055,.49,paint,6)
  ridge.cyl(-1.97,10.45,-2.59,.16,.38,.63,'#685b45',10)
  ridge.box(-1.97,11.06,-2.59,1.63,.19,1.63,paint)
  ridge.cyl(-1.97,12.6,-2.59,.049,1.11,3.04,slate,8)
  ridge.cyl(-1.97,14.39,-2.59,.024,.042,.81,paint,6)
  for(const [i,x] of [-5.43,-1.62,2.19,6].entries())
    window(hall.rear,'east-'+i,x,3.14,1.89,3.09,3)
  for(const x of [-5.55,-1.83])window(hall.front,'yard-'+x,x,3.14,1.92,3.09,3)

  const lobby=range('lobby',7.42,-16.68,20.93,-16.68,4.68,4.14,2.31,slate,[-1,1])
  door(lobby.front,-4.22,1.53)
  window(lobby.front,'side',4.95,2.22,1.34,1.87)
  for(const k of [-1,1])window(lobby.ends[k],'end',0,2.19,1.52,2.01)
  const rooms=range('classrooms',4.48,-21.36,25.26,-21.36,6.82,5.68,3.6,slate,[-1,1])
  for(const [i,x] of [-8.02,-4.17,.24,4.46,8.28].entries())
    window(rooms.rear,'north-'+i,x,3.09,2.24,3.31,3)
  for(const k of [-1,1]){
    window(rooms.ends[k],'end',0,3.1,3.48,3.46,4)
    window(rooms.front,'return-'+k,k*8.98,3.09,1.41,3.11)
  }
  stack(rooms.front,-.78,8.78,-3.41,3,brick)
  const shed=range('sheds',25.23,-37.58,25.23,-32.03,1.87,2.52,.81)
  door(shed.front,-1.44)
  window(shed.front,'vent',1.18,1.76,1.02,.58)
}

function lodge(){
  const cottage=range('lodge',25.76,-8.73,25.76,-.48,6.27,5.39,2.95,tile,[1])
  const g=cottage.ends[1]
  window(g,'upper',0,4.36,1.53,1.49)
  window(g,'lower',0,1.72,2.49,1.94,3)
  window(cottage.front,'side',2.26,1.68,1.41,1.6)
  window(cottage.front,'upper',-1.77,4.06,1.31,1.51)
  stack(cottage.front,-2.74,8,-3.11,2,brick)
  const entry=range('lodge-entry',23.42,-1.27,25.76,-1.27,4.37,2.93,1.43,tile)
  door(entry.front,0)
}

// OS SP4416 NE, Hensington Road, plots 13a and 3.17 by the cattle
// pens. Four garden strips and two offset rear projections. The
// building opposite is unlabelled; lodge use and openings inferred.
function hensingtonRoad(){
  const row=run(-6198.65,-10319.44,-6181.12,-10329.52)
  const point=(u,z)=>row.point(u-row.w/2,z)
  function house(id,from,to,depth,eaves,rise,gableEnds=[]){
    return streetRange({id:'woodstock/school/hensington-road/'+id,period:1905,
      source:'OS 25-inch SP4416NE, plots 13a and 3.17',
      inferred:'Ridge heights, finish, door positions and uses',
      from,to,depth,eaves,wall,roof:{cover:slate,rise},gableEnds})
  }
  for(const [index,start,end] of [[0,0,10.28],[1,10.28,row.w]]){
    const pair=house('pair-'+index,point(start,0),point(end,0),9.16,5.91,2.34,[index?1:-1])
    const f=pair.front
    for(const k of [-1,1]){
      const x=k*f.w*.347
      f.door({id:'entry-'+k,x:k*f.w*.119,width:.99,sill:gradedSill(f,k*f.w*.119,.99),
        height:2.16,paint,trim})
      window(f,'parlour-'+k,x,1.58,1.33,1.59,3)
      window(f,'bedroom-'+k,x,4.49,1.18,1.43)
      window(pair.rear,'upper-'+k,x,4.47,1.12,1.36)
    }
    window(pair.ends[index?1:-1],'loft',0,6.14,.84,.92)
    stack(f,0,7.96,-4.58,4,brick)
    const d=index?6.36:5.59
    const back=house('scullery-'+index,point(start+.37,-9.16-d),point(start+.37,-9.16),5.43,3.25,1.41)
    door(back.rear,-1.26,.95)
    window(back.rear,'yard',1.14,1.61,1.15,1.21)
    path([point(start+f.w*.38,0),point(start+f.w*.38,3.36)],1.07)
    path([point(start+f.w*.62,0),point(start+f.w*.62,3.36)],1.07)
  }
  const lodge=house('pens-house',[-6157.61,-10317.38],[-6162.05,-10314.79],8.97,5.04,2.21,[-1,1])
  door(lodge.front,1.21,.97)
  window(lodge.front,'front',-.88,1.59,1.63,1.56,3)
  window(lodge.front,'upper',-.88,3.98,1.27,1.22)
  for(const k of [-1,1]){
    const side=lodge.ends[k]
    window(side,'attic',0,5.23,1.05,1.25)
    window(side,'lower',-1.89,1.68,1.33,1.42)
  }
  stack(lodge.front,-1.64,6.97,-4.49,2,brick)
  const shed=house('road-store',[-6186.27,-10307.78],[-6190.74,-10305.17],4.06,2.74,1.26)
  door(shed.front,-1.01,1.42)
  window(shed.front,'light',1.19,1.59,1.08,.87)
}

// OS 25-inch SP4416NE, opposite BM 322. The "Smy." stands at the
// back of the swept access, separate from the roadside building.
// The two little lean-tos are across the boundary in the next plot.
function smithy(){
  function block(id,from,to,depth,eaves,rise,gableEnds=[]){
    return streetRange({id:'woodstock/school/'+id,period:1905,
      source:'OS SP4416NE, Smy. opposite BM 322 on Hensington Road',
      inferred:'Shop opening, forge chimney, roof heights and house use',
      from,to,depth,eaves,wall,roof:{cover:slate,rise},gableEnds})
  }
  const house=block('smithy-house',[-6285.03,-10235.77],[-6293.64,-10230.34],6.67,5.79,2.36,[-1,1])
  for(const x of [-3.19,0,3.19]){
    window(house.front,'first-'+x,x,4.41,1.19,1.51)
    if(x)window(house.front,'ground-'+x,x,1.71,1.38,1.63)
    else door(house.front,x)
    window(house.rear,'back-'+x,x,4.39,1.03,1.34)
  }
  for(const k of [-1,1]){
    window(house.ends[k],'attic',0,6.11,.86,.98)
    stack(house.front,k*4.27,7.79,-3.34,2,brick)
  }
  const porch=block('smithy-porch',[-6287.45,-10224.43],[-6284.9,-10226.04],1.78,2.82,1.04)
  door(porch.front,0,.92)

  const forge=block('smithy',[-6277.44,-10220.02],[-6285.57,-10214.99],5.19,3.66,1.87,[-1,1])
  const f=forge.front
  f.door({id:'cart-doors',x:-1.78,width:2.87,height:2.91,sill:gradedSill(f,-1.78,2.87),
    paint:'#634831',kind:'boarded',paired:true})
  f.box(-1.78,3.17,.08,3.42,.19,.22,'#60432e')
  window(f,'bench',2.12,1.87,2.48,1.41,4)
  for(const k of [-1,1])window(forge.ends[k],'vent',0,3.91,1.05,.68)
  f.box(3.36,3.19,-3.06,1.27,6.58,1.19,material('brick',brick))
  for(const y of [6.14,6.47])f.box(3.36,y,-3.06,1.49,.17,1.42,brick)
  parcel([[-6290,-10223],[-6286,-10221],[-6278,-10223],[-6277,-10220],
    [-6286,-10214],[-6290,-10211],[-6294,-10216]],gravel)
  path([[-6296.3,-10232.9],[-6292,-10225.1],[-6287,-10222.31],[-6282.5,-10223.17],[-6279.8,-10218.94]],2.52)
  const stores=block('footway-store',[-6298.83,-10215.79],[-6294.44,-10218.59],4.86,2.71,1.21)
  door(stores.front,-1.12,.91)
  window(stores.front,'light',1.33,1.43,.89,.83)
}

export function woodstockSchool(g){
  smithy()
  hensingtonRoad()
  school()
  lodge()
  parcel([p(-4.27,0),p(-2.4,-28.16),p(4.48,-28.16),p(12.36,-16.68),p(12.36,0)],gravel)
  parcel([p(-2.4,-28.16),p(2.43,-42),p(25.46,-37.67),p(25.46,-28.16)],gravel)
  path([p(-2.22,1.81),p(-2.22,-9.61),p(9.95,-10.32),p(9.95,-16.68)],1.46)
  path([p(24.55,1.28),p(24.55,-1.27)],1.19)
  tree(g,...p(29.64,-13.75),8.08,1743)
  tree(g,...p(31.15,-20.22),10.73,1744)
}
