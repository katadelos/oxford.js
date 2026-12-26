import {placed,retain} from '../../core/placement.js'
import {run,slate,sides,gradedSill} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {roofPlanes,roofFootprint} from '../../architecture/roofs/roofPlanes.js'
import {parcel,path} from '../../landscape/cover.js'
import {site} from '../../core/site.js'

// Oxford City Council, Modern Oxford 1800–1950, p.45, Swan Brewery.
// OS 1876 POX0582104 and 25-inch Oxford city plate. Register the narrow
// end on Swan Bridge, the return on the back-stream footbridge and the
// tapered yard above the confluence. Retain the earlier open yard.
const period='c.1907'
const source='POX0582104, OS city sheet, Carline POX0077305 (1910–20), Minn POX0144819 (1924).'
const inferred='The later views constrain the outlines and louvres. Bay spacing, concealed backs, framing and use in 1907 inferred.'
const red=material('brick','#8c5341'),buff=material('brick','#a77a56')
const wood=material('wood','#534339'),ash=material('weatheredAshlar','#ab9a7e')
const iron=material('iron','#353433'),lime=material('render','#c7b697')

function range(id,from,to,depth,eaves,rise,wall,ends,level,roof){
  const frame=run(...from,...to),f=placed(frame,0,0,0,level-frame.datum)
  f.w=frame.w
  const result=streetRange({id:'castle-mill/swan-'+id,period,source,inferred,
    from,to,depth,eaves,wall,roof:{rise,cover:slate},gableEnds:ends},f,roof)
  for(const side of [result.front,result.rear]){
    side.box(0,eaves-.109,.138,side.w,.134,.151,iron)
    for(const k of sides)side.cyl(k*(side.w/2-.26),eaves/2-.12,.156,.055,.055,eaves,iron,8)
  }
  return result
}

function light(f,id,x,y,width=1.25,height=1.42){
  f.opening({id,x,y,width,height,kind:'segmental',rise:.143,lights:3,rows:4,
    trim:iron,sill:ash,bars:0})
}

// The cart floor falls away from the river. Set the paired leaves
// off the higher jamb and take the stone tread down into the gravel.
function yardDoor(f,id,x,width,height,paint){
  const sill=gradedSill(f,x,width,.083,.21)
  f.door({id,x,width,height,sill,kind:'boarded',paired:true,paint})
  f.box(x,sill-.161,.119,width+.138,.296,.36,ash)
}

// Carline, looking upstream. The silhouette breaks at two sizes of
// open-sided ventilator. A real curb and flashing meet each pitch.
function louvres(f,x,y,z,w,d,h){
  const m=retain(f,'swan-louvres'),count=Math.ceil((h-.13)/.165)
  for(const k of sides)for(const j of sides)
    m.box(x+k*w/2,y+h/2,z+j*d/2,.123,h+.13,.123,wood)
  for(const k of sides)for(let i=0;i<count;i++){
    const level=y+.113+i*(h-.13)/count
    m.box(x,level,z+k*d/2,w,.047,.205,wood,0,0,k*.64)
    m.box(x+k*w/2,level,z,.21,.05,d,wood,0,-k*.64)
  }
  roofPlanes(f,{wings:[{x,z,y:y+h,width:w+.43,depth:d+.41,rise:.71,hip:.78}],colour:'#505055',thickness:.1})
}

function riverHouse(){
  const depth=4.38,top=10.68,rise=1.52
  const vents=[[-5.71,3.55,2.52,2.43],[5.96,2.83,2.14,1.98]]
  const {front,rear,ends}=range('river',[-76.61,451.46],[-75.59,425.4],depth,top,rise,red,sides,-6.42,(f,{width})=>{
    const openings=vents.map(([x,w,d])=>({plan:roofFootprint({x,z:-depth/2,width:w,depth:d}),apron:.11,upstand:.19}))
    roofPlanes(f,{wings:[{x:0,z:-depth/2,y:top+.1,width:width+.19,depth:depth+.38,rise}],openings,thickness:.12})
    for(const [x,w,d,h] of vents){
      const z=-depth/2
      f.box(x,top+.79,z,w,1.8,d,wood)
      louvres(f,x,top+1.65,z,w,d,h)
    }
  })
  const stations=[-11.29,-7.85,-4.33,-.37,3.44,7.03,10.94]
  for(const [i,x] of stations.entries()){
    if(i!==1&&i!==5)light(front,'bin-'+i,x,2.03,1.12,1.27)
    if(i!==5)light(front,'floor-'+i,x,5.14,1.53,1.7)
    const w=i===1||i===5?2.42:1.49
    front.opening({id:'air-'+i,kind:'fixed',x,y:8.55,width:w,height:2.59},()=>{
      const m=retain(front,'swan-air')
      m.box(x,8.55,-.14,w,2.59,.04,'#282521')
      for(let j=0;j<16;j++)m.box(x,7.36+j*.16,0,w,.043,.191,wood,0,0,.72)
      for(const k of sides)m.box(x+k*w/2,8.55,.034,.097,2.67,.134,iron)
      m.box(x,7.21,.054,w+.23,.128,.235,ash)
    })
    if(i>3)light(rear,'yard-'+i,-x,4.95)
  }
  front.course({y:.11,height:.55,depth:.12,z:.05,material:ash})
  // Enclosed timber projection just short of the bridge. Its underside
  // is visible in the print, the internal handling gear cannot be read.
  const x=7.03,m=retain(front,'swan-jetty')
  front.door({id:'loading',x,width:1.85,height:2.29,sill:3.93,paired:true,kind:'boarded',paint:'#554535'})
  m.box(x,3.83,.85,2.58,.19,1.94,wood)
  for(const k of sides){
    const a=x+k*1.1
    m.beam(a,2.3,.07,a,3.78,1.53,.165,wood)
    m.box(a,5.11,1.56,.142,2.72,.142,wood)
    m.box(a,5.11,.81,.12,2.51,1.59,wood)
    m.beam(a,4,.11,a,5.92,1.55,.1,iron)
  }
  for(let i=0;i<11;i++)front.box(x+(i-5)*.203,4.47,1.66,.195,1.14,.074,wood)
  front.box(x,5.07,1.66,2.37,.098,.151,iron)
  front.box(x,6.52,.93,2.75,.139,2.19,slate,0,0,.19)
  for(const k of sides){
    const end=ends[k]
    for(const y of [5.12,8.59])light(end,'gable-'+y,0,y,1.66,1.75)
    if(k>0)end.door({id:'court',x:0,width:1.96,height:2.56,paired:true,kind:'boarded',paint:'#4f4133'})
  }
}

// A lower brick wing runs back from the ventilated range. The track
// from the footbridge comes into the angle between its door and the
// detached store. Keep the narrowing wedge at the south end unbuilt.
export function castleMillSwan(){
  riverHouse()
  // The later sheet's small range intrudes into the open cart track.
  // Reserve the actual yard surface from secondary plot infill.
  const yard=[[-109,441],[-102.5,437.4],[-98.04,443.28],[-86.81,446.42],[-80.1,425.36],
    [-77.69,452],[-80,478.46],[-91.6,475.34],[-95.1,470.65],[-99.21,462.68]]
  site(0,0,0,0).footprintPolygon(yard)
  parcel(yard,{colour:'#988468',height:0,priority:21})
  path([[-110.42,441.13],[-105.11,442.78],[-98.85,450.96],[-91.1,447.49],[-87,449.21]],
    2.67,{colour:'#ac997c',height:0,priority:22})
  const back=range('yard',[-86.84,446.32],[-85.92,461.72],4.72,6.34,1.86,buff,sides,-6.52)
  yardDoor(back.front,'cart',-4.69,2.33,2.65,'#674a33')
  for(const x of [-5.02,-1.81,1.92,5.32]){
    if(x> -3)light(back.front,'small-'+x,x,1.92,1.07,1.22)
    light(back.front,'upper-'+x,x,4.72,1.33,1.65)
    if(x>1)light(back.rear,'rear-'+x,-x,4.62)
  }
  for(const k of sides)light(back.ends[k],'attic',0,6.55,1.13,1.15)
  const store=range('store',[-76.64,478.7],[-76.64,451.58],4.31,5.89,1.85,lime,[-1],-6.54)
  for(const [i,x] of [-11.41,-7.62,-3.58,.13,4.51,8.37,11.33].entries()){
    if(i===2||i===5)light(store.front,'river-'+i,x,1.66,1.16,1.19)
    if(i<6)light(store.front,'loft-'+i,x,4.41,1.34,1.31)
    if(i===2)yardDoor(store.rear,'loading',-x,2.08,2.54,'#504836')
    else if(i<4)light(store.rear,'store-'+i,-x,2.07,1.06,1.41)
  }
  for(const x of [-.88,.88])light(store.ends[-1],'pair-'+x,x,4.4,1.14,1.38)
  store.front.course({y:.16,height:.47,z:.044,depth:.157,material:ash})
  const shed=range('back-stream',[-98.97,462.39],[-106.65,444.91],5.74,4.1,2.13,red,sides,-6.46)
  for(const [i,x] of [-7.34,-3.81,.17,3.79,7.39].entries()){
    if(i===3)yardDoor(shed.front,'goods',x,2.55,2.91,'#513c31')
    else light(shed.front,'shop-'+i,x,2.11,1.62,1.84)
    if(i%2===0)light(shed.rear,'back-'+i,-x,2.17,1.31,1.48)
  }
  for(const k of sides)light(shed.ends[k],'gable',0,4.59,1.45,1.08)
  // Join the boundary to the store and return it towards the river.
  for(const [p,q] of [[[-98.97,462.39],[-95.1,470.65]],[[-95.1,470.65],[-91.6,475.34]],
    [[-91.6,475.34],[-80.92,478.46]],[[-107.46,439.8],[-102.5,437.4]],
    [[-102.5,437.4],[-98.04,443.28]],[[-98.04,443.28],[-86.81,446.42]]]){
    const f=run(...p,...q)
    f.box(0,.427,0,f.w+.072,2.6,.286,red)
    f.box(0,1.739,0,f.w+.14,.127,.396,ash)
    f.obstacle(0,0,f.w,.29)
  }
}
