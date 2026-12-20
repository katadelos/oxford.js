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
    shop:shop('JAMES THORNTON','books',green,1)},
  {id:'high-street/34',weight:7.32,depth:13.71,eaves:12.21,bays:3,levels:3,wall:render('#b9b49c'),
    shop:shop('H. W. TAUNT & CO.','photographs',ink,0,true)},
  // Both historic numbers share the decorator's premises by 1894.
  {id:'high-street/35-36',weight:6.76,depth:14.35,eaves:11.46,bays:2,levels:3,wall:render('#cda997'),
    projection:.39,shop:shop('J. PEATTIE','paint',brown,0)},
  {id:'high-street/37',weight:4.47,depth:15.16,eaves:6.64,bays:1,levels:1,wall:render(plaster),
    gable:3.64,oriel:1,shop:shop('JOHN ROGERS','clock',ink,-1,true)},
  {id:'high-street/38',weight:4.37,depth:15.41,eaves:6.64,bays:1,levels:1,wall:render(plaster),
    gable:3.64,oriel:-1,shop:shop('J. MITCHELL & CO.','beer',green,-1,true)}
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
    gable:3.44,projection:.61,boxBay:true,shop:shop('J. H. HILL','drugs',green)},
  {id:'high-street/42-43-passage',passage:true,weight:1.17,depth:13.21,eaves:9.01,wall:render(plaster)},
  {id:'high-street/43',weight:5.23,depth:13.21,eaves:9.01,bays:1,levels:2,wall:render(plaster),
    gable:3.44,projection:.61,boxBay:true,shop:shop('E. BEESLEY','paper',red,1)}
]
const minty=[
  {id:'high-street/44',weight:5.27,depth:17.67,eaves:10.56,bays:2,levels:2,wall:ashlar(ash),
    shop:shop('N. E. MINTY','chair',blue,-1,'striped')},
  {id:'high-street/45',weight:5.04,depth:19.01,eaves:11.43,bays:2,levels:3,wall:ashlar(stone),
    shop:shop('CABINET MAKER','chair',blue,-1,'striped')},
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
    gable:2.63,shop:shop('F. W. JEFFS','barber',red)},
  {id:'high-street/51',weight:4.61,depth:10.12,eaves:9.55,bays:1,levels:2,wall:render('#d7ccb6'),
    gable:2.63,shop:shop('HINE & SON','tailor',ink,-1,true)},
  {id:'high-street/light-horseman',passage:true,weight:1.53,depth:9.97,eaves:9.55,wall:render('#d7ccb6')},
  {id:'high-street/52',weight:4.66,depth:12.86,eaves:9.67,bays:1,levels:2,wall:render(plaster),
    gable:2.63,shop:shop('LIGHT HORSEMAN','pub',red)},
  {id:'high-street/53',weight:4.52,depth:11.22,eaves:8.62,bays:1,levels:2,wall:ashlar(ash),
    shop:shop('T. FENEMORE','iron',green)},
  {id:'high-street/54',weight:8.46,depth:13.41,eaves:9.96,bays:2,levels:2,wall:render('#c7ad94'),
    gable:2.63,projection:.61,use:'lodgings'}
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
  if(trade==='post'){
    const u=.133-w/2
    f.box(u,3.886,.934,.113,.096,1.775,ebony)
    for(const k of both)f.sign('POST OFFICE',u+k*.037,3.496,1.336,1.439,.49,red,trim,k*pi/2)
  }
  if(trade==='barber'){
    const u=.125-w/2
    for(const y of [1.205,2.703])f.box(u,y,.769,.067,.067,.269,ebony)
    f.cyl(u,1.954,.891,.068,.068,1.52,ivory,8)
    for(let i=0;i<5;i++)f.cyl(u,1.356+i*.292,.891,.074,.074,.117,{ornament:red},8)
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
    f.box(0,2.96,-depth/2,width,.139,depth,old)
    b.part('way',{kind:'passage',x:0,y:1.445,width,height:2.89,depth})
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
  return {b,front:b.elevation('front',f,{skin:true})}
}

function attic(b,f,x,width,{eaves,gable:rise,wall,oriel,boxBay},i){
  // At 37 and 38 the attic windows sit in straight-sided cheeks.
  // The two gables stand close together under the bargeboards.
  const shoulder=oriel?2.18:boxBay?.77:0
  const base=eaves-.08,span=oriel?width*.716:width-.12
  const pitchBase=base+shoulder,rake=rise-shoulder
  const p=face(f,x,boxBay?0:.24)
  // The upper light sits in the leaf of the projecting gable, not
  // the main street wall. The pitched roof stops behind the bargeboards.
  const leaf=oriel||boxBay?0:facingDepth
  if(shoulder)p.box(0,base+shoulder/2,-1.91,span,shoulder,3.82,wall)
  p.gable(0,pitchBase,-1.91-leaf/2,3.82-leaf,rake,span,wall,pi/2)
  for(const k of both){
    p.box(k*span/4,pitchBase+rake/2,-1.9,Math.hypot(span/2,rake)+.17,.134,3.91,slate,0,-k*Math.atan2(2*rake,span))
    p.beam(k*span/2,pitchBase,.06,0,base+rise,.06,.141,oriel?ink:stone)
  }
  if(boxBay)return // third sash tier continues up the gable face
  const g=b.elevation('gable-'+(i+1),p,{width:span,base,top:base+rise,wall})
  if(oriel){
    g.bay({id:'oriel',x:0,y:eaves+1.278,width:2.35,height:1.36,frontWidth:1.45,
      projection:.48,lights:6,returnLights:2,rows:4,
      joinery:'casement',surround:ink,trim,brackets:true})
  }else{
    gableFace(g,{width:span,base,eaves:base,rise,wall})
    const w=Math.min(1.72,span*.43)
    g.opening({...sash,id:'attic',x:0,y:eaves+.75,width:w,height:1.21,lights:w>1.1?3:2})
  }
}

// Oxford History, north side. The 1834 engraving shows the projecting
// fronts of 35–38. Use the surviving boxes to interpret the divisions,
// the 2018 view for 42–43, and the 1899 drawing for the lost No. 54.
function projectingLights(f,record,x,i,spacing,floor){
  const {boxBay,oriel,eaves,projection,levels,wall}=record
  const id='bay-'+(i+1)
  if(oriel){
    f.bay({id,x,y:5.08,height:2.39,width:2.75,frontWidth:1.64,projection:.52,
      lights:1,columns:4,returnColumns:2,rows:4,surround:ink,trim})
    return
  }
  const tiers=Array.from({length:levels},(_,j)=>({y:3.54+(j+.47)*floor,height:.62*floor}))
  if(boxBay){
    tiers.push({y:eaves+.777,height:1.48})
    const width=Math.min(2.85,spacing*.61)
    f.bay({id,x,width,projection,tiers,base:shopHeight,lights:2,columns:3,rows:4,surround:wall.tint,trim})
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

function frontage(f,record){
  const range=streetRange(f,record)
  if(!range)return
  const {front,b}=range,{eaves:h,depth,roof,bays,levels,projection,side,shop}=record
  const w=f.w,spacing=w/bays,floor=(h-3.54)/levels
  for(let i=0;i<bays;i++){
    const x=record.oriel?record.oriel*w*.142:spacing*(i+.5)-w/2
    if(projection||record.oriel)projectingLights(front,record,x,i,spacing,floor)
    else for(let j=0;j<levels;j++){
      const y=3.54+(j+.47)*floor,height=.62*floor
      const width=Math.min(1.38,spacing*.56)
      storeyLight(front,j,i,{...sash,x,y,width,height,rows:height>2.08?4:2})
      front.box(x,y+height/2+.052,.028,width+.19,.094,.196,sill)
    }
    if(record.gable)attic(b,f,x,spacing,record,i)
  }
  if(!record.gable){
    f.box(0,h,.017,w,.37,.38,sill)
    f.box(0,h+.226,.12,w+.042,.104,.51,trim)
  }
  chimney(f,w/2-.55,depth*.55,h+roof.rise,masonry)
  if(shop)fitShop(range.ground,shop)
  else{
    const x=Math.min(1-w/2,0)
    front.door({id:'entrance',x,width:1.07,height:2.13,sill:.1,paint:oak,trim,
      fanlight:'square',fanHeight:.44})
    const count=projection?bays:Math.floor((w-2)/1.79)
    for(let i=0;i<count;i++)front.opening({...sash,id:'ground-'+(i+1),
      x:2-w/2+(w-2)*(i+.5)/count,y:1.91,width:1.18,height:1.87})
    front.box(0,3.18,.094,w,.2,.32,sill)
  }
  if(side){
    const end=side.end
    const g=b.elevation(side.id,face(f,end*w/2,-depth/2,end*pi/2),{width:depth})
    for(let i=-1;i<=1;i++)for(const [j,y,height] of [[1,5.09,1.79],[2,7.55,1.48]])
      storeyLight(g,j-1,i+1,{...sash,x:i*2.37,y,width:1.06,height})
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
    frontage(f,{...plot,setback,
      roof:{kind:'pitched',rise,cover:plot.oriel?tile:slate},
      source:'Oxford History, The High, north side. '+source,
      inferred:'Storey heights, sash divisions, stock, shutters, paint and lettering. Plot depths from 25-inch plan.'})
    u=v
  }
}

const parades=[
  // The footway at the join of Thornton and Taunt is only 1.19 m wide.
  {from:[727.5,222.47],to:[757.59,222.82],plots:westShops,setback:.64,
    source:'33–38. Salter 1772, engraving 1834 and 1897 traders. Bay divisions inferred from 35–36 and 37–38 (2026) street photographs.'},
  {from:[831.05,232.52],to:[846.04,236.22],plots:postOffice,
    source:'39–41. French sisters’ millinery and post office, 1891 census, postcard and Bickmore 1895–97. No. 40 before Field.'},
  {from:[846.04,236.22],to:[855.89,238.82],plots:linkLodgings,
    source:'42–43. Hill and Beesley. Gables and bays from 2018 photograph.'},
  {from:[855.89,238.82],to:[885.27,246.77],plots:minty,
    source:'44–48. Minty before the factory move, Stew sale 1895 and Carter lodgings.'},
  {from:[885.27,246.77],to:[917.21,255.83],plots:oldHouses,
    source:'49–54. Jackson’s Oxford Journal, 25 November 1899, before demolition.'},
  {from:[917.21,255.83],to:[949.55,264.3],plots:eastGate,
    source:'55–60. 1894 subdivision, directory numbering uncertain. Bowden before the 1930s rebuild.'}
]
export const northShopIds=parades.flatMap(row=>row.plots.map(plot=>plot.id))

export function northShops(only){
  for(const row of parades)parade(row,only)
}

// David Robertson's 1876–77 refacing. The 2018 view confirms six high
// sashes above and a flight at the fourth bay. The earlier floor count,
// turrets and door position in the 1755 engraving do not apply here.
export function wardensLodgings(){
  const source='Oxford History, The High 32. NHLE 1046757, Robertson 1876–77, 2018 street photograph.'
  const f=run(690.52,225.92,715.5,223.91)
  const {front}=streetRange(f,{id:'high-street/32',source,
    inferred:'Quoin depths, rustication, step rise and sash sections.',
    depth:12.72,eaves:10.98,wall:ashlar(stone),roof:{kind:'pitched',cover:slate,rise:1.62}})
  for(const y of [.64,1.57,6.1,10.53,10.88])
    front.course({y,z:.083,height:.24,depth:.49,material:ashlar(trim)})
  for(let y=2;y<5.93;y+=.53)front.course({y,z:.028,height:.032,depth:.1,material:old})
  for(let i=0;i<6;i++){
    const x=2.18+i*3.95-f.w/2
    front.opening({...sash,id:'upper-'+(i+1),x,y:8.26,width:1.75,height:2.94,lights:3,rows:6})
    if(i===0||i===5)front.box(x,9.89,.123,2.26,.189,.42,sill)
    if(i===3){
      front.door({id:'entrance',x,width:1.34,height:3.96,sill:1.278,paint:oak,trim})
      for(const k of both)front.box(x+k*.932,3.39,.126,.285,4.22,.364,sill)
      front.box(x,5.64,.44,3.11,.33,.93,trim)
      for(let j=0;j<6;j++)front.box(x,.113+j*.21,1.65-j*.259,3.09,.23,.4,old)
      front.obstacle(x,1,3.07,1.7)
    }else{
      front.opening({...sash,id:'lower-'+(i+1),x,y:3.82,width:1.74,height:3.29,lights:3,rows:6})
      front.box(x,.64,.24,1.26,.63,.09,dark)
    }
    if(i%2===0)chimney(f,x,7.19,12.28,ashlar(ash))
  }
  const gate=run(715.5,223.91,727.5,222.47),w=gate.w
  const garden=building(gate,{id:'high-street/32/garden-gate',width:w,depth:.61,eaves:3.32,
    period:1897,wall:ashlar(ash),source,inferred:'Timber leaves, gateposts and finials.'})
  const wall=garden.elevation('front',gate,{base:-.625})
  const x=5.2-w/2
  for(const k of both){
    const span=w/2-k*x-1.57
    wall.box(k*(w-span)/2,1.34,0,span,3.93,.61,ashlar(ash))
    wall.box(k*(w-span)/2,3.32,0,span,.24,.75,trim)
    wall.box(x+k*1.66,1.76,.17,.62,4.53,.98,sill)
    wall.ball(x+k*1.66,4.23,.16,.33,.4,.33,trim)
  }
  wall.door({id:'garden',kind:'boarded',paired:true,x,z:.24,width:3.14,height:3.22,sill:.04,paint:oak,trim:oak})
  wall.obstacle(0,0,w,.6)
}
