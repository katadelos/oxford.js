import * as T from 'three'
import {ivy} from '../../landscape/shoots.js'
import {stoneLight} from '../../architecture/stoneRange.js'
import {stoneBed,stoneSteps} from '../../architecture/masonry/jointedStone.js'
import {handrail} from '../../architecture/circulation/stairs.js'
import {spear} from '../../architecture/craft/wrought.js'
import {sweep} from '../../architecture/geometry/surfaces.js'
import {mouldings} from '../../architecture/nearby.js'
import {storeyLight} from '../../architecture/streetHouse.js'
import {shopHeight} from '../../architecture/shopfront.js'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {gableFace} from '../../architecture/gable.js'
import {run,face,pitch,pi,sides as both} from '../../architecture/range.js'
import {facingDepth} from '../../core/facade.js'

const ash='#bfad8d',stone='#d6c5a5',trim='#e1d6bd',old='#a9977a',brick='#965f48',roof='#5c5954'
const oak='#553929',dark='#342e27',pane='#39474d',gilt='#d5b577',red='#71362d',green='#294439'
const ink='#283337',blue='#284856',brown='#704530',plaster='#d6c9b4'
const render=tint=>material('render',tint),ashlar=tint=>material('ashlar',tint)
const slate=material('slate',roof),tile=material('slate','#76624f')
const glass=material('glass',pane),sill=ashlar(stone),joinery=material('paint',trim)
const masonry=material('brick',brick)
const sash={kind:'sash',lights:2,rows:2,trim:joinery,sill,glass}

// 1897 throughout. Oxford History, The High, north side, individual
// addresses and occupier lists. Salter's 1772 widths are weights within
// the corresponding 25-inch OS runs, measured left to right from outside.
// The four covered passages have their own spans and no ground obstacle.
function shop(name,trade,tint,entry=-1,awning=false){
  return {name,trade,tint,entry,awning}
}
const westShops=[
  {id:'high-street/33',weight:6.37,depth:13.9,eaves:9.32,bays:2,levels:2,wall:render('#d6d2c7'),
    shop:{...shop('JAMES THORNTON','books',green),entry:'both',return:'square'}},
  {id:'high-street/34',weight:7.32,depth:13.71,eaves:12.21,bays:3,levels:3,wall:render('#b9b49c'),
    shop:{...shop('H. W. TAUNT & CO.','photographs',ink,0,true),lights:2,spacing:.48}},
  // Both historic numbers share the decorator's premises by 1894.
  {id:'high-street/35-36',weight:6.76,depth:14.35,eaves:11.46,bays:2,levels:3,wall:render('#cda997'),
    projection:.39,shop:shop('J. PEATTIE','paint',brown,0)},
  {id:'high-street/37',weight:4.47,depth:15.16,eaves:6.64,bays:1,levels:1,wall:render(plaster),
    gable:3.998,oriel:1,shop:shop('JOHN ROGERS','clock',ink,0,true)},
  {id:'high-street/38',weight:4.37,depth:15.41,eaves:6.64,bays:1,levels:1,wall:render(plaster),
    gable:3.998,oriel:-1,shop:shop('J. MITCHELL & CO.','beer',green,0,true)}
]
const postOffice=[
  {id:'high-street/39',weight:4.26,depth:9.24,eaves:8.87,bays:2,levels:2,wall:render('#d9d3bf'),
    side:{id:'queens-lane',end:-1},shop:shop('HIGH STREET POST OFFICE','post',red,-1,true)},
  {id:'high-street/40',weight:4.28,depth:9.24,eaves:8.87,bays:2,levels:2,wall:render('#d9d3bf'),
    shop:{tint:green,entry:-1,shuttered:true}},
  {id:'high-street/41',weight:6.45,depth:9.24,eaves:8.87,bays:3,levels:2,wall:render('#d9d3bf'),
    shop:shop('M. C. BICKMORE','antiques',brown)}
]
const linkLodgings=[
  {id:'high-street/42',weight:4.14,depth:16.53,eaves:9.01,bays:1,levels:2,wall:render(plaster),
    gable:3.87,projection:.61,boxBay:true,shop:shop('J. H. HILL','drugs',green)},
  {id:'high-street/42-43-passage',passage:true,weight:1.17,depth:13.21,eaves:9.01,wall:render(plaster)},
  {id:'high-street/43',weight:5.23,depth:13.21,eaves:9.01,bays:1,levels:2,wall:render(plaster),
    gable:3.87,projection:.61,boxBay:true,shop:shop('E. BEESLEY','paper',red,1)}
]
const laneWidth=Math.hypot(855.89-846.04,238.82-236.22)*1.17/10.54

// POX0600126 and 127 (1949) precede the 1968/75 replacements.
// Use the paired pointed gables and stone triplets, not the later
// shop signs. Carry the party line and lodging width from the OS.
const minty=[
  {id:'high-street/44',weight:5.27,depth:17.67,eaves:9.56,bays:1,levels:2,wall:ashlar(ash),gable:2.61,
    shop:{...shop('N. E. MINTY','chair',blue,1),font:'roman',lights:1}},
  {id:'high-street/45',weight:5.04,depth:19.01,eaves:9.56,bays:1,levels:2,wall:ashlar(ash),gable:2.61,
    shop:{...shop('CABINET MAKER','chair',blue),font:'roman',lights:1}},
  {id:'high-street/46',weight:7.49,depth:14.28,eaves:11.62,bays:3,levels:3,wall:render('#c3bca8'),
    shop:{tint:ink,entry:-1,shuttered:true}},
  {id:'high-street/47',weight:2.01,depth:11.93,eaves:11.62,bays:1,levels:3,wall:render('#c3bca8'),use:'lodgings'},
  {id:'high-street/48',weight:9.52,depth:12.16,eaves:12.01,bays:4,levels:3,wall:render(plaster),use:'house'}
]
// Jackson's Oxford Journal, 25 Nov 1899, “Old Houses, High Street”.
// The six earlier frontages precede the 1900–01 rebuilding. 49A was
// behind 49. The illustration shows the projecting lights at 54.
const oldHouses=[
  {id:'high-street/49',weight:3.92,depth:14.03,eaves:9.37,bays:2,levels:2,wall:render(plaster),
    gable:2.63,shop:shop('J. GODDARD','antiques',green)},
  {id:'high-street/coach-and-horses',passage:true,sign:'COACH & HORSES',weight:1.52,depth:10.83,eaves:9.37,wall:render(plaster)},
  {id:'high-street/50',weight:3.58,depth:11.16,eaves:9.49,bays:1,levels:2,wall:render('#cbb9a0'),
    gable:2.83,shop:shop('F. W. JEFFS','barber',red)},
  {id:'high-street/51',weight:4.61,depth:10.12,eaves:9.55,bays:1,levels:2,wall:render('#d7ccb6'),
    gable:2.96,shop:shop('HINE & SON','tailor',ink,-1,true)},
  {id:'high-street/light-horseman',passage:true,weight:1.53,depth:9.97,eaves:9.55,wall:render('#d7ccb6')},
  {id:'high-street/52',weight:4.66,depth:12.86,eaves:9.67,bays:1,levels:2,wall:render(plaster),
    gable:2.63,shop:shop('LIGHT HORSEMAN','pub',red)},
  {id:'high-street/53',weight:4.52,depth:11.22,eaves:9.68,bays:1,levels:2,wall:render('#b9ac94'),projection:.49,
    shop:{...shop('T. FENEMORE','iron',green),lights:6,return:'square'}},
  {id:'high-street/54',weight:8.46,depth:13.41,eaves:9.96,bays:2,levels:2,wall:render('#c7ad94'),
    gable:3.28,projection:.61,use:'lodgings'}
]
const eastGate=[
  {id:'high-street/55',weight:5.56,depth:14.29,eaves:10.11,bays:2,levels:2,wall:render(plaster),use:'lodgings'},
  {id:'high-street/56',weight:5.69,depth:12.05,eaves:10.46,bays:2,levels:2,wall:render('#b19d87'),
    shop:shop('A. E. STEW','cloth',red,-1,'striped')},
  {id:'high-street/56-57-passage',passage:true,weight:1.61,depth:10.14,eaves:10.46,wall:render('#b19d87')},
  {id:'high-street/57',weight:5.35,depth:11.49,eaves:11.58,bays:1,levels:3,wall:ashlar(ash),
    shop:shop('A. W. BRAZIER','chair',ink)},
  {id:'high-street/58',weight:6.24,depth:11.86,eaves:11.62,bays:2,levels:3,wall:ashlar(stone),use:'lodgings'},
  {id:'high-street/59',weight:7.4,depth:11.86,eaves:11.62,bays:3,levels:3,wall:ashlar(stone),use:'house'},
  {id:'high-street/60',weight:4.45,depth:12.73,eaves:10.43,bays:1,levels:2,wall:render('#beab90'),
    side:{id:'longwall',end:1,door:-2.32},shop:shop('W. R. BOWDEN','paper',blue)}
]

// The French sisters shared No. 39 between the post office and a
// millinery. The sign and pale blind show in Oxford History's postcard
// detail. The painted notices, slot and arrangement of hats are inferred.
const gold={ornament:gilt},ebony={ornament:dark},ivory={ornament:trim}
function fitShop(f,spec){
  const {trade}=spec,w=f.w
  f.shop(spec)
  if(trade==='pub'){
    // The two lines of lettering and the vertical divisions of Ward's
    // bar are visible at the left edge of POX0103631.
    f.sign('OXFORD BREWERY LTD.',0,2.743,.691,w-.627,.215,spec.tint,trim)
  }
  if(trade==='iron'){
    const span=w-1.604
    for(const y of [1.432,2.033])f.box(.592,y,.658,span,.037,.051,ebony)
  }
  if(trade==='post'){
    const u=.133-w/2
    f.box(u,3.886,.934,.113,.096,1.775,ebony)
    f.beam(u,4.473,.55,u,3.914,1.68,.043,ebony)
    f.box(u,4.194,.54,.117,.658,.089,ebony)
    f.box(u,1.29,.713,.213,.428,.074,{ornament:red})
    f.box(u,1.419,.756,.175,.044,.027,gold)
    f.box(u,1.397,.768,.143,.017,.013,ebony)
    f.box(u,1.24,.759,.136,.173,.019,ivory)
    for(const k of both)f.sign('POST OFFICE',u+k*.037,3.496,1.336,1.439,.49,red,trim,k*pi/2)
  }
  if(trade==='barber'){
    const u=.125-w/2
    for(const y of [1.205,2.703])f.box(u,y,.769,.067,.067,.269,ebony)
    f.cyl(u,1.954,.891,.068,.068,1.52,ivory,8)
    const quad=mouldings(f),paint=new T.Color(red)
    let last
    for(let i=0;i<=50;i++){
      const t=pi*i/5,y=1.201+i*.0277
      const x=u+.073*Math.sin(t),z=.891+.073*Math.cos(t)
      const next=[[x,y,z],[x,y+.117,z]]
      if(last)quad(paint,last[0],next[0],next[1],last[1])
      last=next
    }
    f.cyl(u,2.758,.891,.092,.092,.108,gold,8)
  }
}

function chimney(f,x,d,y,c){
  f.box(x,y-.33,-d,.74,2.94,1.25,c)
  f.box(x,y+1.19,-d,.91,.19,1.36,sill)
  for(const k of both){
    f.cyl(x,y+1.58,-d+k*.35,.155,.197,.68,brick,8)
    f.flue(x,y+1.92,-d+k*.35)
  }
}

function streetRange(f,record){
  const {depth,eaves,wall,roof}=record
  const width=f.w,base=-1.04
  const b=building(f,{...record,width,base,period:1897})
  pitch(f,0,eaves,-depth/2,width,depth,roof.rise,roof.cover,wall)
  if(record.passage){
    // Bridge the entry without adding a footprint across the path.
    f.box(0,(eaves+3.01)/2,-depth/2,width,eaves-3.01,depth,wall)
    const joists=record.number!==56
    f.box(0,joists?3.018:2.96,-depth/2,width,joists?.086:.139,depth,old)
    b.part('way',{kind:'passage',x:0,y:1.445,width,height:2.89,depth})
    // Joists stop at the two party walls. The empty span and the walking
    // level are still those of the survey, including at the shop cheeks.
    if(record.id==='high-street/42-43-passage')
      for(const y of [6.28,8.937])cornice(f,y,.207,trim)
    if(joists){
      for(let i=0;i<depth-.2;i+=1.28)f.box(0,2.943,-i-.151,width,.101,.151,oak)
      for(const k of both){
        f.box(k*(width/2+.044),1.407,-.244,.081,2.92,.48,old)
        f.box(k*(width/2+.044),2.699,-depth/2,.088,.29,depth,oak)
      }
      const lintel=b.elevation('front',f,{base:2.89})
      lintel.box(0,2.985,.013,width,.182,.202,oak)
      lintel.box(0,3.121,.052,width,.091,.269,sill)
    }
    if(record.sign)f.sign(record.sign,0,3.4,.21,width+.81,.47,red,gilt)
    return
  }
  f.block(0,-depth/2,width,depth)
  if(record.shop){
    // On the narrow flags between Queen's and Longwall the OS line is
    // the face of the cases. Step the backing in under the upper wall.
    const set=record.setback,head=shopHeight
    // A full-height core also blocks distant scenery at pedestrian height.
    f.box(0,(eaves+base)/2,-(depth+set+facingDepth)/2,width,eaves-base,depth-set-facingDepth,wall)
    f.box(0,(eaves+head)/2,-facingDepth-set/2,width,eaves-head,set,wall)
    return {b,ground:b.elevation('front',face(f,0,-set),{skin:true,top:head}),
      front:b.elevation('upper',f,{base:head,skin:true})}
  }
  f.box(0,(eaves+base)/2,-(depth+facingDepth)/2,width,eaves-base,depth-facingDepth,wall)
  // POX0103631 shows exposed brick from the threshold to the beam.
  if(record.number===54)return {b,
    front:b.elevation('front',f,{skin:true,top:3.424,wall:material('brick','#a58167')}),
    upper:b.elevation('upper',f,{skin:true,base:3.424})}
  return {b,front:b.elevation('front',f,{skin:true})}
}

function attic(b,f,x,width,{eaves,gable:rise,wall,oriel,boxBay,number},i){
  // At 37 and 38 the attic windows sit in straight-sided cheeks.
  // The two gables stand close together under the bargeboards.
  const shoulder=oriel?2.18:boxBay?.77:0
  // The paired cheeks meet over the lane. Each half projects half
  // the measured intervening span, leaving the covered way below.
  const bridge=boxBay?laneWidth/2:0
  const base=eaves-.08,span=oriel?width*.716:width+bridge-(boxBay?0:.12)
  const pitchBase=base+shoulder,rake=rise-shoulder
  const p=face(f,x+(number===42?1:-1)*bridge/2,boxBay?0:.24)
  // The upper light sits in the leaf of the projecting gable, not
  // the main street wall. The pitched roof stops behind the bargeboards.
  const leaf=oriel||boxBay?0:facingDepth
  if(shoulder)p.box(0,base+shoulder/2,-1.91,span,shoulder,3.82,wall)
  p.gable(0,pitchBase,-1.91-leaf/2,3.82-leaf,rake,span,wall,pi/2)
  for(const k of both){
    p.box(k*span/4,pitchBase+rake/2,-1.9,Math.hypot(span/2,rake)+.17,.134,3.91,slate,0,-k*Math.atan2(2*rake,span))
    const edge=oriel||boxBay?ink:number===54?oak:stone
    p.beam(k*span/2,pitchBase,.06,0,base+rise,.06,.141,edge)
    if(number<=54)p.beam(k*span/2,pitchBase+.045,.132,0,base+rise+.045,.132,.043,edge)
  }
  if(boxBay)return // third sash tier continues up the gable face
  const g=b.elevation('gable-'+(i+1),p,{width:span,base,top:base+rise,wall})
  if(oriel){
    g.bay({id:'oriel',x:0,y:eaves+1.451,width:2.35,height:1.264,frontWidth:1.45,
      projection:.48,lights:3,columns:2,returnColumns:2,rows:4,
      joinery:'casement',surround:ink,trim,brackets:true})
    p.box(0,eaves+2.108,.071,span+.07,.083,.154,ink)
    for(const k of both){
      const x=k*.59
      p.beam(x,eaves+.189,.039,x,eaves+.688,.422,.116,ink)
      p.box(x,eaves+.378,.07,.138,.514,.148,ink)
      for(let i=0;i<6;i++){
        const t=i*pi/3
        p.box(x+.047*Math.cos(t),eaves+.537+.047*Math.sin(t),.352,.046,.046,.043,ebony)
      }
    }
  }else{
    gableFace(g,{width:span,base,eaves:base,rise,wall})
    if(number===44||number===45){
      for(let j=-1;j<=1;j++)g.opening({...sash,id:'attic-'+(j+2),x:j*.474,
        y:eaves+.67,width:.36,height:1.12,lights:1,rows:3})
      return
    }
    const w=Math.min(1.72,span*.43)
    if(number===54){
      for(const k of both){
        p.box(k*.53,eaves-.037,.159,.118,.32,.335,oak)
        p.beam(k*.53,eaves-.328,.042,k*.53,eaves+.094,.342,.088,oak)
      }
      p.box(0,eaves+.081,.163,w+.26,.114,.406,oak)
    }
    g.opening({...sash,id:'attic',x:0,y:eaves+.75,width:w,height:1.21,
      lights:number===54?4:w>1.1?3:2,rows:number===54?3:2})
  }
}

// Oxford History, north side. The 1834 engraving shows the projecting
// fronts of 35–38. Use the surviving boxes to interpret the divisions,
// the 2018 view for 42–43, and the 1899 drawing for the lost No. 54.
function projectingLights(f,record,x,i,spacing,floor){
  const {boxBay,oriel,eaves,projection,levels,wall,number}=record
  const id='bay-'+(i+1)
  if(oriel){
    f.bay({id,x,y:5.08,height:2.39,width:2.75,frontWidth:1.64,projection:.52,
      lights:1,columns:4,returnColumns:2,rows:4,surround:ink,trim})
    return
  }
  const tiers=Array.from({length:levels},(_,j)=>({y:3.54+(j+.47)*floor,height:.62*floor}))
  // POX0103631 (1890s). The ironmonger's narrow stacked square lights
  // stand hard left of the ivy. Next door two independent cant bays sit
  // below broader small-pane boxes with deep, tapered timber aprons.
  if(number===53){
    f.bay({id,x:-.49,width:1.59,projection,tiers:[{y:4.99,height:2.04},{y:7.58,height:1.99}],
      lights:2,columns:2,returnColumns:2,rows:4,surround:wall.tint,trim,top:8.99})
    cornice(f,9.03,.6,oak)
    ivy(f,[[1.66,5.36,.065,.209,1.765],[1.45,7.376,.087,.496,1.367],
      [1.173,7.706,.094,.623,.699],[.908,8.452,.089,.623,.439],[1.554,8.607,.089,.518,.322]])
    return
  }
  if(number===54){
    const width=spacing*.64
    f.bay({id,x,y:4.986,height:2.17,width,frontWidth:width*.56,projection,
      lights:1,columns:3,returnColumns:2,rows:4,surround:wall.tint,trim})
    f.bay({id:id+'-box',x,y:8.039,height:2.115,width:width*.966,projection:.38,
      base:6.767,top:9.462,lights:3,columns:2,rows:5,joinery:'casement',surround:wall.tint,trim})
    const quad=mouldings(f),c=new T.Color(wall.tint)
    let last
    for(const [y,d,a] of [[6.23,.05,.43],[6.46,.19,.458],[6.767,.38,.483]]){
      const u=width*a,next=[[x-u,y,0],[x-u,y,d],[x+u,y,d],[x+u,y,0]]
      if(last)for(let j=0;j<3;j++)quad(c,last[j],last[j+1],next[j+1],next[j])
      last=next
    }
    return
  }
  if(boxBay){
    tiers[0]={y:5.096,height:1.755}
    tiers[1]={y:7.786,height:1.74}
    tiers.push({y:eaves+1.127,height:1.571})
    const width=Math.min(2.85,spacing*.61)
    f.bay({id,x,width,projection,tiers,base:shopHeight,courses:[6.28,8.937],lights:2,columns:3,rows:4,surround:wall.tint,trim})
    for(const {y,height} of tiers)f.box(x,y-height/2-.045,projection+.078,width+.17,.056,.051,ebony)
    return
  }
  const width=Math.min(2.47,spacing*.71)
  if(record.gable){
    f.bay({id,x,width,frontWidth:width*.58,projection,tiers,lights:2,columns:2,
      returnColumns:2,rows:4,surround:wall.tint,trim})
  }else{
    const frontWidth=width*.455
    f.bay({id,x,width,frontWidth,projection,tiers,lights:1,columns:3,
      returnColumns:2,rows:4,surround:wall.tint,trim})
    // Black iron guards follow each canted sill at Peattie's.
    for(const {y,height} of tiers){
      const sill=y-height/2
      for(const k of both)f.box(x+k*frontWidth/2,sill+.073,projection+.122,.027,.256,.032,ebony)
      for(const level of [sill+.033,sill+.149]){
        f.box(x,level,projection+.122,frontWidth,.026,.027,ebony)
        for(const k of both)f.beam(x+k*frontWidth/2,level,projection+.122,x+k*(width/2+.16),level,.017,.026,ebony)
      }
    }
  }
}

// Exposed underside, cyma, drip and weathering swept in one relief
// batch. Each tier can continue across party lines without end blocks.
function cornice(f,y,d,colour,width=f.w,x=0){
  const quad=mouldings(f),c=new T.Color(colour),u=x-width/2,v=x+width/2
  let last
  for(const [a,b] of [[0,-.14],[.37,-.14],[.37,-.099],[.46,-.083],[.55,-.048],
    [.62,.004],[.91,.004],[.91,.03],[1,.041],[1,.108],[0,.145]]){
    const next=[[u,y+b,d*a],[v,y+b,d*a]]
    if(last)quad(c,last[0],last[1],next[1],next[0])
    last=next
  }
}

// Sash centres, opening heights and widths. Oxford History's 2018 front
// views of 33, 34, 39–41 and 48, scaled to Salter widths. The eaves
// and the blind side of the houses are less secure. The pre-demolition
// sketch gives the relative vertical proportions along 49–52.
const postLights=[[4.976,1.81,1.038,true],[7.434,1.628,1.032]]
const sashTiers={
  33:[[4.944,2.146,1.36],[7.13,1.51,1.159]],
  34:[[5.061,2.335,1.34,true],[8.142,1.919,1.331],[10.841,1.612,1.302]],
  39:postLights,40:postLights,41:postLights,
  46:[[5.14,2.059,1.18],[7.985,1.895,1.148],[10.523,1.436,1.123]],
  47:[[5.136,1.99,1.145,true],[8.05,1.942,1.115],[10.52,1.445,1.085]],
  48:[[4.985,2.09,1.201],[7.964,1.832,1.199,true],[10.648,1.512,1.155]],
  49:[[5.112,2.053,1.107],[7.908,1.76,1.032]],
  50:[[5.152,2.145,1.494],[7.961,1.8,1.427]],
  51:[[5.211,2.215,1.699],[8.027,1.831,1.623]],
  52:[[5.306,2.373,1.686],[8.11,1.912,1.645]]
}

function sashStack(f,number,i,x){
  const tiers=sashTiers[number]
  if(number===33)x*=.649
  if(number===34)x*=.883
  for(const [j,[y,height,width,hood]] of tiers.entries()){
    const head=y+height/2,foot=y-height/2
    storeyLight(f,j,i,{...sash,x,y,height,width,lights:number>=49?2:3,rows:4})
    if(hood)cornice(f,head+.153,.236,stone,width+.431,x)
    else f.box(x,head+.041,.032,width+.135,.063,.106,ivory)
    f.box(x,foot-.068,.117,width+.167,.062,.105,number<=34?ebony:sill)
  }
}

function rainHead(f,x,y,bottom){
  const iron='#383733'
  f.cyl(x,(bottom+y)/2,.12,.07,.07,y-bottom,iron,8)
  for(let v=bottom+.36;v<y-.4;v+=1.824){
    f.box(x,v,.064,.242,.066,.09,ebony)
    f.cyl(x,v,.12,.091,.094,.111,ebony,8)
  }
  for(const [dy,a,b,h] of [[0,.114,.102,.067],[.153,.186,.098,.253],[.292,.208,.208,.048],[.341,.198,.186,.054]])
    f.cyl(x,y+dy,.12,a,b,h,iron,10)
}

// The two dentilled eaves at Taunt's and Queen's Lane and the wider
// spaced modillions over Rice's house are visible from the pavement.
function highEaves(f,{number:n,eaves:h,wall}){
  const w=f.w
  if(n===33||n===34||n===35){
    f.box(0,h+.27,-.078,w,.583,.239,wall)
    f.box(0,h+.59,-.062,w,.062,.319,roof)
  }
  cornice(f,h,.449,trim)
  if(n===34||n>=39&&n<=41||n===48){
    const count=Math.round(w/(n===34?.295:n===48?.39:.325))
    for(let i=0;i<count;i++)
      f.box(w*((i+.5)/count-.5),h-.076,.236,.117,.142,.221,ivory)
  }
  if(n===33||n===48)rainHead(f,0,h-(n===33?1.14:.485),n===48?3.259:shopHeight)
  if(n===34||n===40)rainHead(f,w/2-.078,h-.514,shopHeight)
  if(n===47||n===48)cornice(f,6.356,.263,stone)
  if(n===47)cornice(f,9.365,.222,stone)
}

function frontage(f,record){
  const range=streetRange(f,record)
  if(!range)return
  const {front,b}=range,{eaves:h,depth,roof,bays,levels,projection,side,shop}=record
  const w=f.w,spacing=w/bays,floor=(h-3.54)/levels
  for(let i=0;i<bays;i++){
    const x=record.oriel?record.oriel*w*.142:record.boxBay?(record.number===42?1:-1)*laneWidth/4:spacing*(i+.5)-w/2
    if(record.number===44||record.number===45){
      for(const j of [0,1]){
        const y=j?8.11:5.36,height=j?1.93:2.28
        for(let k=-1;k<=1;k++)storeyLight(front,j,k+1,{...sash,x:k*.858,y,width:.695,height,lights:1})
        front.box(0,y-height/2-.075,.052,2.781,.128,.241,sill)
        for(let k=-1.5;k<=1.5;k++)
          front.box(k*.858,y,.038,.146,height+.178,.162,sill)
        cornice(f,y+height/2+.1,.175,stone,2.807)
      }
    }else if(projection||record.oriel)projectingLights(range.upper??front,record,x,i,spacing,floor)
    else if(sashTiers[record.number])sashStack(front,record.number,i,x)
    else for(let j=0;j<levels;j++){
      const y=3.54+(j+.47)*floor,height=.62*floor
      const width=Math.min(1.38,spacing*.56)
      storeyLight(front,j,i,{...sash,x,y,width,height,rows:height>2.08?4:2})
      front.box(x,y+height/2+.052,.028,width+.19,.094,.196,sill)
    }
    if(record.gable)attic(b,f,record.boxBay?0:x,spacing,record,i)
  }
  if(record.oriel){
    cornice(f,6.59,.206,oak)
    if(record.oriel===1)rainHead(f,w/2-.079,6.114,shopHeight)
  }
  if(record.number===42)rainHead(f,w/2-.074,8.406,shopHeight)
  if(record.number===54)rainHead(f,0,9.797,3.58)
  if(record.boxBay)for(const y of [6.28,8.937])cornice(f,y,.207,trim)
  if(record.number===54){
    cornice(f,9.541,.537,oak)
    cornice(f,3.481,.29,stone)
  }
  if(!record.gable&&record.number<=54)highEaves(f,record)
  else if(!record.gable){
    f.box(0,h,.017,w,.37,.38,sill)
    f.box(0,h+.226,.12,w+.042,.104,.51,trim)
  }
  chimney(f,w/2-.55,depth*.55,h+roof.rise,masonry)
  if(shop)fitShop(range.ground,shop)
  else{
    const rice=record.number===48
    const x=rice?0:Math.min(1-w/2,0)
    front.door({id:'entrance',x,width:1.07,height:2.13,sill:.1,paint:oak,trim,
      fanlight:rice?'festoon':'square',fanHeight:rice?.629:.44})
    if(rice){
      for(const k of both){
        front.box(k*.814,1.54,.101,.209,3.093,.29,sill)
        front.box(k*.814,.245,.118,.318,.539,.357,sill)
        front.box(k*.814,2.949,.111,.343,.188,.383,sill)
      }
      cornice(f,3.214,.461,trim,2.282)
    }
    const count=rice?4:projection?bays:Math.floor((w-2)/1.79)
    for(let i=0;i<count;i++)front.opening({...sash,id:'ground-'+(i+1),
      x:rice?[-.386,-.188,.188,.386][i]*w:record.number===54?(i-.5)*spacing+.63:2-w/2+(w-2)*(i+.5)/count,
      y:1.91,width:1.18,height:1.87,lights:rice||record.number===54?3:2,rows:record.number<=54?4:2})
    front.box(0,3.18,.094,w,.2,.32,sill)
  }
  if(side){
    const end=side.end
    const g=b.elevation(side.id,face(f,end*w/2,-depth/2,end*pi/2),{width:depth})
    for(let i=-1;i<=1;i++)for(const [j,y,height] of [[1,5.09,1.79],[2,7.55,1.48]])
      storeyLight(g,j-1,i+1,{...sash,x:i*2.37,y,width:1.06,height,...(record.number===39?{lights:3,rows:4}:{})})
    if(record.number===39){
      cornice(g,h,.281,trim)
      g.box(0,.294,.037,depth,.596,.162,sill)
      g.box(0,.622,.063,depth,.088,.211,sill)
    }
    if(side.door!=null)g.door({id:'side-door',x:side.door,width:1.07,height:2.13,sill:.1,
      paint:shop.tint,trim,fanlight:'square',fanHeight:.44})
  }
}

function parade({from:[a,b],to:[A,B],plots,source,setback=.54},only){
  const total=plots.reduce((sum,p)=>sum+p.weight,0)
  let u=0
  for(const plot of plots){
    const v=u+plot.weight/total
    if(only&&plot.id!==only){u=v;continue}
    const f=run(a+(A-a)*u,b+(B-b)*u,a+(A-a)*v,b+(B-b)*v)
    const rise=plot.passage?2.14:plot.oriel?3.11:plot.gable||plot.projection?2.51:Math.min(2.36,plot.depth*.137)
    frontage(f,{...plot,number:parseInt(plot.id.split('/')[1],10)||null,setback,
      roof:{kind:'pitched',rise,cover:plot.oriel?tile:slate},
      source:'Oxford History, The High, north side. '+source,
      inferred:'Storey heights, sash divisions, entrance layout, stock, shutters, paint and lettering. Plot depths from 25-inch plan.'})
    u=v
  }
}

const parades=[
  // The footway at the join of Thornton and Taunt is only 1.19 m wide.
  {from:[727.5,222.47],to:[757.59,222.82],plots:westShops,setback:.64,
    source:'33–38. Salter 1772, engraving 1834 and 1897 traders. Sashes at 33 and 34 from 2018, bay divisions inferred from 35–36 and 37–38 (2026) street photographs.'},
  {from:[831.05,232.52],to:[846.04,236.22],plots:postOffice,
    source:'39–41. French sisters’ millinery and post office, 1891 census, postcard and Bickmore 1895–97. No. 40 before Field. Surviving front in 2018.'},
  {from:[846.04,236.22],to:[855.89,238.82],plots:linkLodgings,
    source:'42–43. Hill and Beesley. Gables and bays from 2018 photograph.'},
  {from:[855.89,238.82],to:[885.27,246.77],plots:minty,
    source:'44–48. Minty before the factory move, Stew sale 1895 and Carter lodgings, Rice at No. 48 (surviving upper façade, 2018). Upper work from POX0600126 and POX0600127 (1949); date of Minty alterations uncertain.'},
  {from:[885.27,246.77],to:[917.21,255.83],plots:oldHouses,
    source:'49–54. Jackson’s Oxford Journal, 25 November 1899, before demolition. POX0103631, 1890s, for 52–54.'},
  {from:[917.21,255.83],to:[949.55,264.3],plots:eastGate,
    source:'55–60. 1894 subdivision, directory numbering uncertain. Bowden before the 1930s rebuild.'}
]
export const northShopIds=parades.flatMap(row=>row.plots.map(plot=>plot.id))

export function northShops(only){
  for(const row of parades)parade(row,only)
}

// The surveyed plot includes the final stretch of All Souls' old range.
// Earth roof plan (712,220; 62 m field) and Oxford History, All Souls
// 2026: second pointed entrance followed by TWO pairs of stone lights.
// The secondary leaves are shown shut; this is not the main through gate.
function oldCollegeEnd(b,f,width){
  const wall=ashlar('#bfa986'),h=9.22
  f.box(0,4.09,-6.44,width,h+1.04,12.56,wall)
  pitch(f,0,h,-4.14,width,8.28,3.42,slate,wall)
  pitch(f,0,h,-10.5,width,4.44,1.48,slate,wall)
  const g=b.elevation('college',f,{width,wall,top:h,skin:true})
  const centre=1.799-width/2,p=face(g,centre,0)
  const radius=1.211,spring=2.971,rise=1.143
  g.part('side-gate',{kind:'entrance',leaf:'boarded',leafHeight:spring+rise,sill:0,x:centre,y:(spring+rise)/2,width:2*radius,height:spring+rise,paired:true})
  g.cut(centre,(spring+rise)/2,2*radius,spring+rise)
  const quad=mouldings(p),timber=new T.Color('#423329'),stoneColour=new T.Color(ash)
  const jambs=[]
  const head=t=>spring+rise*Math.sqrt(Math.max(0,1-t*t*.68-t*.32))
  for(const k of both){
    const path=[[k*radius,-.16,0]]
    for(let j=0;j<10;j++){
      const a=1-j/10,d=1-(j+1)/10
      const u=k*a*radius,v=k*d*radius,y=head(a),Y=head(d)
      path.push([u,y,0])
      quad(stoneColour,[u,y,0],[v,Y,0],[v,spring+rise,0],[u,spring+rise,0])
      quad(timber,[u,-.18,-.098],[v,-.18,-.098],[v,Y,-.098],[u,y,-.098])
      p.box((u+v)/2,y/2-.06,-.09,.111,y+.12,.042,oak)
    }
    path.push([0,spring+rise,0])
    jambs.push(path)
    for(const y of [.44,2.47]){
      p.box(k*.659,y,-.04,1.113,.086,.061,ebony)
      for(let i=0;i<4;i++)p.box(k*(.167+.289*i),y,-.005,.041,.043,.031,ebony)
    }
    p.box(k*.041,1.781,-.043,.076,3.916,.083,oak)
  }
  // Sweep up the eastern jamb and back down the west, sharing the
  // mitre at the apex of the two halves of the arch.
  const profile=[[-.107,-.104],[-.107,.041],[-.081,.059],[-.054,.059],
    [-.031,.099],[.009,.099],[.039,.156],[.092,.156],[.137,.108],
    [.188,.108],[.214,.163],[.264,.163],[.293,.103],[.293,-.021]]
  sweep(p,new T.Color(stone),[...jambs[1],...jambs[0].reverse().slice(1)],profile,{up:[0,0,1]})
  for(const [j,x] of [centre,4.606-width/2,6.896-width/2].entries()){
    for(const [level,y] of [[1,2.293],[2,6.411]]){
      if(!j&&level===1)continue
      const w=j?1.286:1.876,height=level===1?1.713:2.04
      stoneLight(g,'college-'+level+'-'+j,x,y,w,height,j?2:3,1)
      const top=y+height/2
      g.box(x,top+.134,.062,w+.55,.139,.247,sill)
      for(const k of both)g.box(x+k*(w/2+.198),top-.057,.076,.154,.444,.211,sill)
    }
  }
  for(const y of [.66,4.506,9.06])g.course({y,z:.09,height:.21,depth:.39,material:sill})
  for(let i=0;i<6;i++)g.box(width*((i+.5)/6-.5),9.503,-.063,.69,.756,.39,sill)
  const dormer=face(f,centre,.196)
  dormer.box(0,9.63,-.889,2.442,1.161,1.454,wall)
  dormer.gable(0,10.201,-.81,1.623,1.422,2.442,wall,pi/2)
  const light=b.elevation('college-dormer',dormer,{width:2.442,base:9.04,top:10.204,skin:true,wall})
  stoneLight(light,'loft',0,9.641,1.357,.968,2)
  for(const k of both)dormer.beam(k*1.299,10.176,.064,0,11.687,.064,.177,stone)
}

// The 2018 photograph shows a battered head over each lower sash. Stop
// the rustication at the jambs and cut the radiating beds from the same
// outside corners as the next course. The plain upper ashlar runs through.
function wardensBlocks(f,centres){
  const {stone:block}=stoneBed(f,{joint:.023,arris:.012,range:162})
  const half=f.w/2
  function stones(a,b,y,h,j){
    if(b-a<.04)return
    const n=Math.max(1,Math.round((b-a)/1.098)),w=(b-a)/n
    let u=a
    for(let i=1;i<=n;i++){
      const v=i===n?b:a+i*w+(j%2?.2:-.2)
      block([[u,y],[v,y],[v,y+h],[u,y+h]],.051,.063)
      u=v
    }
  }
  for(let j=0;j<9;j++){
    const y=1.826+j*.401
    let left=-half
    for(const [i,x] of centres.entries()){
      const a=i===3?1.024:.831
      stones(left,x-a,y,.401,j)
      left=x+a
    }
    stones(left,half,y,.401,j)
  }
  let left=-half
  for(const [i,x] of centres.entries()){
    const r=i===3?1.023:.831,R=i===3?r:1.186,y=5.435,h=5.986
    const mid=x-(r+R)/2
    if(mid-left>.1){
      const a=x-r,b=x-R
      block([[left,y],[a,y],[b,h],[left,h]],.051,.063)
    }
    for(let j=-2.5;j<2.5;j++){
      const a=j/2.5,b=(j+1)/2.5
      block([[x+r*a,y],[x+r*b,y],[x+R*b,h],[x+R*a,h]],.052,.064)
    }
    left=x+R
    if(R>r)block([[x+r,y],[x+R,y],[x+R,h-.034]],.051,.063)
  }
  stones(left,half,5.435,.551,0)
}

// Spindles and pointed tips on the cellar area fence. The two rails rise
// to the door. Keep their feet inside the original stair obstacle.
function wardensEntrance(f,x){
  const colour='#343635',iron={ornament:colour}
  f.door({id:'entrance',x,width:1.43,height:3.864,sill:1.278,paint:'#41241f',trim})
  const stairs=face(f,x,1.787)
  stoneSteps(stairs,{width:2.494,count:6,going:.286,rise:.213,splay:.013,nose:.031})
  f.obstacle(x,1,3.07,1.7)
  for(const k of both){
    f.box(x+k*.881,3.376,.126,.274,4.257,.366,sill)
    f.box(x+k*.834,3.345,.316,.079,4.11,.09,ivory)
    f.box(x+k*.941,5.205,.253,.241,.469,.331,sill)
    f.box(x+k*.929,5.262,.436,.288,.124,.108,sill)
    const a=x+k*1.178,b=k*(f.w/2-.069),n=Math.round(Math.abs(a-b)/.188)
    for(const y of [.135,1.398,1.593])f.box((a+b)/2,y,.393,Math.abs(b-a),.048,.049,iron)
    for(let i=0;i<=n;i++){
      const u=a+(b-a)*i/n,post=i%13===0||i===n
      f.box(u,.855,.393,post?.047:.028,1.681,post?.047:.028,iron)
      if(post)spear(f,{x:u,y:1.683,z:.393,height:.177,colour})
      else f.beam(u,1.689,.393,u,1.756,.393,.02,iron)
    }
    const edge=x+k*1.142
    handrail(f,[[edge,1.298,1.801],[edge,1.308,1.644],[edge,2.312,.276],[edge,2.312,.132]],{colour})
    for(let i=0;i<=9;i++){
      const z=1.689-i*.165,foot=.213*(1+Math.floor(i*.165/.286)),top=1.303+i*.112
      f.box(edge,(foot+top)/2,z,.033,top-foot,.033,iron)
    }
  }
  f.box(x,5.342,.163,2.322,.24,.461,sill)
  cornice(f,5.579,.637,stone,2.787,x)
}

// Robertson's 1876–77 refacing. The entrance is in the fourth bay.
// Two parallel ridges and four flush lights per outer slope, visible
// in the Earth plan; the precise construction of the valleys is inferred.
export function wardensLodgings(){
  const source='Oxford History, The High 32. NHLE 1046757, Robertson 1876–77, 2018 street photograph. All Souls 2026, Earth roof plan at 712,220.'
  const plot=run(690.52,225.92,715.5,223.91),end=8.114,width=plot.w-end
  const depth=12.72,h=10.98,wallStone=ashlar(stone)
  const b=building(plot,{id:'high-street/32',width:plot.w,period:1897,source,
    inferred:'Quoin depths, rustication, gate leaves, step rise and sash sections.',
    base:-1.04,depth,eaves:h,wall:wallStone,roof:{kind:'pitched',rise:2.06,cover:slate}})
  plot.block(0,-depth/2,plot.w,depth)
  const f=face(plot,end/2,0)
  f.box(0,(h-1.04)/2,-depth/2,width,h+1.04,depth-2*facingDepth,wallStone)
  const front=b.elevation('front',f,{width,skin:true})
  oldCollegeEnd(b,face(plot,-width/2,0),end)
  const rear=b.elevation('rear',face(f,0,-depth,pi),{width,skin:true})
  const centres=Array.from({length:6},(_,i)=>width*(i-2.5)/6)
  for(const [i,x] of centres.entries()){
    front.opening({...sash,id:'upper-'+(i+1),x,y:8.181,width:1.431,height:2.866,lights:3,rows:6})
    if(i===0||i===5){
      for(const k of both)front.box(x+k*.797,8.201,.054,.165,3.031,.189,sill)
      front.box(x,9.746,.061,1.934,.192,.211,sill)
      cornice(front,9.971,.269,stone,2.15,x)
    }else front.box(x,9.681,.046,1.639,.081,.154,sill)
    if(i===3)wardensEntrance(front,x)
    else{
      front.opening({...sash,id:'lower-'+(i+1),x,y:3.638,width:1.597,height:3.476,lights:3,rows:6})
      front.opening({...sash,id:'cellar-'+i,kind:'fixed',x,y:.573,width:1.163,height:1.014,lights:2,rows:2,trim:material('paint',dark)})
      for(let j=-2;j<=2;j++)front.box(x+j*.209,.567,.104,.026,1.031,.033,ebony)
    }
    for(const [level,y] of [[1,3.219],[2,8.114]])
      storeyLight(rear,level-1,i,{...sash,x,y,width:1.323,height:2.29,lights:3,rows:4})
  }
  wardensBlocks(front,centres)
  for(const y of [1.724,6.06,6.539,10.421,10.896]){
    front.course({y,z:.048,height:.151,depth:.218,material:ashlar(trim)})
    if(y<2){
      for(const k of both){
        const edge=centres[3]+k*1.05,span=width/2-k*edge
        cornice(front,y,.185,stone,span,edge+k*span/2)
      }
    }else cornice(front,y,y>10?.349:.185,stone)
  }
  for(let i=0;i<39;i++)front.box(width*((i+.5)/39-.5),10.743,.206,.154,.177,.148,ivory)
  for(const k of both){
    const d=depth/4
    pitch(f,0,h,-2*d+k*d,width,2*d,2.06,slate,wallStone)
    f.box(k*(width/2-.109),8.502,.039,.216,4.412,.084,wallStone)
    for(const fraction of [-.364,-.076,.076,.364]){
      const x=width*fraction,z=-2*d+k*(2*d-1.61),y=h+1.195,tilt=k*Math.atan2(2.06,d)
      f.box(x,y,z,1.334,.168,1.441,trim,0,0,tilt)
      f.box(x,y+.079,z+k*.052,1.197,.049,1.297,glass,0,0,tilt)
      f.box(x,y+.111,z+k*.068,.046,.044,1.333,trim,0,0,tilt)
    }
  }
  for(const [x,z] of [[-.474,-3.2],[-.257,-6.36],[0,-6.35],[.474,-3.2],[.474,-9.5]]){
    const u=x*width
    f.box(u,12.834,z,.825,3.645,1.152,sill)
    for(const y of [13.966,14.584])f.box(u,y,z,.97,.149,1.287,sill)
    for(const k of both)f.flue(u,14.653,z+k*.28)
  }
  const gate=run(715.5,223.91,727.5,222.47),w=gate.w
  const garden=building(gate,{id:'high-street/32/garden-gate',width:w,depth:.61,eaves:3.32,
    period:1897,wall:ashlar(ash),source,inferred:'Timber leaves and gatepost profiles.'})
  const wall=garden.elevation('front',gate,{base:-.625})
  const x=5.57-w/2
  for(const k of both){
    const span=w/2-k*x-1.57
    wall.box(k*(w-span)/2,1.34,0,span,3.93,.61,ashlar(ash))
    wall.box(k*(w-span)/2,3.32,0,span,.24,.75,trim)
    wall.box(x+k*1.66,1.55,.17,.62,4.08,.98,sill)
    for(const [y,width,height] of [[.4,.763,.744],[3.466,.819,.179],[3.683,.748,.244],[3.856,.856,.12]])
      wall.box(x+k*1.66,y,.167,width,height,1.109,sill)
    for(let i=1;i<=5;i++)wall.box(x+k*1.66,.657+i*.468,.669,.641,.023,.029,old)
  }
  wall.door({id:'garden',kind:'boarded',paired:true,x,z:.24,width:3.14,height:3.22,sill:.04,paint:oak,trim:oak})
  wall.obstacle(0,0,w,.6)
}
