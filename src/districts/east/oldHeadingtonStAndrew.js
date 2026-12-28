import {stockSection} from '../../architecture/geometry/stock.js'
import {eavesGutter,fallPipe} from '../../architecture/roofs/eavesIron.js'
import {laidEaves} from '../../architecture/roofs/cover.js'
import {material} from '../../architecture/materials.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {run,groundLevel,stack,brickHead,gradedSill,slate,oak,sides} from '../../architecture/range.js'
import {path,parcel,gravel} from '../../landscape/cover.js'
import {rain,division} from './oldHeadingtonWestbourne.js'
import {brick,red,lime,buff,tile,stone,green,boundary} from './oldHeadingtonFabric.js'

export const rubble=material('rubble',stone),gold=material('rubble',buff)
export const brickwork=material('brick',brick),redwork=material('brick',red)
export const wash=material('render',lime),dress=material('ashlar','#cabaa0')
const source='OS 25-inch SP5407, plots 101–119. Old Headington Conservation Area Appraisal, village lanes and materials. Larkin’s Lane and St Andrew’s Lane, Street View Sept 2024 and Mar 2026.'
const inferred='1907 plot divisions where hatching runs through, eaves, rear arrangement, colour and joinery. POX0058372 for local rubble and small lights.'

export function light(f,id,x,y,width,height,kind='casement',lights=2,rows=3,head=dress){
  f.opening({id,x,y,width,height,kind,lights,rows,trim:lime})
  if(head===brickwork)brickHead(f,x,y+height/2,width,'#a75538')
  else if(head)f.box(x,y+height/2+.081,.018,width+.284,.156,.114,head)
}

export function door(f,id,x,panel=false,fan=0,width=.916,height=1.98){
  const sill=gradedSill(f,x,width+.24,.147)
  f.door({id,x,width,sill,height,z:-.098,kind:panel?'panelled':'boarded',
    fanlight:fan?'square':null,fanHeight:fan,paint:panel?green:oak,trim:panel?lime:'#796247'})
  f.box(x,sill-.122,.111,width+.232,.239,.382,dress)
  f.box(x,sill+height+fan+.096,.018,width+.302,.182,.143,panel?dress:'#796247')
}

// A single slope discharges into the yard. The head flashing stops
// below the landing sill, even under the low back wall on Larkin's.
// The larger light looks towards the passage, the party cheek is blind.
const cheek=stockSection('washhouse-rake',[[-.5,-.5],[.5,-.5],[-.5,.5]])
const apron=stockSection('washhouse-apron',[
  [-.5,-.5],[.5,-.5],[.5,-.38],[-.29,-.38],[-.38,.5],[-.5,.5]
])(material('lead','#706f69'))
export function washhouse(f,id,x,width,depth,length,wall,passage,sill,notes){
  const p=run(...f.survey(x+width/2,-depth-length),...f.survey(x-width/2,-depth-length))
  const cover=material('slate',tile),eaves=2.357
  const top=sill+f.datum-p.datum-.087
  const rise=Math.min(1.037,top-eaves-.191),fall=rise/length,angle=Math.atan(fall)
  const {front,ends}=streetRange({id:'old-headington/'+id+'/washhouse',period:1907,
    source:notes,inferred,wall,depth:length,eaves,gableEnds:sides,eavesTrim:false,
    roof:{rise:0,cover}},p,g=>{
      for(const k of sides)g.box(k*(width/2-.096),eaves+rise/2,-length/2,.192,rise,length,cheek(wall))
      const over=.179,run=length+over,lip=eaves-over*fall+.137
      g.box(0,lip+run*fall/2-.066,(over-length)/2,width+.166,.132*Math.cos(angle),
        run/Math.cos(angle),cover,0,0,angle)
      laidEaves(g,[-width/2-.083,lip,over],[width/2+.083,lip,over],fall,cover)
      g.box(0,eaves+rise+.164,-length+.073,width+.177,.144,.212,apron,0,0,angle)
      g.box(0,eaves-.061,.044,width+.142,.123,.171,material('wood','#77644e'))
    })
  door(front,'door',passage*.482,false,0,.756,1.838)
  light(front,'vent',-passage*.56,1.472,.608,.598,'fixed',2,2)
  light(ends[passage],'copper',0,1.473,1.069,.887,'casement',2,3,wall.role==='brick'?brickwork:dress)
  eavesGutter(front,width,eaves+.037,.189)
  fallPipe(front,-passage*(width/2-.126),eaves+.037,groundLevel(front,0),.189)
}

// Distinct short ranges, including the two blind ends at each change
// of alignment. Widths are shares of the measured frontage in metres.
export function cottages(id,points,depth,eaves,rise,wall,widths,options={}){
  const f=run(...points),total=widths.reduce((sum,w)=>sum+Math.abs(w),0)
  const sashes=options.sashes??wall.role==='brick',cover=options.cover??(sashes?slate:tile)
  const notes=options.source??source
  const {model,front,rear,ends}=streetRange({id:'old-headington/'+id,source:notes,period:1907,
    inferred:options.inferred??inferred,wall,depth,eaves,roof:{rise,cover},gableEnds:options.ends??[]},f)
  const jambs=sashes&&wall.role==='brick'?brickwork:dress
  const kind=sashes?'sash':'casement',posts=[]
  let cursor=-f.w/2
  for(const [i,measure] of widths.entries()){
    const w=f.w*Math.abs(measure)/total,k=Math.sign(measure),x=cursor+w/2
    const entry=x+k*(w/2-.931),room=x-k*.163*w,p='tenement-'+(i+1)
    const low=eaves<4.2
    model.part(p,{kind:'house',x,width:w,y:eaves/2,height:eaves,door:entry})
    door(front,p+'-door',entry,sashes,sashes?.271:0)
    light(front,p+'-room',room,1.382,Math.min(1.44,w*.306),sashes?1.43:1.146,
      kind,sashes?2:w>4.6?3:2,sashes?4:3,jambs)
    if(eaves>3.1){
      light(front,p+'-chamber',room,eaves-(low?.81:1.141),low?.936:1.08,
        low?.744:sashes?1.37:1.096,kind,2,sashes?4:3,jambs)
      if(w>5.68&&!low)light(front,p+'-stair',entry,eaves-1.11,.812,1.06,kind,2,3,jambs)
      light(rear,p+'-loft',-room,eaves-1.081,.955,low?.73:1.072)
    }
    if(options.tail){
      const wing=options.tail,mid=x-k*(w/2-1.356)
      washhouse(f,id+'-'+i,mid,2.666,depth,wing,wall,-k,eaves-1.081-(low?.365:.536),notes)
    }else light(rear,p+'-work',-room,1.299,1.012,1.04)
    door(rear,p+'-yard',-entry)
    if(options.yard){
      const end=depth+options.yard
      if(!i)division(f,cursor,-depth,-end,wall,1.16)
      division(f,cursor+w,-depth,-end,wall,1.16)
      path([f.survey(entry,-depth-.24),f.survey(entry,-end)],.868)
    }
    if(i===0||i>1&&k>0&&widths[i+1]<0)posts.push(cursor+.138)
    cursor+=w
    if(k>0&&widths[i+1]<0)stack(f,cursor,eaves+rise-.35,-depth/2,4,redwork)
    else if(k<0&&widths[i-1]>0)continue
    else stack(f,x-k*(w/2-.654),eaves+rise-.362,-depth/2,2,brickwork)
  }
  for(const side of Object.values(ends)){
    light(side,'return',-.47,1.394,1.028,1.173)
    if(eaves>4.24)light(side,'stair',.48,eaves-1.176,.867,1.143)
  }
  if(wall.role==='brick'){
    front.course({y:.117,height:.402,depth:.101,material:material('brick','#714739')})
    front.course({y:2.686,height:.114,depth:.066,material:dress})
  }
  rain(front,eaves,posts)
  rain(rear,eaves,[front.w/2-.16])
  return {model,front,rear,ends}
}

export const villageLanes=()=>{
  cottages('dunstan/rookery',[3261.69,-1246.15,3280.1,-1237.93],5.69,4.71,2.03,rubble,[6.6,-6,7.57],
    {ends:[1],yard:5.6})
  cottages('dunstan/farm',[3298,-942.3,3320.37,-956.91],6.18,4.83,2.33,brickwork,[6,-6,6,-6],{ends:sides})
  cottages('dunstan/turn',[3369.8,-978.26,3375.4,-965.11],5.1,4.11,2.43,brickwork,[7,-7],{ends:sides})
  cottages('manor/four',[3158.31,-1298.93,3179.72,-1287.37],6.81,4.66,2.42,redwork,[6,-6,6,-6],{ends:sides,tail:3.21,yard:8.45})
  cottages('manor/west',[3105.42,-1357.97,3117,-1341.25],5.64,4.55,2.32,rubble,[-5,6,-6],{ends:[1]})
  cottages('manor/east',[3115.21,-1337.76,3128.29,-1320.84],6.43,5.24,2.43,rubble,[6,-6,8],{ends:sides})
  cottages('dunstan/east-yard',[3352.41,-1225.1,3343.19,-1207.58],7,4.91,2.55,rubble,[6,-6,-7])
  cottages('dunstan/east-bend',[3339.43,-1198,3342.48,-1183.34],6.2,4.74,2.55,gold,[7,-8],{ends:sides})
  cottages('dunstan/east-pair',[3343.13,-1163.51,3347.12,-1148.53],5.63,4.9,2.55,wash,[5,-5,6],{ends:sides,tail:2.84})
  cottages('andrew/churchyard',[3491.82,-1153.27,3494.44,-1171.6],8.92,5.02,2.55,brickwork,[6,-6,6],{ends:[-1]})
  cottages('andrew/yard',[3477.3,-1188.04,3499.06,-1182.84],5.92,4.43,2.55,rubble,[5,5.5,-5.5,6],{ends:[-1]})
  cottages('andrew/west',[3451.43,-1161.79,3457.18,-1177.28],6.48,5.1,2.55,gold,[8,-8],{ends:sides})
  cottages('andrew/pump',[3506,-1200,3510.78,-1212.71],8.97,5.22,2.55,rubble,[7,-6])
  cottages('andrew/top-west',[3520,-1231,3542,-1249.94],5.66,4.75,2.55,rubble,[6,-6,5,-5,7],{ends:sides})
  cottages('andrew/top-east',[3558.92,-1254.6,3532.71,-1231.8],5.37,4.68,2.55,gold,[-8,6,-6,7,-7],{ends:sides})
  // The surviving front on Larkin's has small paired and three-light
  // casements set into stone, not the regular brick sash row to its south.
  cottages('larkin/south',[3576.12,-1182,3576.72,-1199],5.51,4.51,2.55,rubble,[5.4,-5.4,-6.2],
    {ends:[-1],cover:slate,tail:3.09})
  cottages('larkin/north',[3576.72,-1199,3577.32,-1216],5.51,4.51,2.55,rubble,[-6.3,5.35,-5.35],{ends:[1],cover:slate})
  cottages('andrew/court-east',[3556.81,-1204.39,3535.7,-1210.12],5.38,4.82,2.55,rubble,[5,-5,5,-5],{ends:[-1]})
  cottages('andrew/court-west',[3535.7,-1210.12,3519.87,-1214.41],5.38,4.82,2.55,rubble,[4.9,-4.9,6.2],{ends:[1]})
  parcel([[3518,-1215],[3556,-1204],[3557,-1206],[3518,-1217]],gravel)
  boundary([[3556.8,-1198.2],[3555.1,-1195.2],[3540,-1199.6],[3514,-1206.3]],1.12)
  cottages('larkin/lower',[3583.3,-1157.47,3580.5,-1141.53],5.47,4.43,2.55,rubble,[5.2,5.4,-5.4])
  cottages('barton/yard',[3609.41,-1096.43,3610.13,-1133.06],6.43,4.66,2.55,rubble,[5.8,-5.8,4.6,-4.6,5,-5,5.8],
    {ends:sides,yard:8.3})
  cottages('grange/west',[3419.61,-1242.22,3423.66,-1274.46],6.56,4.68,3.24,rubble,[7,-7,6.5,6,-6],{ends:sides})
}
