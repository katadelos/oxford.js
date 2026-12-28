import {placed} from '../../core/placement.js'
import {face,run,pitch,stack,cream,oak,gilt,trim,slate,iron,brick,pi,sides} from '../../architecture/range.js'
import {recessedShop} from '../../architecture/shopfront.js'
import {streetHouse,slateRoof,sash as doubleHung} from '../../architecture/streetHouse.js'
import {material} from '../../architecture/materials.js'
import {gableFace} from '../../architecture/gable.js'
import {bracket} from '../../architecture/craft/wrought.js'
import {runMoulding} from '../../architecture/geometry/moulding.js'
import {carving} from '../../architecture/ornament/relief.js'
import {archPath} from '../../architecture/profiles.js'
import {buolCorner,block,elevation} from './cornmarket.js'
import {band,archivolt,crown,gallery,flowerBox,eaves} from './cornmarketEastJoinery.js'
import {roebuck} from './cornmarketEastHotel.js'
import {marlborough} from './cornmarketEastChambers.js'
import {corner,chambers,margetts,agent} from './cornmarketEastMarket.js'

// 1911 above Market Street, 1908 below. The later OS plate combines
// holdings. Oxford History, east 13–20 (1876 plan and Salter widths),
// Taunt POX0103736 (1901) for the six houses beside Buol's, checked
// against the opposite oblique 13_20_old and the 16_17_old detail.
const ink='#273734',wine='#662e30',navy='#293946',putty='#e2d4b9'
const plaster=tint=>material('render',tint)
const small={...doubleHung,lights:2},short={...small,height:1.29,rows:3}

const narrow=[
  {id:'cornmarket/20',width:5.16,depth:15.35,eaves:12.183,bays:2,wall:plaster('#d5c4a6'),
    storeys:[{kind:'fan',width:1.312,height:2.487},{...small,height:1.974},{kind:'fan',width:1.253,height:1.648}],
    shop:{name:'STAR & GARTER',trade:'pub',tint:wine,entry:'both',arched:true,style:'oak',return:'square'}},
  {id:'cornmarket/19',width:4.14,depth:13.91,eaves:12.181,bays:1,wall:plaster('#cabb9e'),
    storeys:[{...doubleHung,width:1.914,height:1.798},{...doubleHung,width:1.687,height:1.875},
      {kind:'casement',width:1.71,height:1.24,lights:3,rows:2}],
    shop:{name:'E. ORPWOOD',trade:'saddles',spacing:.64,tint:oak,entry:1,awning:true}},
  // Chavasse is in the directory, but the census describes the Bell as
  // closed. Retain the earlier sign at the beginning of the year.
  {id:'cornmarket/18',width:3.58,depth:13.6,eaves:9.919,bays:1,wall:plaster('#d3c9ae'),
    storeys:[{...doubleHung,width:1.871,height:2.158},{...small,width:1.52,height:1.619}],
    shop:{name:'THE BELL INN',trade:'pub',tint:ink,entry:1,style:'oak',arched:true}},
  // Cummings, The College Stamps of Oxford and Cambridge (1904),
  // advert opposite the Clarendon (IA collegestampsofo00cummrich n130).
  // The two bows, in a roughly 2:1 split, are retained for the 1911 firm.
  {id:'cornmarket/17',width:4.5,depth:11.91,eaves:9.368,wall:plaster('#ddd1b9'),
    shop:{name:'OXFORD GOLDSMITHS',trade:'silver',tint:navy,entry:.356,return:'bow',lights:1,spacing:.51,shelves:3,awning:true}},
  {id:'cornmarket/16',width:4.3,depth:12.36,eaves:10.039,bays:1,wall:material('brick','#a6795c'),
    storeys:[{kind:'segmental',width:2.581,height:2.33,rise:.356,lights:3,bars:1,trim:oak},
      {...doubleHung,width:1.756,height:1.489}],
    shop:{name:'HILLS & SAUNDERS',trade:'photographs',tint:oak,entry:1,spacing:.59}},
  {id:'cornmarket/15',width:4.14,depth:12.12,eaves:10.317,bays:1,wall:plaster('#cfbf9f'),
    storeys:[{kind:'fixed',width:3.467,height:2.204,lights:5,rows:2,trim:oak},
      {kind:'casement',width:3.411,height:1.911,lights:6,rows:3,trim:putty}],
    shop:{name:'G. E. WEEKS & CO.',trade:'bread',tint:ink,awning:true,entry:-1,arched:true}}
]
const lower=[
  {id:'cornmarket/4',width:4.07,depth:10.16,eaves:10.088,wall:plaster('#d5c3a6'),bays:1,
    storeys:[{kind:'fan',width:1.557,height:2.873,lights:3},{...small,width:1.464}],dormers:[0],
    shop:{name:'CITY RESTAURANT',tint:oak,entry:1,trade:'bread',awning:true,lights:3}},
  {id:'cornmarket/3',width:6.79,depth:10.14,eaves:13.423,wall:material('brick','#a46b52'),bays:4,
    storeys:[{...small,height:2.272},{...small,height:1.938},short],
    shop:{name:'HOOKHAM, GADNEY & EMBLING',tint:ink,trade:'tailor',entry:0,return:'bow',handbills:true}},
  {id:'cornmarket/2',width:4.77,depth:10.54,eaves:12.941,wall:plaster('#cbbb9e'),bays:2,
    storeys:[{...small,height:2.126},{...small,height:2.069},short],
    shop:{name:'DAVIS’S FANCY STORES',tint:wine,trade:'toys',entry:1,return:'square',lights:4,shelves:3}}
]

function signboard(f,x,y,label,paint){
  const holder=placed(f,x,0,-pi/2,y+.473)
  bracket(holder,{width:1.238,height:.431})
  const z=.848
  for(const k of sides){
    f.cyl(x,y+.608,z+k*.301,.015,.015,.577,iron,7)
    f.box(x,y+.354*k,z,.128,.048,.946,oak)
    f.box(x,y,z+k*.444,.128,.675,.053,oak)
    f.sign(label,x+k*.044,y,z,.827,.477,paint,gilt,k*pi/2)
  }
  f.box(x,y,z,.082,.683,.901,paint)
}

// In Taunt's photograph the two glazed tiers are under a single steep
// gable. A white central panel separates the flowers from the upper lights.
function goldsmith(s,p,details){
  const h=p.eaves,d=p.depth,w=s.w,rise=2.434
  const f=block(s,p.id,h,d,p.wall.tint,'16–17, POX0103736 (1901). 16_17_old, 1911 directory.',
    {...details,role:'render',roof:{kind:'gable',rise}})
  pitch(face(f,0,-d/2,pi/2),0,h,0,d,w,rise,slate,p.wall,[1])
  const gable=face(f,0,0)
  gableFace(gable,{width:w,base:h,eaves:h,rise,wall:p.wall})
  const g=elevation(f.model,'gable',gable,{width:w,base:h,top:h+rise})
  g.opening({id:'loft',kind:'casement',x:0,y:h+.661,width:1.087,height:.915,rows:3,lights:2,trim:oak})
  for(const k of sides){
    f.beam(k*(w/2+.112),h-.126,.161,0,h+rise+.069,.161,.165,oak)
    f.beam(k*(w/2-.191),h+.026,.154,0,h+rise-.202,.154,.063,putty)
    f.box(k*.887,h+.585,.069,.115,1.216,.152,oak)
    f.beam(k*1.769,h+.03,.071,k*.94,h+.816,.071,.092,oak)
    f.box(k*1.753,6.682,.041,.134,5.428,.177,oak)
  }
  f.box(0,h,.108,w,.211,.295,oak)
  f.box(0,h+rise-.539,.064,.15,1.201,.166,oak)
  f.bay({id:'oriel',width:3.31,frontWidth:2.28,projection:.677,lights:2,columns:2,rows:4,
    returnColumns:2,surround:oak,trim:putty,base:3.76,top:9.218,courses:[6.551],
    tiers:[{y:5.186,height:2.277},{y:8.012,height:1.949,apron:{wall:p.wall,base:6.672,top:6.889}}]})
  for(const y of [3.928,6.695])flowerBox(f,0,y,.834,2.233)
  stack(f,1.046,11.082,-5.39,3,brick)
  return f
}

function upper(plot,from,to){
  const {id,width,shop,eaves:h,...house}=plot
  const gold=id==='cornmarket/17',pub=id==='cornmarket/20',saddle=id==='cornmarket/19'
  const details={period:1911,frontDepth:.851,
    source:'Oxford History, Cornmarket east 13–20, 1876 plan, 1772 widths and directory entries. Taunt POX0103736, 1901. 13_20_old.',
    inferred:'Earlier widths apportioned from the Buol party wall. Rear ranges, lost window divisions, colours and stock.'}
  const f=gold?goldsmith(run(...from,...to),plot,details):streetHouse({...house,id,eaves:h,from,to,...details,
    roof:{...slateRoof,rise:2.29,stacks:saddle?[]:[1],parapet:false}}).front
  recessedShop(f,{id:'case',base:gold?-1.04:-1.42,setback:.608,shop})
  if(gold)return
  const w=f.w,step=(h-3.61)/house.storeys.length
  if(pub||saddle){
    eaves(f,h,pub?-1:1)
    for(const y of [6.437,9.367])band(f,y,w)
    const count=Math.round(w/.369)
    for(let i=0;i<count;i++){
      const x=w*((i+.5)/count-.5)
      f.box(x,h-.429,.112,.167,.282,.257,trim)
      f.box(x,h-.361,.186,.186,.12,.185,trim)
    }
    if(pub){
      for(const k of sides){
        const x=k*w/4
        for(const j of [0,2]){
          const {width,height}=house.storeys[j]
          archivolt(f,x,3.61+step*(j+.5)+(height-width)/2,width,width/2)
        }
        band(f,3.61+step*1.5+1.087,1.717,x)
        for(const j of [-1,0,1])f.box(x+j*.322,6.32,.127,.129,.218,.202,trim)
        const blind=face(f,x,0)
        blind.box(0,4.798,.339,1.411,1.319,.068,'#cebc98',0,0,-.417)
        blind.box(0,5.396,.059,1.511,.077,.139,oak)
        for(const side of sides)blind.beam(side*.66,4.038,.045,side*.66,4.207,.592,.023,iron)
      }
    }else{
      band(f,9.079,2.114,0,trim,crown)
      for(const y of [5.96,8.864])f.box(0,y,.053,2.042,.083,.139,trim)
    }
  }else if(id==='cornmarket/18'){
    // Stepped shoulders with the inn name between the two windows.
    f.box(0,h+.292,0,w,.684,.29,plot.wall)
    f.box(0,h+.819,0,w-.683,.435,.289,plot.wall)
    band(f,h+.966,w-.631)
    for(const k of sides)band(f,h+.563,.448,k*(w/2-.196))
    f.box(0,6.789,.102,w,.593,.238,ink)
    f.sign('BELL INN',0,6.789,.226,w-.291,.508,ink,cream)
    signboard(f,w/2-.231,4.789,'BELL',ink)
    flowerBox(f,0,3.991,.164,2.079)
  }else if(id==='cornmarket/16'){
    eaves(f,h,-1)
    archivolt(f,0,3.61+step/2+1.165-.356,2.581,.356)
    band(f,3.821,2.918)
    band(f,9.29,2.092)
    f.box(0,6.807,.102,w,.53,.318,oak)
    f.sign('PHOTOGRAPHIC ARTISTS',0,6.807,.27,w-.31,.367,oak,gilt)
  }else{
    eaves(f,h)
    const panel=carving(f,{colour:ink})
    panel.slab([[-1.821,6.591],...archPath(0,6.951,1.821,.402,false),[1.821,6.591]],0,.252)
    archivolt(f,0,6.951,3.642,.402,oak)
    f.sign('G. E. WEEKS & CO.',0,6.871,.266,3.491,.435,ink,gilt)
    for(let j=-2;j<=2;j++)f.box(j*.651,8.617,.012,.052,1.943,.116,putty)
  }
}

function carfax(plot,from,to){
  const {id,width,shop,eaves:h,dormers,...house}=plot
  const {front:f}=streetHouse({...house,id,eaves:h,period:1908,from,to,frontDepth:.884,
    roof:{...slateRoof,rise:2.432,dormers,parapet:false},
    source:'Oxford History, Cornmarket east 2–4 and old view 8288, c.1908 north from Carfax. POX0104085 at No. 4.',
    inferred:'Widths divided from OS frontage and visible bays. Sash divisions, shop returns and rear depths.'})
  recessedShop(f,{id:'case',setback:.646,shop})
  const step=(h-3.61)/house.storeys.length,w=f.w
  if(id==='cornmarket/4'){
    const spring=3.61+step/2+1.4365-.7785
    archivolt(f,0,spring,1.557,.7785)
    for(const k of sides)f.opening({id:'side-'+k,x:k*1.147,y:spring-1.047,width:.481,height:2.094,kind:'sash',lights:1,rows:4})
    f.box(0,h-.062,.044,w,.654,.389,ink)
    f.sign('CITY RESTAURANT',0,h-.063,.245,w-.211,.512,ink,cream)
    band(f,h+.247,w)
    signboard(f,-1.63,4.186,'CITY',oak)
  }else if(id==='cornmarket/3'){
    gallery(f,{depth:1.053,y:3.822,height:.887})
    for(const y of [6.974,10.01])f.box(0,y,.032,w,.219,.194,trim)
    eaves(f,h)
    for(const k of sides)f.box(k*(w/2-.119),8.598,.063,.213,9.63,.179,house.wall)
    for(let i=0;i<22;i++)f.box(w*((i+.5)/22-.5),h-.362,.127,.154,.191,.215,trim)
  }else{
    eaves(f,h,-1)
    for(const k of sides)for(const j of [0,1]){
      const x=k*w/4,y=3.61+step*(j+.5)+house.storeys[j].height/2
      band(f,y+.159,1.783,x)
      runMoulding(f,{path:[[x-.691,y,.03],[x+.691,y,.03]],colour:trim,
        section:[[-.036,0],[.042,0],[.121,.129],[.121,.169],[-.036,.169]]})
    }
    f.box(0,h+.124,0,w,.29,.361,house.wall)
    band(f,h+.235)
  }
}
export const cornmarketEastIds=[...narrow.map(p=>p.id),chambers.id,margetts.id,
  'cornmarket/11','cornmarket/8-10','cornmarket/6-7',...lower.map(p=>p.id)]
export function cornmarketEast(only){
  const wants=id=>!only||id===only
  // Salter's 1772 frontages in yards, feet and inches, converted to
  // metres. The remainder at Market Street belongs to the rebuilt corner.
  const [a,b]=buolCorner,length=Math.hypot(307-a,224-b)
  // The road turns gradually south of Buol's. Carry its party wall
  // into the first plot, losing about eight inches halfway along the row.
  // Each individual house still has a straight, rigid frontage.
  const point=x=>{
    const t=x/length,offset=.21*Math.sin(Math.PI*t)
    return [a+(307-a)*t-.926*offset,b+(224-b)*t+.376*offset]
  }
  let edge=0
  for(const plot of narrow){
    if(wants(plot.id))upper(plot,point(edge),point(edge+plot.width))
    edge+=plot.width
  }
  if(wants(chambers.id))corner(run(...point(edge),307,224),chambers,1,'TWINING  •  WINES','beer',ink)
  if(wants(margetts.id))corner(run(311,232,313.07,237.78),margetts,-1,'MARGETTS','hats',wine)
  if(wants('cornmarket/11'))agent(run(313.07,237.78,314.8,242.6))
  if(wants('cornmarket/8-10'))roebuck(run(314.8,242.6,322,262.5))
  if(wants('cornmarket/6-7'))marlborough(run(322,262.5,326.5,276.9))
  // Leave the Golden Cross entry open between 6 and 4.
  const total=lower.reduce((n,p)=>n+p.width,0)
  const foot=x=>[327.6+5*x/total,280.2+14.8*x/total]
  edge=0
  for(const plot of lower){
    if(wants(plot.id))carfax(plot,foot(edge),foot(edge+plot.width))
    edge+=plot.width
  }
}
